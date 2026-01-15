import { supabase } from '@/lib/supabase';

export interface AnalyticsEvent {
  event_type: string;
  user_id?: string;
  data: Record<string, any>;
}

export interface ProductView {
  product_id: string;
  views: number;
  unique_views: number;
}

export interface SalesReport {
  date: string;
  orders: number;
  revenue: number;
  items_sold: number;
}

class AnalyticsService {
  // Track page view
  async trackPageView(page: string, userId?: string) {
    const { error } = await supabase
      .from('page_views')
      .insert([{
        page,
        user_id: userId,
        viewed_at: new Date().toISOString(),
      }]);

    if (error) console.error('Page view tracking error:', error);
  }

  // Track product view
  async trackProductView(productId: string, userId?: string) {
    const { error } = await supabase
      .from('product_views')
      .insert([{
        product_id: productId,
        user_id: userId,
        viewed_at: new Date().toISOString(),
      }]);

    if (error) console.error('Product view tracking error:', error);
  }

  // Track search
  async trackSearch(query: string, resultsCount: number, userId?: string) {
    const { error } = await supabase
      .from('search_logs')
      .insert([{
        query,
        results_count: resultsCount,
        user_id: userId,
      }]);

    if (error) console.error('Search tracking error:', error);
  }

  // Get product analytics
  async getProductAnalytics(productId: string, days = 30) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    const { data, error } = await supabase
      .from('product_views')
      .select('*')
      .eq('product_id', productId)
      .gte('viewed_at', fromDate.toISOString());

    if (error) throw error;

    // Calculate metrics
    const uniqueUsers = new Set(data?.filter(v => v.user_id).map(v => v.user_id)).size;
    
    return {
      total_views: data?.length || 0,
      unique_views: uniqueUsers,
      views_per_day: Math.round((data?.length || 0) / days),
    };
  }

  // Get top products
  async getTopProducts(limit = 10, days = 30) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    const { data, error } = await supabase
      .from('product_views')
      .select('product_id')
      .gte('viewed_at', fromDate.toISOString());

    if (error) throw error;

    // Count views per product
    const viewCounts: Record<string, number> = {};
    data?.forEach(view => {
      viewCounts[view.product_id] = (viewCounts[view.product_id] || 0) + 1;
    });

    // Sort and get top products
    const topProducts = Object.entries(viewCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([product_id, views]) => ({ product_id, views }));

    // Get product details
    if (topProducts.length > 0) {
      const { data: products } = await supabase
        .from('products')
        .select('id, name, image_url, price')
        .in('id', topProducts.map(p => p.product_id));

      return topProducts.map(tp => ({
        ...products?.find(p => p.id === tp.product_id),
        views: tp.views,
      }));
    }

    return [];
  }

  // Get sales report
  async getSalesReport(fromDate: string, toDate: string) {
    const { data, error } = await supabase
      .from('orders')
      .select('created_at, total_amount, id')
      .eq('status', 'completed')
      .gte('created_at', fromDate)
      .lte('created_at', toDate);

    if (error) throw error;

    // Group by date
    const reportByDate: Record<string, SalesReport> = {};
    
    data?.forEach(order => {
      const date = order.created_at.split('T')[0];
      if (!reportByDate[date]) {
        reportByDate[date] = {
          date,
          orders: 0,
          revenue: 0,
          items_sold: 0,
        };
      }
      reportByDate[date].orders++;
      reportByDate[date].revenue += order.total_amount;
    });

    // Get order items count
    for (const date in reportByDate) {
      const { data: orderItems } = await supabase
        .from('order_items')
        .select('quantity, order:orders!inner(created_at)')
        .gte('order.created_at', `${date}T00:00:00`)
        .lte('order.created_at', `${date}T23:59:59`);

      reportByDate[date].items_sold = orderItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
    }

    return Object.values(reportByDate).sort((a, b) => a.date.localeCompare(b.date));
  }

  // Get revenue summary
  async getRevenueSummary(days = 30) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    const { data, error } = await supabase
      .from('orders')
      .select('total_amount, status')
      .gte('created_at', fromDate.toISOString());

    if (error) throw error;

    const summary = {
      total_revenue: 0,
      completed_revenue: 0,
      pending_revenue: 0,
      total_orders: data?.length || 0,
      completed_orders: 0,
      pending_orders: 0,
    };

    data?.forEach(order => {
      summary.total_revenue += order.total_amount;
      if (order.status === 'completed') {
        summary.completed_revenue += order.total_amount;
        summary.completed_orders++;
      } else if (order.status === 'pending' || order.status === 'processing') {
        summary.pending_revenue += order.total_amount;
        summary.pending_orders++;
      }
    });

    return summary;
  }

  // Get customer analytics
  async getCustomerAnalytics(days = 30) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    // New customers
    const { data: newCustomers } = await supabase
      .from('user_profiles')
      .select('id')
      .gte('created_at', fromDate.toISOString());

    // Active customers (placed order)
    const { data: activeCustomers } = await supabase
      .from('orders')
      .select('user_id')
      .gte('created_at', fromDate.toISOString());

    const uniqueActiveCustomers = new Set(activeCustomers?.map(o => o.user_id)).size;

    // Repeat customers
    const userOrderCounts: Record<string, number> = {};
    activeCustomers?.forEach(order => {
      userOrderCounts[order.user_id] = (userOrderCounts[order.user_id] || 0) + 1;
    });
    const repeatCustomers = Object.values(userOrderCounts).filter(count => count > 1).length;

    return {
      new_customers: newCustomers?.length || 0,
      active_customers: uniqueActiveCustomers,
      repeat_customers: repeatCustomers,
      repeat_rate: uniqueActiveCustomers > 0 ? (repeatCustomers / uniqueActiveCustomers * 100).toFixed(2) : 0,
    };
  }

  // Get popular searches
  async getPopularSearches(limit = 10, days = 30) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    const { data, error } = await supabase
      .from('search_logs')
      .select('query, results_count')
      .gte('created_at', fromDate.toISOString());

    if (error) throw error;

    // Count search occurrences
    const searchCounts: Record<string, { count: number; avg_results: number; total_results: number }> = {};
    
    data?.forEach(search => {
      const query = search.query.toLowerCase();
      if (!searchCounts[query]) {
        searchCounts[query] = { count: 0, avg_results: 0, total_results: 0 };
      }
      searchCounts[query].count++;
      searchCounts[query].total_results += search.results_count;
    });

    // Calculate averages and sort
    return Object.entries(searchCounts)
      .map(([query, stats]) => ({
        query,
        count: stats.count,
        avg_results: Math.round(stats.total_results / stats.count),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  // Get conversion funnel
  async getConversionFunnel(days = 30) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    // Page views
    const { data: pageViews } = await supabase
      .from('page_views')
      .select('user_id')
      .gte('viewed_at', fromDate.toISOString());

    // Product views
    const { data: productViews } = await supabase
      .from('product_views')
      .select('user_id')
      .gte('viewed_at', fromDate.toISOString());

    // Cart additions
    const { data: carts } = await supabase
      .from('carts')
      .select('user_id')
      .gte('created_at', fromDate.toISOString());

    // Orders
    const { data: orders } = await supabase
      .from('orders')
      .select('user_id')
      .gte('created_at', fromDate.toISOString());

    const uniqueVisitors = new Set(pageViews?.map(v => v.user_id).filter(Boolean)).size;
    const uniqueProductViewers = new Set(productViews?.map(v => v.user_id).filter(Boolean)).size;
    const uniqueCartUsers = new Set(carts?.map(c => c.user_id)).size;
    const uniqueBuyers = new Set(orders?.map(o => o.user_id)).size;

    return {
      visitors: uniqueVisitors,
      product_viewers: uniqueProductViewers,
      cart_users: uniqueCartUsers,
      buyers: uniqueBuyers,
      view_to_cart_rate: uniqueVisitors > 0 ? ((uniqueCartUsers / uniqueVisitors) * 100).toFixed(2) : 0,
      cart_to_purchase_rate: uniqueCartUsers > 0 ? ((uniqueBuyers / uniqueCartUsers) * 100).toFixed(2) : 0,
      overall_conversion_rate: uniqueVisitors > 0 ? ((uniqueBuyers / uniqueVisitors) * 100).toFixed(2) : 0,
    };
  }

  // Dashboard summary
  async getDashboardSummary() {
    const revenue = await this.getRevenueSummary(30);
    const customers = await this.getCustomerAnalytics(30);
    const topProducts = await this.getTopProducts(5, 30);
    const funnel = await this.getConversionFunnel(30);

    return {
      revenue,
      customers,
      topProducts,
      funnel,
    };
  }
}

export const analyticsService = new AnalyticsService();
