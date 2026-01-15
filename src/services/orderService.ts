import { supabase } from '@/lib/supabase';
import { Database } from '@/types/database';

type Order = Database['public']['Tables']['orders']['Row'];
type OrderInsert = Database['public']['Tables']['orders']['Insert'];
export type Address = Database['public']['Tables']['addresses']['Row'];

export interface CheckoutData {
  addressId: string;
  couponCode?: string;
}

export interface OrderSummary {
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
}

class OrderService {
  // Calculate order summary
  async calculateOrderSummary(cartItems: any[], couponCode?: string): Promise<OrderSummary> {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    let discount = 0;
    if (couponCode) {
      const coupon = await this.validateCoupon(couponCode, subtotal);
      if (coupon) {
        if (coupon.discount_type === 'percentage') {
          discount = (subtotal * coupon.discount_value) / 100;
          if (coupon.max_discount && discount > coupon.max_discount) {
            discount = coupon.max_discount;
          }
        } else {
          discount = coupon.discount_value;
        }
      }
    }

    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * 0.18; // 18% GST
    const shipping = subtotal > 5000 ? 0 : 50; // Free shipping over ₹5000
    const total = taxableAmount + tax + shipping;

    return { subtotal, discount, tax, shipping, total };
  }

  // Validate coupon
  async validateCoupon(code: string, orderAmount: number) {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('status', 'active')
      .single();

    if (error || !data) return null;

    // Check expiry
    if (data.expiry_date && new Date(data.expiry_date) < new Date()) {
      return null;
    }

    // Check max uses
    if (data.max_uses && data.used_count >= data.max_uses) {
      return null;
    }

    // Check minimum purchase
    if (data.min_purchase && orderAmount < data.min_purchase) {
      return null;
    }

    return data;
  }

  // Create order
  async createOrder(
    userId: string,
    cartItems: any[],
    checkoutData: CheckoutData
  ): Promise<Order> {
    const summary = await this.calculateOrderSummary(cartItems, checkoutData.couponCode);

    // Start transaction
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([{
        user_id: userId,
        address_id: checkoutData.addressId,
        subtotal: summary.subtotal,
        discount: summary.discount,
        tax: summary.tax,
        shipping: summary.shipping,
        total_amount: summary.total,
        status: 'created',
        payment_status: 'pending'
      }])
      .select()
      .single();

    if (orderError) throw orderError;

    // Insert order items
    const orderItems = cartItems.map(item => ({
      order_id: order.id,
      product_variant_id: item.product_variant_id,
      product_name: item.product_name,
      size: item.size,
      color: item.color,
      price: item.price,
      quantity: item.quantity
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    // Reserve inventory
    for (const item of cartItems) {
      await this.reserveInventory(item.product_variant_id, item.quantity);
    }

    // Update coupon usage if used
    if (checkoutData.couponCode) {
      await supabase
        .from('coupons')
        .update({ used_count: supabase.sql`used_count + 1` })
        .eq('code', checkoutData.couponCode.toUpperCase());
    }

    return order;
  }

  // Reserve inventory
  async reserveInventory(variantId: string, quantity: number) {
    const { error } = await supabase.rpc('reserve_inventory', {
      variant_id: variantId,
      quantity
    });

    if (error) throw error;
  }

  // Confirm payment and update order
  async confirmPayment(orderId: string, paymentData: {
    gateway: string;
    transaction_id: string;
    payment_method: string;
  }) {
    // Update order status
    const { error: orderError } = await supabase
      .from('orders')
      .update({
        status: 'paid',
        payment_status: 'success'
      })
      .eq('id', orderId);

    if (orderError) throw orderError;

    // Insert payment record
    const { data: order } = await supabase
      .from('orders')
      .select('total_amount')
      .eq('id', orderId)
      .single();

    const { error: paymentError } = await supabase
      .from('payments')
      .insert([{
        order_id: orderId,
        gateway: paymentData.gateway,
        transaction_id: paymentData.transaction_id,
        payment_method: paymentData.payment_method,
        amount: order?.total_amount || 0,
        status: 'success'
      }]);

    if (paymentError) throw paymentError;

    // Release reserved inventory and reduce available
    await this.finalizeInventory(orderId);
  }

  // Finalize inventory (convert reserved to sold)
  async finalizeInventory(orderId: string) {
    const { data: items } = await supabase
      .from('order_items')
      .select('product_variant_id, quantity')
      .eq('order_id', orderId);

    if (!items) return;

    for (const item of items) {
      await supabase.rpc('finalize_inventory', {
        variant_id: item.product_variant_id,
        quantity: item.quantity
      });
    }
  }

  // Get user orders
  async getUserOrders(userId: string) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*),
        addresses (*),
        payments (*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Get order by ID
  async getOrderById(orderId: string) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*),
        addresses (*),
        payments (*)
      `)
      .eq('id', orderId)
      .single();

    if (error) throw error;
    return data;
  }

  // Cancel order
  async cancelOrder(orderId: string) {
    const { error } = await supabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', orderId);

    if (error) throw error;

    // Release reserved inventory
    const { data: items } = await supabase
      .from('order_items')
      .select('product_variant_id, quantity')
      .eq('order_id', orderId);

    if (items) {
      for (const item of items) {
        await supabase.rpc('release_inventory', {
          variant_id: item.product_variant_id,
          quantity: item.quantity
        });
      }
    }
  }

  // Address management
  async getAddresses(userId: string) {
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false });

    if (error) throw error;
    return data;
  }

  async addAddress(address: Omit<Address, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('addresses')
      .insert([address])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateAddress(addressId: string, updates: Partial<Address>) {
    const { data, error } = await supabase
      .from('addresses')
      .update(updates)
      .eq('id', addressId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteAddress(addressId: string) {
    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', addressId);

    if (error) throw error;
  }
}

export const orderService = new OrderService();
