import { supabase } from '@/lib/supabase';

export interface SupportTicket {
  id: string;
  user_id: string;
  order_id?: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
}

export interface SupportMessage {
  id: string;
  ticket_id: string;
  user_id: string;
  message: string;
  is_staff: boolean;
  created_at: string;
}

export interface FAQ {
  id: string;
  category: string;
  question: string;
  answer: string;
  order: number;
  is_published: boolean;
}

class SupportService {
  // Create support ticket
  async createTicket(ticketData: {
    user_id: string;
    subject: string;
    description: string;
    category: string;
    priority?: SupportTicket['priority'];
    order_id?: string;
  }) {
    const { data, error } = await supabase
      .from('support_tickets')
      .insert([{
        ...ticketData,
        status: 'open',
        priority: ticketData.priority || 'medium',
      }])
      .select()
      .single();

    if (error) throw error;

    // Create initial message
    await this.addMessage(data.id, ticketData.user_id, ticketData.description, false);

    return data;
  }

  // Get user's tickets
  async getUserTickets(userId: string) {
    const { data, error } = await supabase
      .from('support_tickets')
      .select(`
        *,
        messages:support_messages(count)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Get ticket details
  async getTicket(ticketId: string) {
    const { data, error } = await supabase
      .from('support_tickets')
      .select(`
        *,
        user:user_profiles(full_name, email),
        order:orders(id, order_number)
      `)
      .eq('id', ticketId)
      .single();

    if (error) throw error;
    return data;
  }

  // Get ticket messages
  async getTicketMessages(ticketId: string) {
    const { data, error } = await supabase
      .from('support_messages')
      .select(`
        *,
        user:user_profiles(full_name, email, avatar_url)
      `)
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  }

  // Add message to ticket
  async addMessage(ticketId: string, userId: string, message: string, isStaff = false) {
    const { data, error } = await supabase
      .from('support_messages')
      .insert([{
        ticket_id: ticketId,
        user_id: userId,
        message,
        is_staff: isStaff,
      }])
      .select()
      .single();

    if (error) throw error;

    // Update ticket's updated_at
    await supabase
      .from('support_tickets')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', ticketId);

    return data;
  }

  // Update ticket status
  async updateTicketStatus(ticketId: string, status: SupportTicket['status']) {
    const { data, error } = await supabase
      .from('support_tickets')
      .update({ 
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticketId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Update ticket priority
  async updateTicketPriority(ticketId: string, priority: SupportTicket['priority']) {
    const { data, error } = await supabase
      .from('support_tickets')
      .update({ 
        priority,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticketId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Assign ticket to staff
  async assignTicket(ticketId: string, staffUserId: string) {
    const { data, error } = await supabase
      .from('support_tickets')
      .update({ 
        assigned_to: staffUserId,
        status: 'in_progress',
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticketId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Get all tickets
  async getAllTickets(filters?: {
    status?: string;
    priority?: string;
    category?: string;
    assigned_to?: string;
  }) {
    let query = supabase
      .from('support_tickets')
      .select(`
        *,
        user:user_profiles(full_name, email),
        assigned:user_profiles!assigned_to(full_name)
      `);

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.priority) {
      query = query.eq('priority', filters.priority);
    }

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    if (filters?.assigned_to) {
      query = query.eq('assigned_to', filters.assigned_to);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Get ticket statistics
  async getTicketStats() {
    const { data, error } = await supabase
      .from('support_tickets')
      .select('status, priority');

    if (error) throw error;

    const stats = {
      total: data?.length || 0,
      open: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0,
      high_priority: 0,
      urgent: 0,
    };

    data?.forEach(ticket => {
      if (ticket.status === 'open') stats.open++;
      else if (ticket.status === 'in_progress') stats.in_progress++;
      else if (ticket.status === 'resolved') stats.resolved++;
      else if (ticket.status === 'closed') stats.closed++;

      if (ticket.priority === 'high') stats.high_priority++;
      else if (ticket.priority === 'urgent') stats.urgent++;
    });

    return stats;
  }

  // FAQs
  async getFAQs(category?: string) {
    let query = supabase
      .from('faqs')
      .select('*')
      .eq('is_published', true);

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query.order('order');

    if (error) throw error;
    return data;
  }

  // Get FAQ categories
  async getFAQCategories() {
    const { data, error } = await supabase
      .from('faqs')
      .select('category')
      .eq('is_published', true);

    if (error) throw error;

    const categories = [...new Set(data?.map(faq => faq.category))];
    return categories;
  }

  // Search FAQs
  async searchFAQs(query: string) {
    const { data, error } = await supabase
      .from('faqs')
      .select('*')
      .eq('is_published', true)
      .or(`question.ilike.%${query}%,answer.ilike.%${query}%`);

    if (error) throw error;
    return data;
  }

  // Admin: Create FAQ
  async createFAQ(faqData: {
    category: string;
    question: string;
    answer: string;
    order?: number;
  }) {
    const { data, error } = await supabase
      .from('faqs')
      .insert([{
        ...faqData,
        is_published: true,
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Update FAQ
  async updateFAQ(faqId: string, updates: Partial<FAQ>) {
    const { data, error } = await supabase
      .from('faqs')
      .update(updates)
      .eq('id', faqId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Delete FAQ
  async deleteFAQ(faqId: string) {
    const { error } = await supabase
      .from('faqs')
      .delete()
      .eq('id', faqId);

    if (error) throw error;
  }

  // Get common ticket categories
  async getTicketCategories() {
    return [
      'Order Issues',
      'Product Inquiry',
      'Shipping & Delivery',
      'Payment Issues',
      'Returns & Refunds',
      'Technical Support',
      'Account Issues',
      'Other',
    ];
  }
}

export const supportService = new SupportService();
