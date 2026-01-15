import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '@/lib/supabase';

export interface CartItem {
  id: string;
  product_variant_id: string;
  product_name: string;
  product_image: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
}

interface CartState {
  cartId: string | null;
  items: CartItem[];
  loading: boolean;
  addItem: (item: Omit<CartItem, 'id'>) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  loadCart: (userId?: string) => Promise<void>;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cartId: null,
      items: [],
      loading: false,

      loadCart: async (userId?: string) => {
        set({ loading: true });
        try {
          let cartId = get().cartId;

          // Get or create cart
          if (!cartId) {
            const sessionId = localStorage.getItem('session_id') || crypto.randomUUID();
            localStorage.setItem('session_id', sessionId);

            const { data: existingCart } = await supabase
              .from('carts')
              .select('id')
              .eq(userId ? 'user_id' : 'session_id', userId || sessionId)
              .eq('status', 'active')
              .single();

            if (existingCart) {
              cartId = existingCart.id;
            } else {
              const { data: newCart, error } = await supabase
                .from('carts')
                .insert([{
                  user_id: userId || null,
                  session_id: userId ? null : sessionId,
                  status: 'active'
                }])
                .select()
                .single();

              if (error) throw error;
              cartId = newCart.id;
            }

            set({ cartId });
          }

          // Load cart items
          const { data: cartItems, error } = await supabase
            .from('cart_items')
            .select(`
              id,
              product_variant_id,
              quantity,
              price_at_add,
              product_variants (
                size,
                color,
                products (
                  name,
                  product_images (
                    image_url,
                    is_primary
                  )
                )
              )
            `)
            .eq('cart_id', cartId);

          if (error) throw error;

          const items: CartItem[] = cartItems?.map((item: any) => ({
            id: item.id,
            product_variant_id: item.product_variant_id,
            product_name: item.product_variants.products.name,
            product_image: item.product_variants.products.product_images.find((img: any) => img.is_primary)?.image_url || item.product_variants.products.product_images[0]?.image_url || '',
            size: item.product_variants.size,
            color: item.product_variants.color,
            price: item.price_at_add,
            quantity: item.quantity,
          })) || [];

          set({ items, loading: false });
        } catch (error) {
          console.error('Error loading cart:', error);
          set({ loading: false });
        }
      },

      addItem: async (item: Omit<CartItem, 'id'>) => {
        const { items } = get();

        try {
          // Check if item already exists
          const existingItem = items.find(i => i.product_variant_id === item.product_variant_id);

          if (existingItem) {
            // Update quantity instead
            const updatedItems = items.map(i =>
              i.product_variant_id === item.product_variant_id
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            );
            set({ items: updatedItems });
          } else {
            // Add new item with generated ID
            const newItem: CartItem = {
              ...item,
              id: crypto.randomUUID()
            };
            set({ items: [...items, newItem] });
          }

          // Try to sync with database if available
          try {
            const { cartId } = get();
            if (!cartId) await get().loadCart();
            
            if (existingItem) {
              await supabase
                .from('cart_items')
                .update({ 
                  quantity: existingItem.quantity + item.quantity 
                })
                .eq('id', existingItem.id);
            } else {
              await supabase
                .from('cart_items')
                .insert([{
                  cart_id: get().cartId!,
                  product_variant_id: item.product_variant_id,
                  quantity: item.quantity,
                  price_at_add: item.price
                }]);
            }
          } catch (dbError) {
            // Database sync failed, but local cart still works
            console.log('Cart saved locally (database unavailable)');
          }
        } catch (error) {
          console.error('Error adding item:', error);
          throw error;
        }
      },

      updateQuantity: async (itemId: string, quantity: number) => {
        try {
          if (quantity <= 0) {
            await get().removeItem(itemId);
            return;
          }

          // Update locally first
          set({
            items: get().items.map(item =>
              item.id === itemId ? { ...item, quantity } : item
            )
          });

          // Try to sync with database
          try {
            await supabase
              .from('cart_items')
              .update({ quantity })
              .eq('id', itemId);
          } catch (dbError) {
            console.log('Quantity updated locally (database unavailable)');
          }
        } catch (error) {
          console.error('Error updating quantity:', error);
          throw error;
        }
      },

      removeItem: async (itemId: string) => {
        try {
          // Remove locally first
          set({
            items: get().items.filter(item => item.id !== itemId)
          });

          // Try to sync with database
          try {
            await supabase
              .from('cart_items')
              .delete()
              .eq('id', itemId);
          } catch (dbError) {
            console.log('Item removed locally (database unavailable)');
          }
        } catch (error) {
          console.error('Error removing item:', error);
          throw error;
        }
      },

      clearCart: async () => {
        try {
          // Clear locally first
          set({ items: [] });

          // Try to sync with database
          const { cartId } = get();
          if (cartId) {
            try {
              await supabase
                .from('cart_items')
                .delete()
                .eq('cart_id', cartId);
            } catch (dbError) {
              console.log('Cart cleared locally (database unavailable)');
            }
          }
        } catch (error) {
          console.error('Error clearing cart:', error);
          throw error;
        }
      },

      getTotal: () => {
        return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ 
        cartId: state.cartId,
        items: state.items 
      }),
    }
  )
);
