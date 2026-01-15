import { supabase } from '@/lib/supabase';
import { Database } from '@/types/database';

type Product = Database['public']['Tables']['products']['Row'];
type ProductInsert = Database['public']['Tables']['products']['Insert'];

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  sku: string;
  price: number;
  quantity_available: number;
}

export interface ProductImage {
  id: string;
  url: string;
  is_primary: boolean;
}

export interface ProductDetail extends Product {
  images: ProductImage[];
  variants: ProductVariant[];
  averageRating?: number;
  reviewCount?: number;
}

class ProductService {
  // Get all products with filters
  async getProducts(filters?: {
    brand?: string;
    category?: string;
    status?: string;
    featured?: boolean;
    minPrice?: number;
    maxPrice?: number;
  }) {
    let query = supabase
      .from('products')
      .select(`
        *,
        product_images (
          id,
          image_url,
          is_primary
        ),
        product_variants (
          id,
          size,
          color,
          sku,
          price_override,
          inventory (
            quantity_available
          )
        )
      `);

    if (filters?.brand) {
      query = query.eq('brand', filters.brand);
    }

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.featured !== undefined) {
      query = query.eq('featured', filters.featured);
    }

    if (filters?.minPrice) {
      query = query.gte('base_price', filters.minPrice);
    }

    if (filters?.maxPrice) {
      query = query.lte('base_price', filters.maxPrice);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Transform data to include computed fields
    return data?.map((product: any) => ({
      ...product,
      images: product.product_images.map((img: any) => ({
        id: img.id,
        url: img.image_url,
        is_primary: img.is_primary
      })),
      variants: product.product_variants.map((variant: any) => ({
        id: variant.id,
        size: variant.size,
        color: variant.color,
        sku: variant.sku,
        price: variant.price_override || product.base_price,
        quantity_available: variant.inventory?.[0]?.quantity_available || 0
      }))
    })) as ProductDetail[];
  }

  // Get single product by ID
  async getProductById(id: string): Promise<ProductDetail | null> {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        product_images (
          id,
          image_url,
          is_primary,
          sort_order
        ),
        product_variants (
          id,
          size,
          color,
          sku,
          price_override,
          inventory (
            quantity_available
          )
        ),
        reviews (
          rating
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return null;

    const product: any = data;

    // Calculate average rating
    const ratings = product.reviews?.map((r: any) => r.rating) || [];
    const averageRating = ratings.length > 0 
      ? ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length 
      : 0;

    return {
      ...product,
      images: product.product_images
        .sort((a: any, b: any) => a.sort_order - b.sort_order)
        .map((img: any) => ({
          id: img.id,
          url: img.image_url,
          is_primary: img.is_primary
        })),
      variants: product.product_variants.map((variant: any) => ({
        id: variant.id,
        size: variant.size,
        color: variant.color,
        sku: variant.sku,
        price: variant.price_override || product.base_price,
        quantity_available: variant.inventory?.[0]?.quantity_available || 0
      })),
      averageRating,
      reviewCount: ratings.length
    };
  }

  // Get featured products
  async getFeaturedProducts() {
    return this.getProducts({ featured: true, status: 'active' });
  }

  // Get products by brand
  async getProductsByBrand(brand: string) {
    return this.getProducts({ brand, status: 'active' });
  }

  // Search products
  async searchProducts(query: string) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        product_images (
          id,
          image_url,
          is_primary
        )
      `)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .eq('status', 'active');

    if (error) throw error;

    return data?.map((product: any) => ({
      ...product,
      images: product.product_images.map((img: any) => ({
        id: img.id,
        url: img.image_url,
        is_primary: img.is_primary
      }))
    }));
  }

  // Create product (admin only)
  async createProduct(product: ProductInsert) {
    const { data, error } = await supabase
      .from('products')
      .insert([product])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Update product (admin only)
  async updateProduct(id: string, updates: Partial<Product>) {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Get product reviews
  async getProductReviews(productId: string) {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        users (
          name
        )
      `)
      .eq('product_id', productId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Add review (requires purchase verification)
  async addReview(review: {
    product_id: string;
    order_id: string;
    rating: number;
    comment?: string;
  }) {
    const { data, error } = await supabase
      .from('reviews')
      .insert([{
        ...review,
        user_id: (await supabase.auth.getUser()).data.user?.id!,
        verified_purchase: true,
        status: 'pending'
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Check stock availability
  async checkStock(variantId: string, quantity: number): Promise<boolean> {
    const { data, error } = await supabase
      .from('inventory')
      .select('quantity_available, quantity_reserved')
      .eq('product_variant_id', variantId)
      .single();

    if (error) throw error;
    
    const available = (data?.quantity_available || 0) - (data?.quantity_reserved || 0);
    return available >= quantity;
  }
}

export const productService = new ProductService();
