import { supabase } from '@/lib/supabase';

export interface SMSMessage {
  id: string;
  to_phone: string;
  message: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  error_message?: string;
  sent_at?: string;
  delivered_at?: string;
  created_at: string;
}

export interface TwilioConfig {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
}

class TwilioService {
  private accountSid: string;
  private authToken: string;
  private fromPhone: string;
  private isConfigured: boolean;

  constructor() {
    // Get Twilio credentials from environment variables
    this.accountSid = import.meta.env.VITE_TWILIO_ACCOUNT_SID || '';
    this.authToken = import.meta.env.VITE_TWILIO_AUTH_TOKEN || '';
    this.fromPhone = import.meta.env.VITE_TWILIO_PHONE_NUMBER || '';
    this.isConfigured = !!(this.accountSid && this.authToken && this.fromPhone);

    if (!this.isConfigured) {
      console.warn('Twilio not configured. SMS functionality will be disabled.');
    }
  }

  // Check if Twilio is configured
  isEnabled(): boolean {
    return this.isConfigured;
  }

  // Send SMS via Twilio API
  async sendSMS(to: string, message: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.isConfigured) {
      console.error('Twilio is not configured. Please set environment variables.');
      // Queue message for later sending
      await this.queueSMS(to, message);
      return { success: false, error: 'Twilio not configured' };
    }

    try {
      // Format phone number (ensure it has country code)
      const formattedPhone = this.formatPhoneNumber(to);

      // Twilio API endpoint
      const url = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`;

      // Create form data
      const formData = new URLSearchParams();
      formData.append('To', formattedPhone);
      formData.append('From', this.fromPhone);
      formData.append('Body', message);

      // Make API request
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${this.accountSid}:${this.authToken}`),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        // Log successful send
        await this.logSMS(to, message, 'sent', data.sid);
        return { success: true, messageId: data.sid };
      } else {
        // Log failed send
        await this.logSMS(to, message, 'failed', undefined, data.message);
        return { success: false, error: data.message };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await this.logSMS(to, message, 'failed', undefined, errorMessage);
      return { success: false, error: errorMessage };
    }
  }

  // Format phone number to E.164 format
  formatPhoneNumber(phone: string): string {
    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, '');

    // If number doesn't start with country code, add India's (+91)
    if (!cleaned.startsWith('91') && cleaned.length === 10) {
      cleaned = '91' + cleaned;
    }

    // Add + prefix
    if (!cleaned.startsWith('+')) {
      cleaned = '+' + cleaned;
    }

    return cleaned;
  }

  // Queue SMS for later sending
  async queueSMS(to: string, message: string): Promise<void> {
    await supabase.from('sms_queue').insert([{
      to_phone: to,
      message,
      status: 'pending',
    }]);
  }

  // Log SMS to database
  async logSMS(
    to: string, 
    message: string, 
    status: 'pending' | 'sent' | 'failed',
    twilioSid?: string,
    errorMessage?: string
  ): Promise<void> {
    await supabase.from('sms_logs').insert([{
      to_phone: to,
      message,
      status,
      twilio_sid: twilioSid,
      error_message: errorMessage,
      sent_at: status === 'sent' ? new Date().toISOString() : null,
    }]);
  }

  // Send order confirmation SMS
  async sendOrderConfirmation(phone: string, orderData: {
    order_number: string;
    total_amount: number;
    items_count: number;
  }): Promise<void> {
    const message = `Order Confirmed! 🎉\n\nOrder #${orderData.order_number}\nTotal: ₹${orderData.total_amount.toFixed(2)}\nItems: ${orderData.items_count}\n\nTrack your order at: ${window.location.origin}/orders/${orderData.order_number}`;
    
    await this.sendSMS(phone, message);
  }

  // Send order shipped SMS
  async sendOrderShipped(phone: string, orderData: {
    order_number: string;
    tracking_number?: string;
    carrier?: string;
    estimated_delivery?: string;
  }): Promise<void> {
    let message = `Your order has been shipped! 📦\n\nOrder #${orderData.order_number}`;
    
    if (orderData.tracking_number) {
      message += `\nTracking: ${orderData.tracking_number}`;
    }
    
    if (orderData.carrier) {
      message += `\nCarrier: ${orderData.carrier}`;
    }
    
    if (orderData.estimated_delivery) {
      message += `\nEst. Delivery: ${orderData.estimated_delivery}`;
    }
    
    message += `\n\nTrack: ${window.location.origin}/track/${orderData.tracking_number || orderData.order_number}`;
    
    await this.sendSMS(phone, message);
  }

  // Send order delivered SMS
  async sendOrderDelivered(phone: string, orderData: {
    order_number: string;
  }): Promise<void> {
    const message = `Your order has been delivered! ✅\n\nOrder #${orderData.order_number}\n\nEnjoy your purchase! Please leave a review at: ${window.location.origin}/orders/${orderData.order_number}`;
    
    await this.sendSMS(phone, message);
  }

  // Send order cancelled SMS
  async sendOrderCancelled(phone: string, orderData: {
    order_number: string;
    reason?: string;
  }): Promise<void> {
    let message = `Order Cancelled\n\nOrder #${orderData.order_number}`;
    
    if (orderData.reason) {
      message += `\nReason: ${orderData.reason}`;
    }
    
    message += `\n\nIf you have questions, contact support: ${window.location.origin}/support`;
    
    await this.sendSMS(phone, message);
  }

  // Send order out for delivery SMS
  async sendOutForDelivery(phone: string, orderData: {
    order_number: string;
    tracking_number?: string;
  }): Promise<void> {
    const message = `Your order is out for delivery! 🚚\n\nOrder #${orderData.order_number}\n\nIt should arrive today. Please keep your phone handy.\n\nTrack: ${window.location.origin}/track/${orderData.tracking_number || orderData.order_number}`;
    
    await this.sendSMS(phone, message);
  }

  // Send payment reminder SMS
  async sendPaymentReminder(phone: string, orderData: {
    order_number: string;
    amount: number;
  }): Promise<void> {
    const message = `Payment Pending ⏰\n\nOrder #${orderData.order_number}\nAmount: ₹${orderData.amount.toFixed(2)}\n\nComplete payment: ${window.location.origin}/orders/${orderData.order_number}/pay`;
    
    await this.sendSMS(phone, message);
  }

  // Send OTP for verification
  async sendOTP(phone: string, otp: string, purpose: 'registration' | 'login' | 'reset_password' = 'login'): Promise<void> {
    const purposeText = {
      registration: 'account registration',
      login: 'login',
      reset_password: 'password reset',
    };

    const message = `Your OTP for ${purposeText[purpose]} is: ${otp}\n\nThis code expires in 10 minutes. Do not share this code with anyone.`;
    
    await this.sendSMS(phone, message);
  }

  // Send custom message
  async sendCustomMessage(phone: string, message: string): Promise<void> {
    await this.sendSMS(phone, message);
  }

  // Send promotional SMS
  async sendPromotionalSMS(phone: string, promoData: {
    title: string;
    description: string;
    code?: string;
    discount?: string;
    expiry?: string;
  }): Promise<void> {
    let message = `${promoData.title} 🎁\n\n${promoData.description}`;
    
    if (promoData.code) {
      message += `\n\nCode: ${promoData.code}`;
    }
    
    if (promoData.discount) {
      message += `\nDiscount: ${promoData.discount}`;
    }
    
    if (promoData.expiry) {
      message += `\nExpires: ${promoData.expiry}`;
    }
    
    message += `\n\nShop now: ${window.location.origin}`;
    
    await this.sendSMS(phone, message);
  }

  // Bulk SMS sending
  async sendBulkSMS(phones: string[], message: string): Promise<{
    success: number;
    failed: number;
    results: Array<{ phone: string; success: boolean; error?: string }>;
  }> {
    const results = [];
    let successCount = 0;
    let failedCount = 0;

    for (const phone of phones) {
      const result = await this.sendSMS(phone, message);
      
      if (result.success) {
        successCount++;
      } else {
        failedCount++;
      }
      
      results.push({
        phone,
        success: result.success,
        error: result.error,
      });

      // Add delay between messages to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return {
      success: successCount,
      failed: failedCount,
      results,
    };
  }

  // Process SMS queue (should be called by background job)
  async processSMSQueue(limit = 10): Promise<void> {
    if (!this.isConfigured) {
      console.log('Twilio not configured. Skipping SMS queue processing.');
      return;
    }

    const { data: messages } = await supabase
      .from('sms_queue')
      .select('*')
      .eq('status', 'pending')
      .limit(limit);

    if (!messages || messages.length === 0) return;

    for (const msg of messages) {
      const result = await this.sendSMS(msg.to_phone, msg.message);
      
      await supabase
        .from('sms_queue')
        .update({
          status: result.success ? 'sent' : 'failed',
          error_message: result.error,
          sent_at: result.success ? new Date().toISOString() : null,
        })
        .eq('id', msg.id);
    }
  }

  // Get SMS logs
  async getSMSLogs(filters?: {
    phone?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
    limit?: number;
  }): Promise<SMSMessage[]> {
    let query = supabase.from('sms_logs').select('*');

    if (filters?.phone) {
      query = query.eq('to_phone', filters.phone);
    }

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.date_from) {
      query = query.gte('created_at', filters.date_from);
    }

    if (filters?.date_to) {
      query = query.lte('created_at', filters.date_to);
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .limit(filters?.limit || 100);

    if (error) throw error;
    return data || [];
  }

  // Get SMS statistics
  async getSMSStats(days = 30): Promise<{
    total: number;
    sent: number;
    failed: number;
    pending: number;
    success_rate: number;
  }> {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    const { data } = await supabase
      .from('sms_logs')
      .select('status')
      .gte('created_at', fromDate.toISOString());

    const stats = {
      total: data?.length || 0,
      sent: 0,
      failed: 0,
      pending: 0,
      success_rate: 0,
    };

    data?.forEach(msg => {
      if (msg.status === 'sent') stats.sent++;
      else if (msg.status === 'failed') stats.failed++;
      else if (msg.status === 'pending') stats.pending++;
    });

    stats.success_rate = stats.total > 0 
      ? (stats.sent / stats.total * 100) 
      : 0;

    return stats;
  }

  // Verify phone number format
  validatePhoneNumber(phone: string): boolean {
    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Check if it's a valid length (10 digits for India without country code)
    if (cleaned.length === 10) return true;
    
    // Check if it's a valid length with country code (12 digits for India with 91)
    if (cleaned.length === 12 && cleaned.startsWith('91')) return true;
    
    return false;
  }
}

export const twilioService = new TwilioService();
