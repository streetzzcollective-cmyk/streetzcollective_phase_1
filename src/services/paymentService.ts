// Payment Integration Service for Razorpay
import { orderService } from './orderService';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

class PaymentService {
  private razorpayKey: string;

  constructor() {
    this.razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || '';
  }

  // Load Razorpay script
  loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      // Check if already loaded
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  // Initialize Razorpay payment
  async initiatePayment(
    orderId: string,
    amount: number,
    userDetails: {
      name: string;
      email: string;
      phone: string;
    }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Load Razorpay script
      const scriptLoaded = await this.loadRazorpayScript();
      if (!scriptLoaded) {
        return { success: false, error: 'Failed to load payment gateway' };
      }

      // Create Razorpay order (you'll need a backend endpoint for this)
      // For now, we'll use the amount directly
      const razorpayOrderId = `order_${orderId}`;

      return new Promise((resolve) => {
        const options: RazorpayOptions = {
          key: this.razorpayKey,
          amount: amount * 100, // Convert to paise
          currency: 'INR',
          name: 'STREETZ COLLECTIVE',
          description: 'MY HOOD Purchase',
          order_id: razorpayOrderId,
          handler: async (response: RazorpayResponse) => {
            try {
              // Verify payment on backend
              await orderService.confirmPayment(orderId, {
                gateway: 'razorpay',
                transaction_id: response.razorpay_payment_id,
                payment_method: 'UPI/Card'
              });

              resolve({ success: true });
            } catch (error) {
              resolve({ success: false, error: 'Payment verification failed' });
            }
          },
          prefill: {
            name: userDetails.name,
            email: userDetails.email,
            contact: userDetails.phone
          },
          theme: {
            color: '#8B4513' // Streetz Collective brand color
          }
        };

        const razorpay = new window.Razorpay(options);
        
        razorpay.on('payment.failed', (response: any) => {
          resolve({
            success: false,
            error: response.error.description || 'Payment failed'
          });
        });

        razorpay.open();
      });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Payment failed'
      };
    }
  }

  // Cash on Delivery (COD)
  async processCOD(orderId: string): Promise<{ success: boolean; error?: string }> {
    try {
      await orderService.confirmPayment(orderId, {
        gateway: 'cod',
        transaction_id: `COD_${orderId}`,
        payment_method: 'Cash on Delivery'
      });

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'COD processing failed'
      };
    }
  }

  // Stripe integration (optional)
  async initiateStripePayment(
    orderId: string,
    amount: number
  ): Promise<{ success: boolean; error?: string; clientSecret?: string }> {
    try {
      // This would call your backend to create a Stripe payment intent
      // const response = await fetch('/api/create-payment-intent', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ orderId, amount })
      // });
      
      // const { clientSecret } = await response.json();
      // return { success: true, clientSecret };

      // For now, return a placeholder
      return { 
        success: false, 
        error: 'Stripe integration requires backend setup' 
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Stripe payment failed'
      };
    }
  }

  // Verify payment signature (Razorpay)
  verifyPaymentSignature(
    orderId: string,
    paymentId: string,
    signature: string
  ): boolean {
    // This should be done on backend for security
    // Here's the logic for reference:
    // const crypto = require('crypto');
    // const generated_signature = crypto
    //   .createHmac('sha256', RAZORPAY_KEY_SECRET)
    //   .update(orderId + '|' + paymentId)
    //   .digest('hex');
    // return generated_signature === signature;
    
    return true; // Placeholder - implement on backend
  }
}

export const paymentService = new PaymentService();

// ============================================
// USAGE EXAMPLE
// ============================================

/*
import { paymentService } from '@/services/paymentService';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { orderService } from '@/services/orderService';

async function handleCheckout() {
  const { items, clearCart } = useCartStore.getState();
  const { user } = useAuthStore.getState();

  try {
    // 1. Create order
    const order = await orderService.createOrder(user!.id, items, {
      addressId: selectedAddressId,
      couponCode: appliedCoupon
    });

    // 2. Initiate payment
    const result = await paymentService.initiatePayment(
      order.id,
      order.total_amount,
      {
        name: user!.name,
        email: user!.email,
        phone: user!.phone || ''
      }
    );

    if (result.success) {
      // Payment successful
      await clearCart();
      navigate(`/orders/${order.id}`);
    } else {
      // Payment failed
      alert(result.error);
    }
  } catch (error) {
    console.error('Checkout failed:', error);
  }
}

// For COD
async function handleCOD() {
  const order = await orderService.createOrder(...);
  const result = await paymentService.processCOD(order.id);
  
  if (result.success) {
    await clearCart();
    navigate(`/orders/${order.id}`);
  }
}
*/

// ============================================
// BACKEND ENDPOINT NEEDED (Node.js/Express example)
// ============================================

/*
// Backend API endpoint to create Razorpay order
app.post('/api/create-razorpay-order', async (req, res) => {
  const Razorpay = require('razorpay');
  
  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });

  const { orderId, amount } = req.body;

  try {
    const order = await razorpay.orders.create({
      amount: amount * 100, // paise
      currency: 'INR',
      receipt: orderId,
      payment_capture: 1
    });

    res.json({
      success: true,
      order_id: order.id,
      amount: order.amount
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Backend webhook to verify payment
app.post('/api/razorpay-webhook', async (req, res) => {
  const crypto = require('crypto');
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  const shasum = crypto.createHmac('sha256', secret);
  shasum.update(JSON.stringify(req.body));
  const digest = shasum.digest('hex');

  if (digest === req.headers['x-razorpay-signature']) {
    // Payment is verified
    const { order_id, payment_id } = req.body.payload.payment.entity;
    
    // Update order in database
    await updateOrderPaymentStatus(order_id, payment_id);
    
    res.json({ status: 'ok' });
  } else {
    res.status(400).json({ error: 'Invalid signature' });
  }
});
*/
