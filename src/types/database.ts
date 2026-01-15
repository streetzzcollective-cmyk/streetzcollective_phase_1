export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          phone: string | null
          role: 'customer' | 'admin' | 'seller'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          phone?: string | null
          role?: 'customer' | 'admin' | 'seller'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          phone?: string | null
          role?: 'customer' | 'admin' | 'seller'
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          name: string
          description: string
          brand: string
          category: string
          base_price: number
          status: 'active' | 'inactive' | 'out_of_stock'
          featured: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          brand: string
          category: string
          base_price: number
          status?: 'active' | 'inactive' | 'out_of_stock'
          featured?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          brand?: string
          category?: string
          base_price?: number
          status?: 'active' | 'inactive' | 'out_of_stock'
          featured?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          image_url: string
          is_primary: boolean
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          image_url: string
          is_primary?: boolean
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          image_url?: string
          is_primary?: boolean
          sort_order?: number
          created_at?: string
        }
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          size: string
          color: string
          sku: string
          price_override: number | null
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          size: string
          color: string
          sku: string
          price_override?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          size?: string
          color?: string
          sku?: string
          price_override?: number | null
          created_at?: string
        }
      }
      inventory: {
        Row: {
          id: string
          product_variant_id: string
          quantity_available: number
          quantity_reserved: number
          updated_at: string
        }
        Insert: {
          id?: string
          product_variant_id: string
          quantity_available: number
          quantity_reserved?: number
          updated_at?: string
        }
        Update: {
          id?: string
          product_variant_id?: string
          quantity_available?: number
          quantity_reserved?: number
          updated_at?: string
        }
      }
      carts: {
        Row: {
          id: string
          user_id: string | null
          session_id: string | null
          status: 'active' | 'checked_out' | 'abandoned'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          session_id?: string | null
          status?: 'active' | 'checked_out' | 'abandoned'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          session_id?: string | null
          status?: 'active' | 'checked_out' | 'abandoned'
          created_at?: string
          updated_at?: string
        }
      }
      cart_items: {
        Row: {
          id: string
          cart_id: string
          product_variant_id: string
          quantity: number
          price_at_add: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          cart_id: string
          product_variant_id: string
          quantity: number
          price_at_add: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          cart_id?: string
          product_variant_id?: string
          quantity?: number
          price_at_add?: number
          created_at?: string
          updated_at?: string
        }
      }
      addresses: {
        Row: {
          id: string
          user_id: string
          full_name: string
          phone: string
          address_line1: string
          address_line2: string | null
          city: string
          state: string
          postal_code: string
          country: string
          is_default: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          full_name: string
          phone: string
          address_line1: string
          address_line2?: string | null
          city: string
          state: string
          postal_code: string
          country: string
          is_default?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          full_name?: string
          phone?: string
          address_line1?: string
          address_line2?: string | null
          city?: string
          state?: string
          postal_code?: string
          country?: string
          is_default?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          address_id: string
          subtotal: number
          discount: number
          tax: number
          shipping: number
          total_amount: number
          status: 'created' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'returned'
          payment_status: 'pending' | 'success' | 'failed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          address_id: string
          subtotal: number
          discount?: number
          tax: number
          shipping: number
          total_amount: number
          status?: 'created' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'returned'
          payment_status?: 'pending' | 'success' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          address_id?: string
          subtotal?: number
          discount?: number
          tax?: number
          shipping?: number
          total_amount?: number
          status?: 'created' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'returned'
          payment_status?: 'pending' | 'success' | 'failed'
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_variant_id: string
          product_name: string
          size: string
          color: string
          price: number
          quantity: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_variant_id: string
          product_name: string
          size: string
          color: string
          price: number
          quantity: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_variant_id?: string
          product_name?: string
          size?: string
          color?: string
          price?: number
          quantity?: number
          created_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          order_id: string
          gateway: 'razorpay' | 'stripe' | 'cod'
          transaction_id: string | null
          amount: number
          status: 'pending' | 'success' | 'failed'
          payment_method: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          gateway: 'razorpay' | 'stripe' | 'cod'
          transaction_id?: string | null
          amount: number
          status?: 'pending' | 'success' | 'failed'
          payment_method?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          gateway?: 'razorpay' | 'stripe' | 'cod'
          transaction_id?: string | null
          amount?: number
          status?: 'pending' | 'success' | 'failed'
          payment_method?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      coupons: {
        Row: {
          id: string
          code: string
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          min_purchase: number | null
          max_discount: number | null
          max_uses: number | null
          used_count: number
          expiry_date: string | null
          status: 'active' | 'inactive'
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          min_purchase?: number | null
          max_discount?: number | null
          max_uses?: number | null
          used_count?: number
          expiry_date?: string | null
          status?: 'active' | 'inactive'
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          discount_type?: 'percentage' | 'fixed'
          discount_value?: number
          min_purchase?: number | null
          max_discount?: number | null
          max_uses?: number | null
          used_count?: number
          expiry_date?: string | null
          status?: 'active' | 'inactive'
          created_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          user_id: string
          product_id: string
          order_id: string
          rating: number
          comment: string | null
          verified_purchase: boolean
          status: 'pending' | 'approved' | 'rejected'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          order_id: string
          rating: number
          comment?: string | null
          verified_purchase?: boolean
          status?: 'pending' | 'approved' | 'rejected'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          order_id?: string
          rating?: number
          comment?: string | null
          verified_purchase?: boolean
          status?: 'pending' | 'approved' | 'rejected'
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
