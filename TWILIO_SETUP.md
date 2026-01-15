# 📱 Twilio SMS Integration Setup Guide

## Overview
Your e-commerce platform now has **complete SMS notification support** via Twilio for order updates, OTP verification, and promotional messages.

## 🎯 Features Implemented

### Order Notifications via SMS
- ✅ Order confirmation
- ✅ Order shipped with tracking
- ✅ Out for delivery alert
- ✅ Order delivered confirmation
- ✅ Order cancelled notification
- ✅ Payment reminder

### Authentication & Security
- ✅ OTP verification for login
- ✅ OTP for registration
- ✅ OTP for password reset

### Marketing
- ✅ Promotional SMS campaigns
- ✅ Bulk SMS sending
- ✅ Custom message templates

### System Features
- ✅ SMS queue management
- ✅ Automatic retry on failure
- ✅ SMS delivery tracking
- ✅ Statistics & reporting
- ✅ Phone number validation

## 📋 Prerequisites

### 1. Twilio Account Setup

1. **Create Twilio Account**
   - Go to [twilio.com/try-twilio](https://www.twilio.com/try-twilio)
   - Sign up for a free trial account
   - Verify your email

2. **Get Your Credentials**
   - Navigate to Twilio Console Dashboard
   - Copy your **Account SID**
   - Copy your **Auth Token**

3. **Get a Phone Number**
   - Go to Phone Numbers → Buy a Number
   - Choose a number with SMS capabilities
   - For India: Select an Indian number or use international number
   - Trial accounts get $15 credit

4. **Verify Test Numbers (Trial Mode)**
   - Go to Phone Numbers → Verified Caller IDs
   - Add phone numbers you want to test with
   - Enter verification code sent to your phone

## 🔧 Installation Steps

### Step 1: Database Setup

Run the SMS tables SQL in Supabase:

```bash
# In Supabase SQL Editor, run:
```

Copy and execute the contents of `database/sms_tables.sql`

This creates:
- `sms_queue` - Queue for pending SMS messages
- `sms_logs` - Log of all sent SMS messages

### Step 2: Environment Variables

Add these to your `.env` file:

```env
# Twilio Configuration
VITE_TWILIO_ACCOUNT_SID=your_account_sid_here
VITE_TWILIO_AUTH_TOKEN=your_auth_token_here
VITE_TWILIO_PHONE_NUMBER=+1234567890

# Example:
# VITE_TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
# VITE_TWILIO_AUTH_TOKEN=your_auth_token
# VITE_TWILIO_PHONE_NUMBER=+919876543210
```

**Important Notes:**
- Phone number must be in E.164 format: `+[country code][number]`
- For India: `+919876543210`
- Keep Auth Token secret - never commit to git

### Step 3: Restart Development Server

```bash
bun run dev
```

## 🚀 Usage Examples

### 1. Order Confirmation

```typescript
import { notificationService } from '@/services/notificationService';

// Send order confirmation via email + SMS
await notificationService.sendOrderConfirmation(
  'customer@example.com',
  '+919876543210', // customer phone
  {
    order_number: 'ORD-12345',
    total_amount: 2999,
    items: cartItems
  }
);
```

### 2. Shipping Notification

```typescript
import { twilioService } from '@/services/twilioService';

// Send shipping update
await twilioService.sendOrderShipped(
  '+919876543210',
  {
    order_number: 'ORD-12345',
    tracking_number: 'TRACK123456',
    carrier: 'FedEx',
    estimated_delivery: '2026-01-20'
  }
);
```

### 3. OTP Verification

```typescript
// Send OTP for login
const otp = Math.floor(100000 + Math.random() * 900000).toString();
await notificationService.sendOTP(
  '+919876543210',
  otp,
  'login'
);
```

### 4. Out for Delivery

```typescript
await twilioService.sendOutForDelivery(
  '+919876543210',
  {
    order_number: 'ORD-12345',
    tracking_number: 'TRACK123456'
  }
);
```

### 5. Order Delivered

```typescript
await twilioService.sendOrderDelivered(
  '+919876543210',
  {
    order_number: 'ORD-12345'
  }
);
```

### 6. Promotional SMS

```typescript
await twilioService.sendPromotionalSMS(
  '+919876543210',
  {
    title: 'Flash Sale!',
    description: 'Get 50% off on all items',
    code: 'FLASH50',
    discount: '50% OFF',
    expiry: 'Tonight 12 AM'
  }
);
```

### 7. Bulk SMS Campaign

```typescript
const phoneNumbers = ['+919876543210', '+919876543211', '+919876543212'];
const message = 'New collection launching tomorrow! Visit our store.';

const result = await twilioService.sendBulkSMS(phoneNumbers, message);
console.log(`Sent: ${result.success}, Failed: ${result.failed}`);
```

## 🔗 Integration with Order Flow

### Update Order Service

Enhance your order confirmation:

```typescript
// In orderService.ts - after creating order
import { notificationService } from '@/services/notificationService';

// Get user details
const { data: user } = await supabase
  .from('user_profiles')
  .select('email, phone')
  .eq('user_id', userId)
  .single();

// Send confirmation
await notificationService.sendOrderConfirmation(
  user.email,
  user.phone, // Now includes SMS
  {
    order_number: order.order_number,
    total_amount: order.total_amount,
    items: orderItems
  }
);
```

### Update Shipping Service

Enhance shipment notifications:

```typescript
// In shippingService.ts - when updating shipment status
import { notificationService } from '@/services/notificationService';

// Get order and user details
const { data: order } = await supabase
  .from('orders')
  .select('*, user:user_profiles(email, phone)')
  .eq('id', orderId)
  .single();

// Send shipping notification
if (status === 'in_transit') {
  await notificationService.sendShippingNotification(
    order.user.email,
    order.user.phone,
    {
      order_number: order.order_number,
      tracking_number: trackingNumber,
      carrier: carrierName,
      estimated_delivery: estimatedDate
    }
  );
}

// Send out for delivery notification
if (status === 'out_for_delivery') {
  await notificationService.sendOutForDelivery(
    order.user.email,
    order.user.phone,
    {
      order_number: order.order_number,
      tracking_number: trackingNumber
    }
  );
}

// Send delivered notification
if (status === 'delivered') {
  await notificationService.sendOrderDelivered(
    order.user.email,
    order.user.phone,
    {
      order_number: order.order_number
    }
  );
}
```

## 📊 Admin Features

### Get SMS Statistics

```typescript
import { twilioService } from '@/services/twilioService';

// Get SMS stats for last 30 days
const stats = await twilioService.getSMSStats(30);
console.log(`Total: ${stats.total}`);
console.log(`Success Rate: ${stats.success_rate}%`);
```

### View SMS Logs

```typescript
// Get recent SMS logs
const logs = await twilioService.getSMSLogs({
  limit: 50,
  status: 'sent'
});

// Get logs for specific phone
const userLogs = await twilioService.getSMSLogs({
  phone: '+919876543210',
  date_from: '2026-01-01'
});
```

### Process SMS Queue

```typescript
// Manually process pending SMS (can be automated with cron job)
await twilioService.processSMSQueue(10);
```

## 🎨 SMS Templates

All SMS messages include:
- Order number for reference
- Tracking links to your website
- Clear call-to-action
- Professional formatting with emojis
- Character-optimized for single SMS

Example Order Confirmation:
```
Order Confirmed! 🎉

Order #ORD-12345
Total: ₹2,999.00
Items: 3

Track your order at: https://yoursite.com/orders/ORD-12345
```

## 💰 Pricing (Twilio)

### Trial Account
- $15 credit (free)
- Can send to verified numbers only
- Perfect for development/testing

### Production Pricing (approximate)
- India SMS: $0.01-0.02 per message
- International: Varies by country
- No monthly fees (pay-as-you-go)
- Volume discounts available

### Cost Optimization Tips
1. Use SMS for critical notifications only
2. Combine with email (email is free)
3. Enable unsubscribe option
4. Use queue to batch messages
5. Monitor failed messages

## 🔒 Security Best Practices

### Environment Variables
- Never commit credentials to git
- Use different accounts for dev/prod
- Rotate Auth Tokens regularly
- Restrict IP access in Twilio console

### Phone Number Validation
```typescript
// Always validate before sending
const isValid = twilioService.validatePhoneNumber(phone);
if (isValid) {
  await twilioService.sendSMS(phone, message);
}
```

### Rate Limiting
- Service includes 1-second delay between bulk messages
- Twilio has rate limits (check your account)
- Queue system prevents overload

## 🐛 Troubleshooting

### SMS Not Sending

1. **Check Twilio Configuration**
   ```typescript
   console.log(twilioService.isEnabled()); // Should be true
   ```

2. **Verify Phone Number Format**
   ```typescript
   const formatted = twilioService.formatPhoneNumber('9876543210');
   console.log(formatted); // Should be +919876543210
   ```

3. **Check Twilio Console**
   - Go to Twilio Console → Logs
   - Check for error messages
   - Verify phone number is verified (trial mode)

4. **Check SMS Logs**
   ```typescript
   const logs = await twilioService.getSMSLogs({ status: 'failed' });
   console.log(logs);
   ```

### Common Error Messages

**"The number is unverified"**
- Trial account limitation
- Verify the phone number in Twilio console
- Or upgrade to paid account

**"Invalid phone number"**
- Check E.164 format: +[country][number]
- Use formatPhoneNumber() function

**"Insufficient balance"**
- Add credits to Twilio account
- Check account balance in console

**"Cannot deliver to landline"**
- SMS only works with mobile numbers
- Verify number type in Twilio

## 🔄 Background Job Setup (Optional)

For production, set up a cron job to process SMS queue:

```typescript
// Create a background job (Node.js/serverless function)
import { twilioService } from './services/twilioService';

export async function processSMSQueue() {
  try {
    await twilioService.processSMSQueue(50);
    console.log('SMS queue processed');
  } catch (error) {
    console.error('Queue processing failed:', error);
  }
}

// Run every minute
setInterval(processSMSQueue, 60000);
```

## 📱 Testing Checklist

- [ ] Twilio credentials configured
- [ ] Database tables created
- [ ] Environment variables set
- [ ] Phone numbers verified (trial mode)
- [ ] Order confirmation SMS works
- [ ] Shipping notification SMS works
- [ ] OTP sending works
- [ ] SMS logs are being recorded
- [ ] Statistics are showing correctly
- [ ] Error handling works (invalid numbers)

## 🎉 You're Ready!

Your e-commerce platform now has:
- ✅ Complete SMS notification system
- ✅ Order status updates via SMS
- ✅ OTP verification
- ✅ Promotional messaging
- ✅ Bulk SMS campaigns
- ✅ SMS queue management
- ✅ Delivery tracking & logging
- ✅ Admin dashboard integration

## 📚 Additional Resources

- [Twilio SMS API Docs](https://www.twilio.com/docs/sms)
- [Twilio Node.js Quickstart](https://www.twilio.com/docs/sms/quickstart/node)
- [E.164 Phone Format](https://www.twilio.com/docs/glossary/what-e164)
- [Twilio Error Codes](https://www.twilio.com/docs/api/errors)

## 🆘 Support

If you encounter issues:
1. Check Twilio Console logs
2. Check browser console for errors
3. Verify environment variables
4. Test with Twilio's API Explorer
5. Check SMS logs in database

Happy messaging! 📱✨
