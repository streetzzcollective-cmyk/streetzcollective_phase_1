import { supabase } from '@/lib/supabase';

export interface Affiliate {
  id: string;
  user_id: string;
  code: string;
  commission_rate: number;
  status: 'pending' | 'active' | 'suspended';
  total_earnings: number;
  paid_earnings: number;
  pending_earnings: number;
}

export interface Referral {
  id: string;
  affiliate_id: string;
  referred_user_id?: string;
  order_id?: string;
  commission_amount: number;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  created_at: string;
}

class AffiliateService {
  // Apply to become an affiliate
  async applyForAffiliate(userId: string) {
    // Check if user already has an affiliate account
    const { data: existing } = await supabase
      .from('affiliates')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existing) {
      throw new Error('You already have an affiliate account');
    }

    // Generate unique affiliate code
    const code = await this.generateAffiliateCode();

    const { data, error } = await supabase
      .from('affiliates')
      .insert([{
        user_id: userId,
        code,
        commission_rate: 10, // Default 10% commission
        status: 'pending',
        total_earnings: 0,
        paid_earnings: 0,
        pending_earnings: 0,
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Generate unique affiliate code
  async generateAffiliateCode(): Promise<string> {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    let isUnique = false;

    while (!isUnique) {
      code = '';
      for (let i = 0; i < 8; i++) {
        code += characters.charAt(Math.floor(Math.random() * characters.length));
      }

      // Check if code exists
      const { data } = await supabase
        .from('affiliates')
        .select('id')
        .eq('code', code)
        .single();

      if (!data) {
        isUnique = true;
      }
    }

    return code;
  }

  // Get affiliate by user ID
  async getAffiliateByUserId(userId: string) {
    const { data, error } = await supabase
      .from('affiliates')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  // Get affiliate by code
  async getAffiliateByCode(code: string) {
    const { data, error } = await supabase
      .from('affiliates')
      .select('*')
      .eq('code', code)
      .eq('status', 'active')
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  // Track referral (called when order is placed)
  async trackReferral(affiliateCode: string, orderId: string, orderAmount: number) {
    // Get affiliate
    const affiliate = await this.getAffiliateByCode(affiliateCode);
    
    if (!affiliate) {
      console.error('Invalid affiliate code');
      return;
    }

    // Calculate commission
    const commissionAmount = orderAmount * (affiliate.commission_rate / 100);

    // Create referral record
    const { data, error } = await supabase
      .from('referrals')
      .insert([{
        affiliate_id: affiliate.id,
        order_id: orderId,
        commission_amount: commissionAmount,
        status: 'pending',
      }])
      .select()
      .single();

    if (error) throw error;

    // Update affiliate pending earnings
    await supabase
      .from('affiliates')
      .update({
        pending_earnings: affiliate.pending_earnings + commissionAmount,
        total_earnings: affiliate.total_earnings + commissionAmount,
      })
      .eq('id', affiliate.id);

    return data;
  }

  // Get affiliate referrals
  async getAffiliateReferrals(affiliateId: string, filters?: {
    status?: string;
    date_from?: string;
    date_to?: string;
  }) {
    let query = supabase
      .from('referrals')
      .select(`
        *,
        order:orders(id, order_number, total_amount, status, created_at)
      `)
      .eq('affiliate_id', affiliateId);

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.date_from) {
      query = query.gte('created_at', filters.date_from);
    }

    if (filters?.date_to) {
      query = query.lte('created_at', filters.date_to);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Get affiliate dashboard stats
  async getAffiliateDashboard(affiliateId: string) {
    const affiliate = await supabase
      .from('affiliates')
      .select('*')
      .eq('id', affiliateId)
      .single();

    if (!affiliate.data) throw new Error('Affiliate not found');

    // Get referral stats
    const { data: referrals } = await supabase
      .from('referrals')
      .select('status, commission_amount')
      .eq('affiliate_id', affiliateId);

    const stats = {
      total_referrals: referrals?.length || 0,
      pending_referrals: referrals?.filter(r => r.status === 'pending').length || 0,
      approved_referrals: referrals?.filter(r => r.status === 'approved').length || 0,
      paid_referrals: referrals?.filter(r => r.status === 'paid').length || 0,
      ...affiliate.data,
    };

    return stats;
  }

  // Get affiliate link
  getAffiliateLink(code: string, baseUrl: string = window.location.origin): string {
    return `${baseUrl}?ref=${code}`;
  }

  // Admin: Approve affiliate application
  async approveAffiliate(affiliateId: string) {
    const { data, error } = await supabase
      .from('affiliates')
      .update({ status: 'active' })
      .eq('id', affiliateId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Suspend affiliate
  async suspendAffiliate(affiliateId: string) {
    const { data, error } = await supabase
      .from('affiliates')
      .update({ status: 'suspended' })
      .eq('id', affiliateId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Update commission rate
  async updateCommissionRate(affiliateId: string, rate: number) {
    if (rate < 0 || rate > 100) {
      throw new Error('Commission rate must be between 0 and 100');
    }

    const { data, error } = await supabase
      .from('affiliates')
      .update({ commission_rate: rate })
      .eq('id', affiliateId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Approve referral (makes commission payable)
  async approveReferral(referralId: string) {
    const { data: referral, error: fetchError } = await supabase
      .from('referrals')
      .select('*, affiliate:affiliates(*)')
      .eq('id', referralId)
      .single();

    if (fetchError) throw fetchError;

    // Update referral status
    const { error: updateError } = await supabase
      .from('referrals')
      .update({ status: 'approved' })
      .eq('id', referralId);

    if (updateError) throw updateError;

    return referral;
  }

  // Admin: Mark referral as paid
  async markReferralAsPaid(referralId: string) {
    const { data: referral, error: fetchError } = await supabase
      .from('referrals')
      .select('*, affiliate:affiliates(*)')
      .eq('id', referralId)
      .single();

    if (fetchError) throw fetchError;

    // Update referral status
    const { error: updateError } = await supabase
      .from('referrals')
      .update({ status: 'paid' })
      .eq('id', referralId);

    if (updateError) throw updateError;

    // Update affiliate earnings
    const affiliate = referral.affiliate;
    await supabase
      .from('affiliates')
      .update({
        paid_earnings: affiliate.paid_earnings + referral.commission_amount,
        pending_earnings: Math.max(0, affiliate.pending_earnings - referral.commission_amount),
      })
      .eq('id', affiliate.id);

    return referral;
  }

  // Admin: Batch pay referrals
  async batchPayReferrals(affiliateId: string) {
    // Get all approved referrals
    const { data: referrals } = await supabase
      .from('referrals')
      .select('*')
      .eq('affiliate_id', affiliateId)
      .eq('status', 'approved');

    if (!referrals || referrals.length === 0) {
      return { success: true, count: 0, amount: 0 };
    }

    // Mark all as paid
    const referralIds = referrals.map(r => r.id);
    await supabase
      .from('referrals')
      .update({ status: 'paid' })
      .in('id', referralIds);

    // Update affiliate earnings
    const totalAmount = referrals.reduce((sum, r) => sum + r.commission_amount, 0);
    
    const { data: affiliate } = await supabase
      .from('affiliates')
      .select('*')
      .eq('id', affiliateId)
      .single();

    if (affiliate) {
      await supabase
        .from('affiliates')
        .update({
          paid_earnings: affiliate.paid_earnings + totalAmount,
          pending_earnings: Math.max(0, affiliate.pending_earnings - totalAmount),
        })
        .eq('id', affiliateId);
    }

    return {
      success: true,
      count: referrals.length,
      amount: totalAmount,
    };
  }

  // Admin: Get all affiliates
  async getAllAffiliates(status?: Affiliate['status']) {
    let query = supabase
      .from('affiliates')
      .select(`
        *,
        user:user_profiles(full_name, email)
      `);

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Admin: Get affiliate performance
  async getAffiliatePerformance(days = 30) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    const { data: referrals } = await supabase
      .from('referrals')
      .select(`
        *,
        affiliate:affiliates(id, code, user:user_profiles(full_name))
      `)
      .gte('created_at', fromDate.toISOString());

    // Group by affiliate
    const performance: Record<string, any> = {};
    
    referrals?.forEach(referral => {
      const affiliateId = referral.affiliate.id;
      if (!performance[affiliateId]) {
        performance[affiliateId] = {
          affiliate: referral.affiliate,
          referrals: 0,
          commission: 0,
        };
      }
      performance[affiliateId].referrals++;
      performance[affiliateId].commission += referral.commission_amount;
    });

    return Object.values(performance).sort((a: any, b: any) => b.commission - a.commission);
  }
}

export const affiliateService = new AffiliateService();
