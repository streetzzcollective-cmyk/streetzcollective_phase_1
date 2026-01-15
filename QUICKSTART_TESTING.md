# 🚀 Quick Start Guide - Testing Your Complete Backend

## Step 1: Database Setup (5 minutes)

### 1.1 Open Supabase SQL Editor
1. Go to your Supabase project dashboard
2. Click on "SQL Editor" in the left sidebar
3. Click "New Query"

### 1.2 Run the Complete Schema
1. Open `database/complete-schema.sql` file
2. Copy ALL the contents
3. Paste into Supabase SQL Editor
4. Click "Run" or press Ctrl+Enter
5. Wait for "Success" message

✅ You now have 40+ tables created with all relationships!

## Step 2: Test Basic Features (10 minutes)

### 2.1 Test User Registration
Add this to your DezStreetz or JanaiLynn page:

```typescript
import { userService } from '@/services/userService';

// Test registration
const testRegistration = async () => {
  try {
    const result = await userService.register({
      email: 'test@example.com',
      password: 'Test123!@#',
      name: 'Test User',
      phone: '1234567890'
    });
    console.log('Registration success:', result);
  } catch (error) {
    console.error('Registration error:', error);
  }
};
```

### 2.2 Test Product Analytics
Add to any product page:

```typescript
import { analyticsService } from '@/services/analyticsService';

// Track page view
useEffect(() => {
  analyticsService.trackPageView(window.location.pathname);
}, []);

// Track product view
const handleProductView = (productId: string) => {
  analyticsService.trackProductView(productId);
};
```

### 2.3 Test Shipping Calculation
```typescript
import { shippingService } from '@/services/shippingService';

const testShipping = async () => {
  const rates = await shippingService.calculateShipping(
    {
      country: 'India',
      state: 'Maharashtra',
      postal_code: '400001'
    },
    2.5 // weight in kg
  );
  console.log('Shipping rates:', rates);
};
```

## Step 3: Test Admin Features (5 minutes)

### 3.1 Get Dashboard Stats
```typescript
import { adminService } from '@/services/adminService';

const Dashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      const data = await adminService.getCompleteDashboard();
      setStats(data);
      console.log('Dashboard stats:', data);
    };
    loadStats();
  }, []);

  return (
    <div>
      {stats && (
        <div>
          <h2>Revenue: ₹{stats.stats.revenue.total}</h2>
          <h3>Orders: {stats.stats.orders.total}</h3>
          <h3>Customers: {stats.stats.customers.total}</h3>
        </div>
      )}
    </div>
  );
};
```

### 3.2 Test Analytics Dashboard
```typescript
import { analyticsService } from '@/services/analyticsService';

const AnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const loadAnalytics = async () => {
      const data = await analyticsService.getDashboardSummary();
      setAnalytics(data);
      console.log('Analytics:', data);
    };
    loadAnalytics();
  }, []);

  return (
    <div>
      <h2>Analytics Dashboard</h2>
      {analytics && (
        <>
          <p>Revenue: ₹{analytics.revenue.total_revenue}</p>
          <p>Orders: {analytics.revenue.total_orders}</p>
          <p>Top Products: {analytics.topProducts.length}</p>
        </>
      )}
    </div>
  );
};
```

## Step 4: Test Support System (5 minutes)

### 4.1 Create a Test Ticket
```typescript
import { supportService } from '@/services/supportService';

const createTestTicket = async () => {
  const ticket = await supportService.createTicket({
    user_id: 'your-user-id', // Get from auth
    subject: 'Test Support Ticket',
    description: 'This is a test ticket',
    category: 'Technical Support'
  });
  console.log('Ticket created:', ticket);
};
```

### 4.2 Load FAQs
```typescript
const loadFAQs = async () => {
  const faqs = await supportService.getFAQs();
  console.log('FAQs:', faqs);
};
```

## Step 5: Test Inventory System (5 minutes)

### 5.1 Check Product Availability
```typescript
import { inventoryService } from '@/services/inventoryService';

const checkStock = async (productId: string, variantId: string) => {
  const availability = await inventoryService.checkAvailability(
    productId,
    variantId,
    2 // quantity to check
  );
  console.log('Stock available:', availability);
};
```

### 5.2 Get Low Stock Products
```typescript
const getLowStock = async () => {
  const lowStock = await inventoryService.getLowStockProducts(10);
  console.log('Low stock products:', lowStock);
};
```

## Step 6: Test Email System (Mock)

### 6.1 Send Welcome Email
```typescript
import { notificationService } from '@/services/notificationService';

const sendWelcome = async () => {
  await notificationService.sendWelcomeEmail(
    'user@example.com',
    'John Doe'
  );
  console.log('Welcome email queued');
};
```

### 6.2 Create In-App Notification
```typescript
const createNotification = async (userId: string) => {
  const notification = await notificationService.createNotification(
    userId,
    {
      type: 'order',
      title: 'Order Confirmed',
      message: 'Your order has been confirmed!',
      link: '/orders/123'
    }
  );
  console.log('Notification created:', notification);
};
```

## Step 7: Test CMS Features (5 minutes)

### 7.1 Create a Banner
```typescript
import { cmsService } from '@/services/cmsService';

const createBanner = async () => {
  const banner = await cmsService.createBanner({
    title: 'Summer Sale',
    description: '50% off on all items',
    image_url: 'https://example.com/banner.jpg',
    position: 'home_hero',
    is_active: true,
    order: 1
  });
  console.log('Banner created:', banner);
};
```

### 7.2 Create Blog Post
```typescript
const createBlogPost = async () => {
  const post = await cmsService.createBlogPost({
    title: 'New Collection Launch',
    slug: cmsService.generateSlug('New Collection Launch'),
    content: 'Check out our new collection...',
    author_id: 'your-user-id',
    category: 'News',
    tags: ['fashion', 'new-arrival'],
    status: 'published'
  });
  console.log('Blog post created:', post);
};
```

## Step 8: Test Affiliate System (5 minutes)

### 8.1 Apply for Affiliate
```typescript
import { affiliateService } from '@/services/affiliateService';

const applyAffiliate = async (userId: string) => {
  const affiliate = await affiliateService.applyForAffiliate(userId);
  console.log('Affiliate code:', affiliate.code);
  console.log('Affiliate link:', affiliateService.getAffiliateLink(affiliate.code));
};
```

### 8.2 Get Affiliate Dashboard
```typescript
const getAffiliateDashboard = async (affiliateId: string) => {
  const dashboard = await affiliateService.getAffiliateDashboard(affiliateId);
  console.log('Affiliate stats:', dashboard);
};
```

## Step 9: Test Security Features (5 minutes)

### 9.1 Log Audit Event
```typescript
import { securityService } from '@/services/securityService';

const logAction = async (userId: string) => {
  await securityService.logAudit({
    user_id: userId,
    action: 'product_viewed',
    resource_type: 'product',
    resource_id: 'product-123',
    details: { source: 'web' }
  });
  console.log('Audit logged');
};
```

### 9.2 Check Password Strength
```typescript
const checkPassword = (password: string) => {
  const result = securityService.validatePasswordStrength(password);
  console.log('Password strength:', result);
};
```

## Step 10: Test Complete Order Flow (10 minutes)

### Full E-Commerce Flow
```typescript
// 1. Track product view
await analyticsService.trackProductView(productId, userId);

// 2. Check inventory
const available = await inventoryService.checkAvailability(
  productId, 
  variantId, 
  quantity
);

// 3. Add to cart (using existing cartStore)
cartStore.addItem({...});

// 4. Calculate shipping
const shippingRates = await shippingService.calculateShipping(
  address,
  totalWeight
);

// 5. Create order
const order = await orderService.createOrder(userId, cartItems, {
  addressId: addressId,
  couponCode: 'SAVE10'
});

// 6. Reserve inventory
await inventoryService.reserveInventory(orderItems, order.id);

// 7. Send confirmation email
await notificationService.sendOrderConfirmation(
  userEmail,
  {
    order_number: order.order_number,
    total_amount: order.total_amount,
    items: orderItems
  }
);

// 8. Create shipment
const shipment = await shippingService.createShipment({
  order_id: order.id,
  carrier_id: selectedCarrierId,
  weight: totalWeight
});

// 9. Update shipment with tracking
await shippingService.updateShipmentStatus(
  shipment.id,
  'in_transit',
  'TRACK123456'
);

// 10. Send shipping notification
await notificationService.sendShippingNotification(
  userEmail,
  {
    order_number: order.order_number,
    tracking_number: 'TRACK123456',
    carrier: 'FedEx'
  }
);

console.log('Complete order flow executed successfully!');
```

## 🎯 What to Check

After running these tests, verify:

1. **Supabase Dashboard**
   - Check if tables have data
   - Look at recent logs
   - Verify RLS policies are active

2. **Browser Console**
   - No error messages
   - Successful API responses
   - Correct data being logged

3. **Network Tab**
   - API calls returning 200 OK
   - Response data looks correct
   - No CORS errors

## 🐛 Common Issues & Solutions

### Issue: "Table does not exist"
**Solution**: Run the complete-schema.sql again

### Issue: "Row Level Security policy violation"
**Solution**: Make sure you're authenticated or temporarily disable RLS for testing

### Issue: "Type errors in services"
**Solution**: These are TypeScript warnings, code will work. Update database.ts types if needed.

### Issue: "Supabase client not initialized"
**Solution**: Check your `.env` file has correct Supabase credentials

### Issue: "Function not found"
**Solution**: Some RLS functions might need to be created. Check Supabase logs.

## ✅ Success Criteria

You'll know everything works when:

- ✅ No console errors
- ✅ Data appears in Supabase tables
- ✅ API responses are successful
- ✅ Analytics tracking works
- ✅ Orders can be created
- ✅ Emails are queued
- ✅ Inventory updates correctly
- ✅ Support tickets are created
- ✅ Admin dashboard shows stats

## 🎉 You're Ready!

Once all tests pass, your backend is fully operational and ready for production use!

## 📚 Next Steps

1. Build admin UI components
2. Add more product data
3. Configure real email service
4. Set up payment gateway
5. Deploy to production
6. Monitor with analytics

Happy coding! 🚀
