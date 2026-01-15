import { supabase } from '@/lib/supabase';
import { twilioService } from './twilioService';

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  variables: string[];
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'order' | 'product' | 'promotion' | 'account' | 'system';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

class NotificationService {
  // Send email via queue
  async sendEmail(to: string, templateName: string, variables: Record<string, any>) {
    try {
      // Get template
      const { data: template, error: templateError } = await supabase
        .from('email_templates')
        .select('*')
        .eq('name', templateName)
        .single();

      if (templateError) throw new Error(`Template ${templateName} not found`);

      // Replace variables in subject and body
      let subject = template.subject;
      let body = template.body;

      Object.keys(variables).forEach(key => {
        const placeholder = `{{${key}}}`;
        subject = subject.replace(new RegExp(placeholder, 'g'), variables[key]);
        body = body.replace(new RegExp(placeholder, 'g'), variables[key]);
      });

      // Add to email queue
      const { error } = await supabase
        .from('email_queue')
        .insert([{
          to_email: to,
          subject,
          body,
          template_name: templateName,
          status: 'pending',
        }]);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Email sending error:', error);
      throw error;
    }
  }

  // Process email queue (should be called by background job)
  async processEmailQueue(limit = 10) {
    const { data: emails, error } = await supabase
      .from('email_queue')
      .select('*')
      .eq('status', 'pending')
      .limit(limit);

    if (error) throw error;

    for (const email of emails || []) {
      try {
        // In production, integrate with email service (SendGrid, AWS SES, etc.)
        console.log(`Sending email to ${email.to_email}: ${email.subject}`);
        
        // Mock successful send
        await supabase
          .from('email_queue')
          .update({ 
            status: 'sent',
            sent_at: new Date().toISOString(),
          })
          .eq('id', email.id);
      } catch (error) {
        // Mark as failed
        await supabase
          .from('email_queue')
          .update({ 
            status: 'failed',
            error_message: error instanceof Error ? error.message : 'Unknown error',
            attempts: email.attempts + 1,
          })
          .eq('id', email.id);
      }
    }
  }

  // Create in-app notification
  async createNotification(userId: string, notification: {
    type: Notification['type'];
    title: string;
    message: string;
    link?: string;
  }) {
    const { data, error } = await supabase
      .from('notifications')
      .insert([{
        user_id: userId,
        ...notification,
        is_read: false,
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Get user notifications
  async getUserNotifications(userId: string, unreadOnly = false) {
    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId);

    if (unreadOnly) {
      query = query.eq('is_read', false);
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return data;
  }

  // Mark notification as read
  async markAsRead(notificationId: string) {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;
  }

  // Mark all notifications as read
  async markAllAsRead(userId: string) {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;
  }

  // Delete notification
  async deleteNotification(notificationId: string) {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;
  }

  // Send welcome email
  async sendWelcomeEmail(email: string, name: string) {
    return this.sendEmail(email, 'welcome', { name });
  }

  // Send order confirmation email and SMS
  async sendOrderConfirmation(email: string, phone: string | undefined, orderData: {
    order_number: string;
    total_amount: number;
    items: any[];
  }) {
    // Send email
    const emailPromise = this.sendEmail(email, 'order_confirmation', {
      order_number: orderData.order_number,
      total_amount: orderData.total_amount.toFixed(2),
      items_count: orderData.items.length,
    });

    // Send SMS if phone number via email and SMS
  async sendShippingNotification(email: string, phone: string | undefined, trackingData: {
    order_number: string;
    tracking_number: string;
    carrier: string;
    estimated_delivery?: string;
  }) {
    // Send email
    const emailPromise = this.sendEmail(email, 'order_shipped', trackingData);

    // Send SMS if phone number provided
    const smsPromise = phone 
      ? twilioService.sendOrderShipped(phone, trackingData)
      : Promise.resolve();

    await Promise.all([emailPromise, smsPromise]
      : Promise.resolve();

    await Promise.all([emailPromise, smsPromise]);
  }

  // Send shipping notification
  async sendShippingNotification(email: string, trackingData: {
    order_number: string;
    tracking_number: string;
    carrier: string;
  }) {
    return this.sendEmail(email, 'order_shipped', trackingData);
  }

  // Send password reset email
  async sendPasswordResetEmail(email: string, resetLink: string) {
    return this.sendEmail(email, 'password_reset', { reset_link: resetLink });
  }

  // Send promotional email
  async sendPromotionalEmail(email: string, promoData: {
    title: string;
    description: string;
    code?: string;
    discount?: string;
  }) {
    return this.sendEmail(email, 'promotion', promoData);
  }

  // Batch send to multiple users
  async sendBatchEmails(userEmails: string[], templateName: string, variables: Record<string, any>) {
    const promises = userEmails.map(email => 
      this.sendEmail(email, templateName, variables)
    );
    
    return Promise.allSettled(promises);
  }

  // Admin: Create/Update email template
  async saveEmailTemplate(template: {
    name: string;
    subject: string;
    body: string;
    variables: string[];
  }) {
    const { data: existing } = await supabase
      .from('email_templates')
      .select('id')
      .eq('name', template.name)
      .single();

    if (existing) {
      // Update
      const { data, error } = await supabase
        .from('email_templates')
        .update(template)
        .eq('id', existing.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } else {
      // Insert
      const { data, error } = await supabase
        .from('email_templates')
        .insert([template])
        .select()
        .single();

      if (error) throw error;
      return data;
    }
  }

  // Admin: Get all templates
  async getAllTemplates() {
    cSend order delivered notification
  async sendOrderDelivered(email: string, phone: string | undefined, orderData: {
    order_number: string;
  }) {
    // Send email
    const emailPromise = this.sendEmail(email, 'order_delivered', orderData);

    // Send SMS if phone number provided
    const smsPromise = phone 
      ? twilioService.sendOrderDelivered(phone, orderData)
      : Promise.resolve();

    await Promise.all([emailPromise, smsPromise]);
  }

  // Send out for delivery notification
  async sendOutForDelivery(email: string, phone: string | undefined, orderData: {
    order_number: string;
    tracking_number?: string;
  }) {
    // Send email
    const emailPromise = this.sendEmail(email, 'out_for_delivery', orderData);

    // Send SMS if phone number provided
    const smsPromise = phone 
      ? twilioService.sendOutForDelivery(phone, orderData)
      : Promise.resolve();

    await Promise.all([emailPromise, smsPromise]);
  }

  // Send OTP via SMS
  async sendOTP(phone: string, otp: string, purpose: 'registration' | 'login' | 'reset_password' = 'login') {
    return twilioService.sendOTP(phone, otp, purpose);
  }

  // Send promotional SMS
  async sendPromotionalSMS(phone: string, promoData: {
    title: string;
    description: string;
    code?: string;
    discount?: string;
    expiry?: string;
  }) {
    return twilioService.sendPromotionalSMS(phone, promoData);
  }

  // Admin: Get email queue status
  async getQueueStatus() {
    const { data, error } = await supabase
      .from('email_queue')
      .select('status')
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    if (error) throw error;

    const stats = {
      pending: 0,
      sent: 0,
      failed: 0,
    };

    data?.forEach(email => {
      stats[email.status as keyof typeof stats]++;
    });

    return stats;
  }

  // Get SMS statistics
  async getSMSStats(days = 30) {
    return twilioService.getSMSStats(days);
  }

  // Check if SMS is enabled
  isSMSEnabled(): boolean {
    return twilioService.isEnabled(),
      sent: 0,
      failed: 0,
    };

    data?.forEach(email => {
      stats[email.status as keyof typeof stats]++;
    });

    return stats;
  }
}

export const notificationService = new NotificationService();
