import { supabase } from '@/lib/supabase';
import { analyticsService } from './analyticsService';
import { supportService } from './supportService';
import { securityService } from './securityService';

export interface DashboardStats {
  revenue: {
    total: number;
    this_month: number;
    last_month: number;
    growth: number;
  };
  orders: {
    total: number;
    pending: number;
    completed: number;
    cancelled: number;
  };
  customers: {
    total: number;
    new_this_month: number;
    active: number;
  };
  products: {
    total: number;
    low_stock: number;
    out_of_stock: number;
  };
}

class AdminService {
  // Check if user is admin
  async isAdmin(userId: string): Promise<boolean> {
    const { data } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('user_id', userId)
      .single();

    return data?.role === 'admin' || data?.role === 'super_admin';
  }

  // Get dashboard statistics
  async getDashboardStats(): Promise<DashboardStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).toISOString();

    // Revenue stats
    const { data: allOrders } = await supabase
      .from('orders')
      .select('total_amount, status, created_at')
      .eq('status', 'completed');

    const thisMonthOrders = allOrders?.filter(o => o.created_at >= startOfMonth) || [];
    const lastMonthOrders = allOrders?.filter(o => 
      o.created_at >= startOfLastMonth && o.created_at <= endOfLastMonth
    ) || [];

    const totalRevenue = allOrders?.reduce((sum, o) => sum + o.total_amount, 0) || 0;
    const thisMonthRevenue = thisMonthOrders.reduce((sum, o) => sum + o.total_amount, 0);
    const lastMonthRevenue = lastMonthOrders.reduce((sum, o) => sum + o.total_amount, 0);
    const revenueGrowth = lastMonthRevenue > 0 
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100)
      : 0;

    // Order stats
    const { data: orders } = await supabase
      .from('orders')
      .select('status');

    const orderStats = {
      total: orders?.length || 0,
      pending: orders?.filter(o => o.status === 'pending').length || 0,
      completed: orders?.filter(o => o.status === 'completed').length || 0,
      cancelled: orders?.filter(o => o.status === 'cancelled').length || 0,
    };

    // Customer stats
    const { data: allCustomers } = await supabase
      .from('user_profiles')
      .select('created_at');

    const newThisMonth = allCustomers?.filter(c => c.created_at >= startOfMonth).length || 0;

    // Get active customers (placed order in last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const { data: recentOrders } = await supabase
      .from('orders')
      .select('user_id')
      .gte('created_at', thirtyDaysAgo);

    const activeCustomers = new Set(recentOrders?.map(o => o.user_id)).size;

    // Product stats
    const { data: products } = await supabase
      .from('products')
      .select('id');

    const { data: inventory } = await supabase
      .from('warehouse_inventory')
      .select('quantity, reserved_quantity');

    const lowStock = inventory?.filter(i => (i.quantity - i.reserved_quantity) < 10).length || 0;
    const outOfStock = inventory?.filter(i => (i.quantity - i.reserved_quantity) <= 0).length || 0;

    return {
      revenue: {
        total: totalRevenue,
        this_month: thisMonthRevenue,
        last_month: lastMonthRevenue,
        growth: revenueGrowth,
      },
      orders: orderStats,
      customers: {
        total: allCustomers?.length || 0,
        new_this_month: newThisMonth,
        active: activeCustomers,
      },
      products: {
        total: products?.length || 0,
        low_stock: lowStock,
        out_of_stock: outOfStock,
      },
    };
  }

  // Get comprehensive dashboard
  async getCompleteDashboard() {
    const [stats, analytics, support, security] = await Promise.all([
      this.getDashboardStats(),
      analyticsService.getDashboardSummary(),
      supportService.getTicketStats(),
      securityService.getSecurityDashboard(),
    ]);

    return {
      stats,
      analytics,
      support,
      security,
    };
  }

  // Get all users with pagination
  async getUsers(page = 1, limit = 50, filters?: {
    role?: string;
    status?: string;
    search?: string;
  }) {
    let query = supabase
      .from('user_profiles')
      .select('*, user:users(email, created_at)', { count: 'exact' });

    if (filters?.role) {
      query = query.eq('role', filters.role);
    }

    if (filters?.search) {
      query = query.or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query
      .range(from, to)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      users: data,
      total: count || 0,
      page,
      limit,
      total_pages: Math.ceil((count || 0) / limit),
    };
  }

  // Get all orders with pagination
  async getOrders(page = 1, limit = 50, filters?: {
    status?: string;
    date_from?: string;
    date_to?: string;
  }) {
    let query = supabase
      .from('orders')
      .select(`
        *,
        user:user_profiles(full_name, email),
        items:order_items(*)
      `, { count: 'exact' });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.date_from) {
      query = query.gte('created_at', filters.date_from);
    }

    if (filters?.date_to) {
      query = query.lte('created_at', filters.date_to);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query
      .range(from, to)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      orders: data,
      total: count || 0,
      page,
      limit,
      total_pages: Math.ceil((count || 0) / limit),
    };
  }

  // Get all products with pagination
  async getProducts(page = 1, limit = 50, filters?: {
    category?: string;
    brand?: string;
    status?: string;
    search?: string;
  }) {
    let query = supabase
      .from('products')
      .select(`
        *,
        variants:product_variants(*)
      `, { count: 'exact' });

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    if (filters?.brand) {
      query = query.eq('brand', filters.brand);
    }

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query
      .range(from, to)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      products: data,
      total: count || 0,
      page,
      limit,
      total_pages: Math.ceil((count || 0) / limit),
    };
  }

  // Bulk update product status
  async bulkUpdateProductStatus(productIds: string[], status: string) {
    const { error } = await supabase
      .from('products')
      .update({ status })
      .in('id', productIds);

    if (error) throw error;

    await securityService.logAudit({
      action: 'bulk_product_status_update',
      resource_type: 'product',
      details: { product_ids: productIds, status },
    });
  }

  // Bulk delete products
  async bulkDeleteProducts(productIds: string[]) {
    const { error } = await supabase
      .from('products')
      .delete()
      .in('id', productIds);

    if (error) throw error;

    await securityService.logAudit({
      action: 'bulk_product_delete',
      resource_type: 'product',
      details: { product_ids: productIds },
    });
  }

  // Export data to CSV
  async exportToCSV(tableName: string, filters?: Record<string, any>) {
    // Get data
    let query = supabase.from(tableName).select('*');

    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          query = query.eq(key, filters[key]);
        }
      });
    }

    const { data, error } = await query;

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error('No data to export');
    }

    // Convert to CSV
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    data.forEach(row => {
      const values = headers.map(header => {
        const value = row[header];
        // Escape commas and quotes
        return typeof value === 'string' && (value.includes(',') || value.includes('"'))
          ? `"${value.replace(/"/g, '""')}"`
          : value;
      });
      csvRows.push(values.join(','));
    });

    return csvRows.join('\n');
  }

  // Get system settings
  async getSystemSettings() {
    const { data, error } = await supabase
      .from('settings')
      .select('*');

    if (error) throw error;

    // Convert array to object
    const settings: Record<string, any> = {};
    data?.forEach(setting => {
      settings[setting.key] = setting.value;
    });

    return settings;
  }

  // Update system setting
  async updateSetting(key: string, value: any) {
    const { data: existing } = await supabase
      .from('settings')
      .select('id')
      .eq('key', key)
      .single();

    if (existing) {
      const { error } = await supabase
        .from('settings')
        .update({ value })
        .eq('key', key);

      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('settings')
        .insert([{ key, value }]);

      if (error) throw error;
    }

    await securityService.logAudit({
      action: 'setting_updated',
      resource_type: 'setting',
      details: { key, value },
    });
  }

  // Get activity feed
  async getActivityFeed(limit = 50) {
    const { data, error } = await supabase
      .from('audit_logs')
      .select(`
        *,
        user:user_profiles(full_name, avatar_url)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  }

  // Send bulk notification
  async sendBulkNotification(userIds: string[], notification: {
    type: string;
    title: string;
    message: string;
  }) {
    const notifications = userIds.map(userId => ({
      user_id: userId,
      ...notification,
      is_read: false,
    }));

    const { error } = await supabase
      .from('notifications')
      .insert(notifications);

    if (error) throw error;

    await securityService.logAudit({
      action: 'bulk_notification_sent',
      resource_type: 'notification',
      details: { user_count: userIds.length, ...notification },
    });
  }

  // Database backup (trigger)
  async triggerDatabaseBackup() {
    // In production, this would trigger a database backup process
    // For now, log the action
    await securityService.logAudit({
      action: 'database_backup_triggered',
      resource_type: 'system',
    });

    return { success: true, message: 'Backup initiated' };
  }

  // Clear cache
  async clearCache(cacheType?: string) {
    // In production, clear Redis or other cache
    await securityService.logAudit({
      action: 'cache_cleared',
      resource_type: 'system',
      details: { cache_type: cacheType || 'all' },
    });

    return { success: true };
  }
}

export const adminService = new AdminService();
