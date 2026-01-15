import { useEffect, useState } from 'react';
import { Package, Warehouse, AlertTriangle, TrendingDown } from 'lucide-react';
import { inventoryService } from '@/services/inventoryService';

export default function AdminInventory() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWarehouse, setSelectedWarehouse] = useState('all');

  useEffect(() => {
    loadInventoryData();
  }, [selectedWarehouse]);

  const loadInventoryData = async () => {
    try {
      setLoading(true);
      const [warehousesData, lowStockData] = await Promise.all([
        inventoryService.getWarehouses(),
        inventoryService.getLowStockProducts(10),
      ]);
      
      setWarehouses(warehousesData || []);
      setLowStockProducts(lowStockData || []);
    } catch (error) {
      console.error('Failed to load inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalStock = () => {
    return warehouses.reduce((sum, w) => sum + (w.total_stock || 0), 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
        <p className="text-gray-700 mt-1">Monitor stock levels across warehouses</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Total Stock</p>
              <p className="text-2xl font-bold mt-1 text-gray-900">{getTotalStock().toLocaleString()}</p>
            </div>
            <Package className="text-blue-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Warehouses</p>
              <p className="text-2xl font-bold mt-1 text-gray-900">{warehouses.length}</p>
            </div>
            <Warehouse className="text-purple-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Low Stock Items</p>
              <p className="text-2xl font-bold mt-1 text-gray-900">{lowStockProducts.length}</p>
            </div>
            <AlertTriangle className="text-yellow-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Out of Stock</p>
              <p className="text-2xl font-bold mt-1 text-gray-900">
                {lowStockProducts.filter(p => p.quantity === 0).length}
              </p>
            </div>
            <TrendingDown className="text-red-500" size={32} />
          </div>
        </div>
      </div>

      {/* Warehouses */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Warehouses</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
          {loading ? (
            <div className="col-span-full flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
            </div>
          ) : warehouses.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500">
              No warehouses configured
            </div>
          ) : (
            warehouses.map((warehouse) => (
              <div
                key={warehouse.id}
                className="border-2 border-gray-200 rounded-lg p-4 hover:border-black transition-colors cursor-pointer"
                onClick={() => setSelectedWarehouse(warehouse.id)}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">{warehouse.name}</h3>
                  <Warehouse size={24} className="text-gray-400" />
                </div>
                <p className="text-sm text-gray-700 mb-3">
                  {warehouse.address?.city}, {warehouse.address?.state}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">Total Stock</span>
                  <span className="font-bold text-gray-900">{warehouse.total_stock?.toLocaleString() || 0}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Low Stock Alert */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-yellow-500" />
            <h2 className="text-lg font-bold text-gray-900">Low Stock Alerts</h2>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Product</th>
                <th className="text-left p-4 font-semibold text-gray-900">SKU</th>
                <th className="text-left p-4 font-semibold text-gray-900">Current Stock</th>
                <th className="text-left p-4 font-semibold text-gray-900">Reorder Level</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {lowStockProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No low stock items
                  </td>
                </tr>
              ) : (
                lowStockProducts.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-lg" />
                        <span className="font-medium text-gray-900">{item.product_name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-900">{item.sku || 'N/A'}</td>
                    <td className="p-4">
                      <span className={`font-semibold ${
                        item.quantity === 0 ? 'text-red-600' : 'text-yellow-600'
                      }`}>
                        {item.quantity}
                      </span>
                    </td>
                    <td className="p-4 text-gray-900">{item.reorder_level || 10}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        item.quantity === 0
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {item.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                      </span>
                    </td>
                    <td className="p-4">
                      <button className="px-4 py-2 bg-black text-white rounded-lg text-sm hover:bg-gray-800">
                        Reorder
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
