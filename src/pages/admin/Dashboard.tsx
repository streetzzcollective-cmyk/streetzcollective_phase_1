import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import StatCard from '@/components/admin/StatCard';
import { adminService } from '@/services/adminService';
import { analyticsService } from '@/services/analyticsService';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const dashboardData = await adminService.getCompleteDashboard();
      setStats(dashboardData.stats);
      setAnalytics(dashboardData.analytics);

      // Get recent orders
      const ordersData = await adminService.getOrders(1, 5);
      setRecentOrders(ordersData.orders || []);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's what's happening with your store.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={DollarSign}
          label="Total Revenue"
          value={`$${stats?.revenue?.total?.toLocaleString() || 0}`}
          change={`${stats?.revenue?.growth?.toFixed(1) || 0}%`}
          changeType={stats?.revenue?.growth >= 0 ? 'increase' : 'decrease'}
          color="#10b981"
        />
        <StatCard
          icon={ShoppingCart}
          label="Total Orders"
          value={stats?.orders?.total || 0}
          change={`${stats?.orders?.pending || 0} pending`}
          color="#3b82f6"
        />
        <StatCard
          icon={Users}
          label="Total Customers"
          value={stats?.customers?.total || 0}
          change={`${stats?.customers?.new_this_month || 0} new`}
          changeType="increase"
          color="#8b5cf6"
        />
        <StatCard
          icon={Package}
          label="Total Products"
          value={stats?.products?.total || 0}
          change={`${stats?.products?.low_stock || 0} low stock`}
          changeType="decrease"
          color="#f59e0b"
        />
      </div>

      {/* Revenue & Orders Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 border border-gray-200"
        >
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Revenue Overview</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-700">This Month</span>
                <span className="font-semibold text-gray-900">${stats?.revenue?.this_month?.toLocaleString() || 0}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: '75%' }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-700">Last Month</span>
                <span className="font-semibold text-gray-900">${stats?.revenue?.last_month?.toLocaleString() || 0}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: '60%' }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl p-6 border border-gray-200"
        >
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Order Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle size={20} className="text-green-500" />
                <span className="text-sm text-gray-900">Completed</span>
              </div>
              <span className="font-semibold text-gray-900">{stats?.orders?.completed || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock size={20} className="text-yellow-500" />
                <span className="text-sm text-gray-900">Pending</span>
              </div>
              <span className="font-semibold text-gray-900">{stats?.orders?.pending || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle size={20} className="text-red-500" />
                <span className="text-sm text-gray-900">Cancelled</span>
              </div>
              <span className="font-semibold text-gray-900">{stats?.orders?.cancelled || 0}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent Orders & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-gray-200"
        >
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <div key={order.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">Order #{order.order_number}</p>
                      <p className="text-sm text-gray-500">{order.user?.full_name || 'Guest'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">${order.total_amount?.toLocaleString()}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        order.status === 'completed' ? 'bg-green-100 text-green-700' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                No recent orders
              </div>
            )}
          </div>
        </motion.div>

        {/* Top Products */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl border border-gray-200"
        >
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Top Products</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {analytics?.topProducts?.length > 0 ? (
              analytics.topProducts.slice(0, 5).map((product: any, index: number) => (
                <div key={product.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center font-bold text-gray-600">
                      #{index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.views} views</p>
                    </div>
                    <TrendingUp size={20} className="text-green-500" />
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                No product data yet
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-xl p-6 border border-gray-200"
      >
        <h3 className="text-lg font-semibold mb-4 text-gray-900">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-black transition-colors">
            <Package className="mx-auto mb-2 text-gray-700" size={24} />
            <p className="text-sm font-medium text-gray-900">Add Product</p>
          </button>
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-black transition-colors">
            <ShoppingCart className="mx-auto mb-2 text-gray-700" size={24} />
            <p className="text-sm font-medium text-gray-900">View Orders</p>
          </button>
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-black transition-colors">
            <Users className="mx-auto mb-2 text-gray-700" size={24} />
            <p className="text-sm font-medium text-gray-900">Manage Users</p>
          </button>
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-black transition-colors">
            <AlertCircle className="mx-auto mb-2 text-gray-700" size={24} />
            <p className="text-sm font-medium text-gray-900">View Alerts</p>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
