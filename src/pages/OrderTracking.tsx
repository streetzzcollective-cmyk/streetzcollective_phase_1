import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, Truck, CheckCircle, MapPin, Clock } from 'lucide-react';
import { orderService } from '@/services/orderService';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function OrderTracking() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrder(orderId!);
      setOrder(data);
    } catch (error) {
      console.error('Failed to load order:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusSteps = () => {
    const steps = [
      { id: 1, label: 'Order Placed', status: 'pending', icon: Package },
      { id: 2, label: 'Processing', status: 'processing', icon: Clock },
      { id: 3, label: 'Shipped', status: 'shipped', icon: Truck },
      { id: 4, label: 'Delivered', status: 'delivered', icon: CheckCircle },
    ];

    const currentStatusIndex = steps.findIndex(s => s.status === order?.status);
    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentStatusIndex,
      active: index === currentStatusIndex,
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-20 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Order not found</h2>
          <button
            onClick={() => navigate('/')}
            className="bg-black text-white px-6 py-3 rounded-lg"
          >
            Go Home
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const statusSteps = getStatusSteps();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-black mb-6"
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tracking Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Header */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-2xl font-bold">Order #{order.order_number}</h1>
                  <p className="text-gray-500 mt-1">
                    Placed on {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                  order.status === 'delivered'
                    ? 'bg-green-100 text-green-700'
                    : order.status === 'shipped'
                    ? 'bg-blue-100 text-blue-700'
                    : order.status === 'processing'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
            </div>

            {/* Tracking Timeline */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h2 className="text-lg font-bold mb-6">Tracking Status</h2>
              
              <div className="space-y-8">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          step.completed
                            ? 'bg-green-500 text-white'
                            : step.active
                            ? 'bg-black text-white'
                            : 'bg-gray-200 text-gray-400'
                        }`}>
                          <Icon size={24} />
                        </div>
                        {index < statusSteps.length - 1 && (
                          <div className={`w-1 h-16 ${
                            step.completed ? 'bg-green-500' : 'bg-gray-200'
                          }`} />
                        )}
                      </div>
                      <div className="flex-1 pb-8">
                        <h3 className={`font-semibold mb-1 ${
                          step.completed || step.active ? 'text-black' : 'text-gray-400'
                        }`}>
                          {step.label}
                        </h3>
                        {step.completed && (
                          <p className="text-sm text-gray-500">
                            {new Date().toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="text-black" />
                <h2 className="text-lg font-bold">Shipping Address</h2>
              </div>
              <p className="text-gray-600">
                {order.shipping_address?.full_name}<br />
                {order.shipping_address?.address_line1}<br />
                {order.shipping_address?.address_line2 && <>{order.shipping_address.address_line2}<br /></>}
                {order.shipping_address?.city}, {order.shipping_address?.state} {order.shipping_address?.postal_code}<br />
                Phone: {order.shipping_address?.phone}
              </p>
            </div>
          </div>

          {/* Order Items */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 border border-gray-200 sticky top-4">
              <h3 className="text-lg font-bold mb-4">Order Items</h3>
              
              <div className="space-y-4 mb-4">
                {order.items?.map((item: any) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.product?.name}</p>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                      <p className="text-sm font-semibold">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{order.subtotal?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">₹{order.shipping_cost?.toLocaleString() || 0}</span>
                </div>
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Discount</span>
                    <span className="font-medium text-green-600">-₹{order.discount_amount?.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span>${order.total_amount?.toLocaleString()}</span>
                </div>
              </div>

              {order.status !== 'delivered' && order.status !== 'cancelled' && (
                <button className="w-full mt-6 border-2 border-black text-black py-3 rounded-lg font-medium hover:bg-black hover:text-white transition-colors">
                  Contact Support
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
