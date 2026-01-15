import { supabase } from '@/lib/supabase';

export interface ShippingCarrier {
  id: string;
  name: string;
  code: string;
  is_active: boolean;
}

export interface ShippingZone {
  id: string;
  name: string;
  countries: string[];
  states?: string[];
}

export interface ShippingRate {
  id: string;
  carrier_id: string;
  zone_id: string;
  service_name: string;
  base_rate: number;
  per_kg_rate: number;
  estimated_days?: number;
}

export interface Shipment {
  id: string;
  order_id: string;
  carrier_id: string;
  tracking_number?: string;
  status: 'pending' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed' | 'returned';
  shipped_at?: string;
  delivered_at?: string;
  estimated_delivery?: string;
}

class ShippingService {
  // Get all active carriers
  async getActiveCarriers() {
    const { data, error } = await supabase
      .from('shipping_carriers')
      .select('*')
      .eq('is_active', true);

    if (error) throw error;
    return data;
  }

  // Calculate shipping rates
  async calculateShipping(address: {
    country: string;
    state: string;
    postal_code: string;
  }, weight: number) {
    try {
      // Find matching zone
      const { data: zones } = await supabase
        .from('shipping_zones')
        .select('*')
        .eq('is_active', true);

      const matchingZone = zones?.find(zone => 
        zone.countries.includes(address.country) &&
        (!zone.states || zone.states.includes(address.state))
      );

      if (!matchingZone) {
        throw new Error('No shipping available to this location');
      }

      // Get shipping rates for this zone
      const { data: rates, error } = await supabase
        .from('shipping_rates')
        .select(`
          *,
          carrier:shipping_carriers(name, code)
        `)
        .eq('zone_id', matchingZone.id)
        .eq('is_active', true)
        .lte('min_weight', weight)
        .gte('max_weight', weight);

      if (error) throw error;

      // Calculate costs
      return rates?.map(rate => ({
        carrier: rate.carrier,
        service_name: rate.service_name,
        cost: rate.base_rate + (rate.per_kg_rate * weight),
        estimated_days: rate.estimated_days,
        rate_id: rate.id,
      })) || [];
    } catch (error) {
      console.error('Shipping calculation error:', error);
      throw error;
    }
  }

  // Create shipment
  async createShipment(shipmentData: {
    order_id: string;
    carrier_id: string;
    weight: number;
    dimensions?: Record<string, any>;
  }) {
    const { data, error } = await supabase
      .from('shipments')
      .insert([{
        ...shipmentData,
        status: 'pending',
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Update shipment status
  async updateShipmentStatus(shipmentId: string, status: Shipment['status'], trackingNumber?: string) {
    const updates: Partial<Shipment> = { status };

    if (status === 'in_transit' && !trackingNumber) {
      throw new Error('Tracking number required for in-transit status');
    }

    if (trackingNumber) {
      updates.tracking_number = trackingNumber;
      updates.shipped_at = new Date().toISOString();
    }

    if (status === 'delivered') {
      updates.delivered_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('shipments')
      .update(updates)
      .eq('id', shipmentId)
      .select()
      .single();

    if (error) throw error;

    // Add tracking event
    await this.addTrackingEvent(shipmentId, status, 'Status updated');

    return data;
  }

  // Get shipment by order ID
  async getShipmentByOrderId(orderId: string) {
    const { data, error } = await supabase
      .from('shipments')
      .select(`
        *,
        carrier:shipping_carriers(name, code),
        tracking:shipment_tracking(*)
      `)
      .eq('order_id', orderId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  // Add tracking event
  async addTrackingEvent(shipmentId: string, status: string, description: string, location?: string) {
    const { error } = await supabase
      .from('shipment_tracking')
      .insert([{
        shipment_id: shipmentId,
        status,
        description,
        location,
        occurred_at: new Date().toISOString(),
      }]);

    if (error) throw error;
  }

  // Get tracking history
  async getTrackingHistory(trackingNumber: string) {
    // First find the shipment
    const { data: shipment } = await supabase
      .from('shipments')
      .select('id')
      .eq('tracking_number', trackingNumber)
      .single();

    if (!shipment) {
      throw new Error('Tracking number not found');
    }

    // Get tracking events
    const { data, error } = await supabase
      .from('shipment_tracking')
      .select('*')
      .eq('shipment_id', shipment.id)
      .order('occurred_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Generate shipping label (mock - integrate with real carrier APIs)
  async generateShippingLabel(shipmentId: string) {
    // In production, integrate with carrier APIs (FedEx, UPS, etc.)
    // For now, return mock label
    return {
      label_url: `https://example.com/labels/${shipmentId}.pdf`,
      tracking_number: `TRACK${Date.now()}`,
    };
  }

  // Estimate delivery date
  estimateDeliveryDate(shippingDays: number): Date {
    const today = new Date();
    const deliveryDate = new Date(today);
    deliveryDate.setDate(today.getDate() + shippingDays);
    
    // Skip weekends
    while (deliveryDate.getDay() === 0 || deliveryDate.getDay() === 6) {
      deliveryDate.setDate(deliveryDate.getDate() + 1);
    }
    
    return deliveryDate;
  }

  // Admin: Get all shipments
  async getAllShipments(filters?: {
    status?: string;
    carrier_id?: string;
    date_from?: string;
    date_to?: string;
  }) {
    let query = supabase
      .from('shipments')
      .select(`
        *,
        carrier:shipping_carriers(name),
        order:orders(id, user_id, total_amount)
      `);

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.carrier_id) {
      query = query.eq('carrier_id', filters.carrier_id);
    }

    if (filters?.date_from) {
      query = query.gte('created_at', filters.date_from);
    }

    if (filters?.date_to) {
      query = query.lte('created_at', filters.date_to);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }
}

export const shippingService = new ShippingService();
