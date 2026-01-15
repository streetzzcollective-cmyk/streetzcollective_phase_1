import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart, Search, SlidersHorizontal, User, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { productService, ProductDetail } from '@/services/productService';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { useWishlistStore } from '@/store/wishlistStore';
import ProductCard from '@/components/ProductCard';
import ProductDetailModal from '@/components/ProductDetailModal';
import CartDrawer from '@/components/CartDrawer';
import WishlistDrawer from '@/components/WishlistDrawer';
import AuthModal from '@/components/AuthModal';
import { toast } from 'sonner';

// Import all suit-2 images (Dez Streetz collection)
import img1 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.35.13 PM.jpeg';
import img2 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.35.14 PM (1).jpeg';
import img3 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.35.14 PM.jpeg';
import img4 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.35.17 PM.jpeg';
import img5 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.35.18 PM.jpeg';
import img6 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.35.19 PM.jpeg';
import img7 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.05 PM.jpeg';
import img8 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.06 PM.jpeg';
import img9 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.09 PM.jpeg';
import img10 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.10 PM.jpeg';
import img11 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.11 PM.jpeg';
import img12 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.13 PM (1).jpeg';
import img13 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.13 PM.jpeg';
import img14 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.14 PM.jpeg';
import img15 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.15 PM.jpeg';
import img16 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.16 PM (1).jpeg';
import img17 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.16 PM.jpeg';
import img18 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.17 PM.jpeg';
import img19 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.18 PM (1).jpeg';
import img20 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.18 PM.jpeg';
import img21 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.19 PM.jpeg';
import img22 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.23 PM.jpeg';
import img23 from '../assets/suit-2/dez streetz/WhatsApp Image 2026-01-13 at 10.36.25 PM.jpeg';

// Fallback image mapping
const fallbackImages = [img1, img2, img3, img4, img5, img6, img7, img8, img9, img10, img11, img12, img13, img14, img15, img16, img17, img18, img19, img20, img21, img22, img23];

function DezStreetz() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<ProductDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<ProductDetail | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const itemCount = useCartStore((state) => state.getItemCount());
  const wishlistItems = useWishlistStore((state) => state.items);
  const loadWishlist = useWishlistStore((state) => state.loadWishlist);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    loadProducts();
    loadWishlist();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      let data = await productService.getProductsByBrand('DEZ STREETZ');
      
      // If no products from database, create mock products
      if (!data || data.length === 0) {
        data = fallbackImages.map((img, index) => ({
          id: `dez-streetz-product-${index + 1}`,
          name: `DEZ STREETZ Collection ${index + 1}`,
          description: 'Urban streetwear designed for those who walk with purpose. Premium quality, authentic style.',
          brand: 'DEZ STREETZ',
          category: 'Streetwear',
          base_price: 3499 + (index * 200),
          status: 'active' as const,
          featured: index === 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          images: [],
          variants: [],
          averageRating: 4.3 + (Math.random() * 0.7),
          reviewCount: Math.floor(Math.random() * 200) + 50
        }));
      }
      
      // Map fallback images and create mock variants if needed
      const productsWithImages = data.map((product, index) => {
        const images = product.images && product.images.length > 0 
          ? product.images 
          : [{ id: `fallback-dez-${index}`, url: fallbackImages[index % fallbackImages.length], is_primary: true }];
        
        // Create mock variants if no variants exist
        const variants = product.variants && product.variants.length > 0
          ? product.variants
          : [
              { id: `${product.id}-xs`, size: 'XS', color: 'Black', price: product.base_price, quantity_available: 10 },
              { id: `${product.id}-s`, size: 'S', color: 'Black', price: product.base_price, quantity_available: 10 },
              { id: `${product.id}-m`, size: 'M', color: 'Black', price: product.base_price, quantity_available: 10 },
              { id: `${product.id}-l`, size: 'L', color: 'Black', price: product.base_price, quantity_available: 10 },
              { id: `${product.id}-xl`, size: 'XL', color: 'Black', price: product.base_price, quantity_available: 10 },
              { id: `${product.id}-xxl`, size: 'XXL', color: 'Black', price: product.base_price, quantity_available: 10 },
            ];

        return {
          ...product,
          images,
          variants
        };
      });

      setProducts(productsWithImages);
    } catch (error) {
      console.error('Error loading products:', error);
      
      // On error, create mock products so the page still works
      const mockProducts = fallbackImages.map((img, index) => ({
        id: `dez-streetz-product-${index + 1}`,
        name: `DEZ STREETZ Collection ${index + 1}`,
        description: 'Urban streetwear designed for those who walk with purpose. Premium quality, authentic style.',
        brand: 'DEZ STREETZ',
        category: 'Streetwear',
        base_price: 3499 + (index * 200),
        status: 'active' as const,
        featured: index === 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        images: [{ id: `fallback-dez-${index}`, url: img, is_primary: true }],
        variants: [
          { id: `mock-dez-${index + 1}-xs`, size: 'XS', color: 'Black', price: 3499 + (index * 200), quantity_available: 10 },
          { id: `mock-dez-${index + 1}-s`, size: 'S', color: 'Black', price: 3499 + (index * 200), quantity_available: 10 },
          { id: `mock-dez-${index + 1}-m`, size: 'M', color: 'Black', price: 3499 + (index * 200), quantity_available: 10 },
          { id: `mock-dez-${index + 1}-l`, size: 'L', color: 'Black', price: 3499 + (index * 200), quantity_available: 10 },
          { id: `mock-dez-${index + 1}-xl`, size: 'XL', color: 'Black', price: 3499 + (index * 200), quantity_available: 10 },
          { id: `mock-dez-${index + 1}-xxl`, size: 'XXL', color: 'Black', price: 3499 + (index * 200), quantity_available: 10 },
        ],
        averageRating: 4.3 + (Math.random() * 0.7),
        reviewCount: Math.floor(Math.random() * 200) + 50
      }));
      
      setProducts(mockProducts);
      toast.info('Showing demo products. Connect database to see real products.');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <h1 className="text-xl font-semibold uppercase tracking-wider text-gray-900">
              DEZ STREETZ™
            </h1>

            <div className="flex items-center gap-2">
              {user ? (
                <button
                  onClick={() => navigate('/profile')}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <User className="h-5 w-5 text-gray-900" />
                </button>
              ) : (
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-600 rounded-full hover:bg-blue-50 transition-colors"
                >
                  Login
                </button>
              )}

              <button
                onClick={() => setIsWishlistOpen(true)}
                className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <Heart className="h-5 w-5 text-gray-900" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold">
                    {wishlistItems.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ShoppingCart className="h-5 w-5 text-gray-900" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold">
                    {itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search for products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 px-4 pb-3 overflow-x-auto">
          <button className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 rounded-full text-sm font-medium whitespace-nowrap">
            Sort
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-black text-white rounded-full text-sm font-medium whitespace-nowrap">
            <span className="bg-white text-black w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">
              3
            </span>
            Filter
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-full text-sm font-medium whitespace-nowrap">
            🔥 Trending
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-full text-sm font-medium whitespace-nowrap">
            ⭐ Top Rated
          </button>
        </div>
      </header>

      {/* Products Grid */}
      <div className="p-4 max-w-7xl mx-auto">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="w-full bg-gray-200 rounded-lg animate-pulse" style={{ paddingBottom: '133.33%' }} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">No products found</p>
            <p className="text-sm text-gray-400 mt-2">
              {searchQuery 
                ? 'Try a different search term' 
                : 'Products will appear here once added to the database'}
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product, index) => {
              const primaryImage = product.images.find(img => img.is_primary) || product.images[0];
              const discount = Math.round(Math.random() * 40) + 15;
              const originalPrice = Math.round(product.base_price / (1 - discount / 100));

              return (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  image={primaryImage?.url || fallbackImages[index % fallbackImages.length]}
                  price={product.base_price}
                  originalPrice={originalPrice}
                  rating={product.averageRating || 4.3 + Math.random() * 0.5}
                  reviewCount={product.reviewCount || Math.floor(Math.random() * 150) + 50}
                  discount={discount}
                  featured={product.featured}
                  onClick={() => setSelectedProduct(product)}
                />
              );
            })}
          </motion.div>
        )}
      </div>

      {/* Info Banner */}
      {!loading && filteredProducts.length > 0 && (
        <div className="p-4 text-center text-sm text-gray-500">
          <p>Showing {filteredProducts.length} products</p>
          <p className="mt-2">🚚 Free shipping on orders above $5000</p>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t p-6 text-center mt-8">
        <h2 className="text-xl font-semibold text-black mb-2 uppercase tracking-wider">
          WALK THE STREETZ WITH PURPOSE
        </h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          Urban streetwear designed for those who own their path. Authentic. Bold. Unapologetic.
        </p>
      </footer>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
          product={selectedProduct}
        />
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Wishlist Drawer */}
      <WishlistDrawer isOpen={isWishlistOpen} onClose={() => setIsWishlistOpen(false)} />

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default DezStreetz;