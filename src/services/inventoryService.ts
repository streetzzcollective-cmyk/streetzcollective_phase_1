import { supabase } from '@/lib/supabase';

export interface Warehouse {
  id: string;
  name: string;
  address: string;
  is_active: boolean;
}

export interface InventoryItem {
  product_id: string;
  variant_id?: string;
  warehouse_id: string;
  quantity: number;
  reserved_quantity: number;
  available_quantity: number;
}

export interface InventoryTransaction {
  id: string;
  product_id: string;
  variant_id?: string;
  warehouse_id: string;
  type: 'in' | 'out' | 'adjustment' | 'transfer' | 'reserved' | 'released';
  quantity: number;
  reference_type?: string;
  reference_id?: string;
  notes?: string;
}

class InventoryService {
  // Get inventory for a product
  async getProductInventory(productId: string, variantId?: string) {
    let query = supabase
      .from('warehouse_inventory')
      .select(`
        *,
        warehouse:warehouses(name, address),
        product:products(name, sku)
      `)
      .eq('product_id', productId);

    if (variantId) {
      query = query.eq('variant_id', variantId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data;
  }

  // Check stock availability
  async checkAvailability(productId: string, variantId: string | null, requestedQuantity: number) {
    let query = supabase
      .from('warehouse_inventory')
      .select('quantity, reserved_quantity')
      .eq('product_id', productId);

    if (variantId) {
      query = query.eq('variant_id', variantId);
    }

    const { data, error } = await query;

    if (error) throw error;

    const totalAvailable = data?.reduce((sum, inv) => 
      sum + (inv.quantity - inv.reserved_quantity), 0
    ) || 0;

    return {
      available: totalAvailable >= requestedQuantity,
      available_quantity: totalAvailable,
      requested_quantity: requestedQuantity,
    };
  }

  // Reserve inventory for order
  async reserveInventory(items: Array<{
    product_id: string;
    variant_id?: string;
    quantity: number;
  }>, orderId: string) {
    const transactions = [];

    for (const item of items) {
      // Find warehouse with available stock
      let query = supabase
        .from('warehouse_inventory')
        .select('*')
        .eq('product_id', item.product_id)
        .gt('quantity', 'reserved_quantity');

      if (item.variant_id) {
        query = query.eq('variant_id', item.variant_id);
      }

      const { data: inventory } = await query.order('quantity', { ascending: false });

      if (!inventory || inventory.length === 0) {
        throw new Error(`Insufficient inventory for product ${item.product_id}`);
      }

      let remainingQty = item.quantity;
      
      for (const inv of inventory) {
        const availableInWarehouse = inv.quantity - inv.reserved_quantity;
        const qtyToReserve = Math.min(remainingQty, availableInWarehouse);

        if (qtyToReserve > 0) {
          // Update reserved quantity
          await supabase
            .from('warehouse_inventory')
            .update({ 
              reserved_quantity: inv.reserved_quantity + qtyToReserve 
            })
            .eq('id', inv.id);

          // Record transaction
          transactions.push({
            product_id: item.product_id,
            variant_id: item.variant_id,
            warehouse_id: inv.warehouse_id,
            type: 'reserved',
            quantity: qtyToReserve,
            reference_type: 'order',
            reference_id: orderId,
          });

          remainingQty -= qtyToReserve;
          
          if (remainingQty <= 0) break;
        }
      }

      if (remainingQty > 0) {
        throw new Error(`Insufficient inventory for product ${item.product_id}`);
      }
    }

    // Insert all transactions
    if (transactions.length > 0) {
      const { error } = await supabase
        .from('inventory_transactions')
        .insert(transactions);

      if (error) throw error;
    }

    return { success: true, transactions };
  }

  // Release reserved inventory (e.g., when order is cancelled)
  async releaseInventory(orderId: string) {
    // Get all reserved transactions for this order
    const { data: reservations } = await supabase
      .from('inventory_transactions')
      .select('*')
      .eq('reference_type', 'order')
      .eq('reference_id', orderId)
      .eq('type', 'reserved');

    if (!reservations) return;

    for (const reservation of reservations) {
      // Find the inventory record
      let query = supabase
        .from('warehouse_inventory')
        .select('*')
        .eq('product_id', reservation.product_id)
        .eq('warehouse_id', reservation.warehouse_id);

      if (reservation.variant_id) {
        query = query.eq('variant_id', reservation.variant_id);
      }

      const { data: inventory } = await query.single();

      if (inventory) {
        // Decrease reserved quantity
        await supabase
          .from('warehouse_inventory')
          .update({ 
            reserved_quantity: Math.max(0, inventory.reserved_quantity - reservation.quantity)
          })
          .eq('id', inventory.id);

        // Record release transaction
        await supabase
          .from('inventory_transactions')
          .insert([{
            product_id: reservation.product_id,
            variant_id: reservation.variant_id,
            warehouse_id: reservation.warehouse_id,
            type: 'released',
            quantity: reservation.quantity,
            reference_type: 'order',
            reference_id: orderId,
          }]);
      }
    }
  }

  // Fulfill order (deduct from actual inventory)
  async fulfillOrder(orderId: string) {
    // Get all reserved transactions for this order
    const { data: reservations } = await supabase
      .from('inventory_transactions')
      .select('*')
      .eq('reference_type', 'order')
      .eq('reference_id', orderId)
      .eq('type', 'reserved');

    if (!reservations) return;

    for (const reservation of reservations) {
      // Find the inventory record
      let query = supabase
        .from('warehouse_inventory')
        .select('*')
        .eq('product_id', reservation.product_id)
        .eq('warehouse_id', reservation.warehouse_id);

      if (reservation.variant_id) {
        query = query.eq('variant_id', reservation.variant_id);
      }

      const { data: inventory } = await query.single();

      if (inventory) {
        // Decrease both reserved and actual quantity
        await supabase
          .from('warehouse_inventory')
          .update({ 
            quantity: inventory.quantity - reservation.quantity,
            reserved_quantity: Math.max(0, inventory.reserved_quantity - reservation.quantity),
          })
          .eq('id', inventory.id);

        // Record fulfillment transaction
        await supabase
          .from('inventory_transactions')
          .insert([{
            product_id: reservation.product_id,
            variant_id: reservation.variant_id,
            warehouse_id: reservation.warehouse_id,
            type: 'out',
            quantity: reservation.quantity,
            reference_type: 'order',
            reference_id: orderId,
            notes: 'Order fulfillment',
          }]);
      }
    }
  }

  // Add stock
  async addStock(warehouseId: string, productId: string, variantId: string | null, quantity: number, notes?: string) {
    // Find or create inventory record
    let query = supabase
      .from('warehouse_inventory')
      .select('*')
      .eq('warehouse_id', warehouseId)
      .eq('product_id', productId);

    if (variantId) {
      query = query.eq('variant_id', variantId);
    } else {
      query = query.is('variant_id', null);
    }

    const { data: existing } = await query.single();

    if (existing) {
      // Update existing
      await supabase
        .from('warehouse_inventory')
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id);
    } else {
      // Create new
      await supabase
        .from('warehouse_inventory')
        .insert([{
          warehouse_id: warehouseId,
          product_id: productId,
          variant_id: variantId,
          quantity,
          reserved_quantity: 0,
        }]);
    }

    // Record transaction
    await supabase
      .from('inventory_transactions')
      .insert([{
        product_id: productId,
        variant_id: variantId,
        warehouse_id: warehouseId,
        type: 'in',
        quantity,
        notes: notes || 'Stock added',
      }]);
  }

  // Adjust stock
  async adjustStock(warehouseId: string, productId: string, variantId: string | null, newQuantity: number, notes?: string) {
    let query = supabase
      .from('warehouse_inventory')
      .select('*')
      .eq('warehouse_id', warehouseId)
      .eq('product_id', productId);

    if (variantId) {
      query = query.eq('variant_id', variantId);
    }

    const { data: inventory } = await query.single();

    if (!inventory) {
      throw new Error('Inventory record not found');
    }

    const difference = newQuantity - inventory.quantity;

    await supabase
      .from('warehouse_inventory')
      .update({ quantity: newQuantity })
      .eq('id', inventory.id);

    // Record transaction
    await supabase
      .from('inventory_transactions')
      .insert([{
        product_id: productId,
        variant_id: variantId,
        warehouse_id: warehouseId,
        type: 'adjustment',
        quantity: Math.abs(difference),
        notes: notes || `Stock adjustment: ${difference > 0 ? '+' : ''}${difference}`,
      }]);
  }

  // Get low stock products
  async getLowStockProducts(threshold = 10) {
    const { data, error } = await supabase
      .from('warehouse_inventory')
      .select(`
        *,
        product:products(id, name, sku),
        variant:product_variants(id, size, color)
      `)
      .lte('quantity', threshold);

    if (error) throw error;
    return data;
  }

  // Get inventory transactions
  async getTransactions(filters?: {
    product_id?: string;
    warehouse_id?: string;
    type?: string;
    date_from?: string;
    date_to?: string;
  }) {
    let query = supabase
      .from('inventory_transactions')
      .select(`
        *,
        product:products(name, sku),
        warehouse:warehouses(name)
      `);

    if (filters?.product_id) {
      query = query.eq('product_id', filters.product_id);
    }

    if (filters?.warehouse_id) {
      query = query.eq('warehouse_id', filters.warehouse_id);
    }

    if (filters?.type) {
      query = query.eq('type', filters.type);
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

  // Get warehouses
  async getWarehouses() {
    const { data, error } = await supabase
      .from('warehouses')
      .select('*')
      .eq('is_active', true);

    if (error) throw error;
    return data;
  }
}

export const inventoryService = new InventoryService();
