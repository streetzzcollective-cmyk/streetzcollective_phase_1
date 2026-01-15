import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, ShoppingBag } from 'lucide-react';
import { analyticsService } from '@/services/analyticsService';

export default function AdminAnalytics() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await analyticsService.getDashboardSummary();
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-700 mt-1">Track your store performance</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
        >
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Total Views</p>
              <p className="text-2xl font-bold mt-1 text-gray-900">{analytics?.total_views?.toLocaleString() || 0}</p>
              <p className="text-sm text-green-600 mt-2">↑ 12.5%</p>
            </div>
            <BarChart3 className="text-blue-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Conversion Rate</p>
              <p className="text-2xl font-bold mt-1 text-gray-900">
                {((analytics?.total_orders / analytics?.total_views * 100) || 0).toFixed(2)}%
              </p>
              <p className="text-sm text-green-600 mt-2">↑ 3.2%</p>
            </div>
            <TrendingUp className="text-green-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Avg. Order Value</p>
              <p className="text-2xl font-bold mt-1 text-gray-900">
                ${analytics?.avg_order_value?.toLocaleString() || 0}
              </p>
              <p className="text-sm text-red-600 mt-2">↓ 2.1%</p>
            </div>
            <ShoppingBag className="text-purple-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Active Customers</p>
              <p className="text-2xl font-bold mt-1 text-gray-900">{analytics?.active_customers || 0}</p>
              <p className="text-sm text-green-600 mt-2">↑ 8.3%</p>
            </div>
            <Users className="text-yellow-500" size={32} />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">Top Performing Products</h3>
          </div>
          <div className="p-6">
            {analytics?.top_products?.slice(0, 5).map((product: any, index: number) => (
              <div key={product.id} className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-400">#{index + 1}</span>
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-700">{product.views} views</p>
                  </div>
                </div>
                <span className="font-semibold text-gray-900">${product.revenue?.toLocaleString()}</span>
              </div>
            )) || <p className="text-center text-gray-500 py-8">No data available</p>}
          </div>
        </div>

        {/* Popular Searches */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">Popular Search Terms</h3>
          </div>
          <div className="p-6">
            {analytics?.popular_searches?.slice(0, 10).map((search: any, index: number) => (
              <div key={index} className="flex items-center justify-between mb-3">
                <span className="text-gray-900">{search.query}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-black rounded-full"
                      style={{ width: `${(search.count / analytics.popular_searches[0].count) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-900 w-12 text-right">{search.count}</span>
                </div>
              </div>
            )) || <p className="text-center text-gray-500 py-8">No data available</p>}
          </div>
        </div>
      </div>

      {/* Traffic Sources */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-900">Traffic Sources</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2 text-gray-900">45%</div>
              <p className="text-gray-700">Direct</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2 text-gray-900">30%</div>
              <p className="text-gray-700">Social Media</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2 text-gray-900">25%</div>
              <p className="text-gray-700">Search Engines</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
