import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from './authStore';

interface WishlistItem {
  id: string;
  product_id: string;
  product_name: string;
  product_image: string;
  price: number;
}

interface WishlistState {
  items: WishlistItem[];
  loadWishlist: () => Promise<void>;
  addItem: (item: Omit<WishlistItem, 'id'>) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      loadWishlist: async () => {
        const { user } = useAuthStore.getState();
        
        if (!user) {
          // For guest users, items are already loaded from persistence
          console.log('Guest user - using persisted wishlist');
          return;
        }

        try {
          const { data, error } = await supabase
            .from('wishlists')
            .select('*')
            .eq('user_id', user.id);

          if (error) throw error;

          const items = (data || []).map((item: any) => ({
            id: item.id,
            product_id: item.product_id,
            product_name: item.product_name,
            product_image: item.product_image,
            price: item.price
          }));

          set({ items });
          console.log('Loaded wishlist from Supabase:', items.length, 'items');
        } catch (error) {
          console.error('Error loading wishlist:', error);
        }
      },

      addItem: async (item: Omit<WishlistItem, 'id'>) => {
        const { user } = useAuthStore.getState();
        const { items } = get();

        // Check if already in wishlist
        if (items.some(i => i.product_id === item.product_id)) {
          console.log('Item already in wishlist');
          return;
        }

        if (!user) {
          // Guest user - store in state only (persistence middleware will save to localStorage)
          const newItem = { ...item, id: `temp-${Date.now()}` };
          set({ items: [...items, newItem] });
          console.log('Added to wishlist (guest):', newItem);
          return;
        }

        try {
          const { data, error } = await supabase
            .from('wishlists')
            .insert([{
              user_id: user.id,
              product_id: item.product_id,
              product_name: item.product_name,
              product_image: item.product_image,
              price: item.price
            }])
            .select()
            .single();

          if (error) throw error;

          if (data) {
            const newItem = {
              id: data.id,
              product_id: data.product_id,
              product_name: data.product_name,
              product_image: data.product_image,
              price: data.price
            };
            set({ items: [...items, newItem] });
            console.log('Added to wishlist (authenticated):', newItem);
          }
        } catch (error) {
          console.error('Error adding to wishlist:', error);
          throw error;
        }
      },

      removeItem: async (productId: string) => {
        const { user } = useAuthStore.getState();
        const { items } = get();

        const item = items.find(i => i.product_id === productId);
        if (!item) {
          console.log('Item not found in wishlist:', productId);
          return;
        }

        if (!user || item.id.startsWith('temp-')) {
          // Guest user - remove from state only (persistence middleware will update localStorage)
          set({ items: items.filter(i => i.product_id !== productId) });
          console.log('Removed from wishlist (guest):', productId);
          return;
        }

        try {
          const { error } = await supabase
            .from('wishlists')
            .delete()
            .eq('id', item.id);

          if (error) throw error;

          set({ items: items.filter(i => i.product_id !== productId) });
          console.log('Removed from wishlist (authenticated):', productId);
        } catch (error) {
          console.error('Error removing from wishlist:', error);
          throw error;
        }
      },

      isInWishlist: (productId: string) => {
        return get().items.some(item => item.product_id === productId);
      },

      clearWishlist: () => {
        set({ items: [] });
      }
    }),
    {
      name: 'wishlist-storage',
      partialize: (state) => ({ items: state.items })
    }
  )
);
