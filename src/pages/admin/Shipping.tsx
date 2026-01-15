import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Truck } from 'lucide-react';
import { shippingService } from '@/services/shippingService';

export default function AdminShipping() {
  const [carriers, setCarriers] = useState<any[]>([]);
  const [shipments, setShipments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShippingData();
  }, []);

  const loadShippingData = async () => {
    try {
      setLoading(true);
      const [carriersData, shipmentsData] = await Promise.all([
        shippingService.getActiveCarriers(),
        shippingService.getAllShipments(1, 10),
      ]);
      
      setCarriers(carriersData || []);
      setShipments(shipmentsData.shipments || []);
    } catch (error) {
      console.error('Failed to load shipping data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shipping Management</h1>
          <p className="text-gray-700 mt-1">Manage carriers and shipments</p>
        </div>
        <button className="bg-black text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-gray-800">
          <Plus size={20} />
          Add Carrier
        </button>
      </div>

      {/* Carriers */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Shipping Carriers</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6">
          {loading ? (
            <div className="col-span-full flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
            </div>
          ) : carriers.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500">
              No carriers configured
            </div>
          ) : (
            carriers.map((carrier) => (
              <div
                key={carrier.id}
                className="border-2 border-gray-200 rounded-lg p-4 hover:border-black transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{carrier.name}</h3>
                    <p className="text-sm text-gray-700">{carrier.code}</p>
                  </div>
                  <Truck size={24} className="text-gray-400" />
                </div>
                <div className="flex gap-2 mt-4">
                  <button className="flex-1 p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Edit size={16} className="mx-auto" />
                  </button>
                  <button className="flex-1 p-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50">
                    <Trash2 size={16} className="mx-auto" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Shipments */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Recent Shipments</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Tracking Number</th>
                <th className="text-left p-4 font-semibold text-gray-900">Order</th>
                <th className="text-left p-4 font-semibold text-gray-900">Carrier</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Shipped Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {shipments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">
                    No shipments yet
                  </td>
                </tr>
              ) : (
                shipments.map((shipment) => (
                  <tr key={shipment.id} className="hover:bg-gray-50">
                    <td className="p-4 font-mono text-sm text-gray-900">{shipment.tracking_number}</td>
                    <td className="p-4 text-gray-900">#{shipment.order?.order_number}</td>
                    <td className="p-4 text-gray-900">{shipment.carrier?.name}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        shipment.status === 'delivered'
                          ? 'bg-green-100 text-green-700'
                          : shipment.status === 'in_transit'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {shipment.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-gray-900">
                      {new Date(shipment.shipped_at).toLocaleDateString()}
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
