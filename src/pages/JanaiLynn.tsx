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

// Import all suit-3 images (Janai Lynn collection)
import img1 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.26 PM.jpeg';
import img2 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.27 PM (1).jpeg';
import img3 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.27 PM.jpeg';
import img4 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.28 PM (1).jpeg';
import img5 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.28 PM.jpeg';
import img6 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.29 PM (1).jpeg';
import img7 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.29 PM.jpeg';
import img8 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.30 PM (1).jpeg';
import img9 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.30 PM.jpeg';
import img10 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.31 PM (1).jpeg';
import img11 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.31 PM.jpeg';
import img12 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.32 PM (1).jpeg';
import img13 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.32 PM.jpeg';
import img14 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.33 PM (1).jpeg';
import img15 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.33.33 PM.jpeg';
import img16 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.27 PM.jpeg';
import img17 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.30 PM.jpeg';
import img18 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.31 PM.jpeg';
import img19 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.32 PM.jpeg';
import img20 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.33 PM (1).jpeg';
import img21 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.33 PM.jpeg';
import img22 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.34 PM.jpeg';
import img23 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.35 PM.jpeg';
import img24 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.36 PM.jpeg';
import img25 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.47 PM.jpeg';
import img26 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.48 PM (1).jpeg';
import img27 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.48 PM.jpeg';
import img28 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.49 PM.jpeg';
import img29 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.50 PM.jpeg';
import img30 from '../assets/suit-3/Janai Lynn/WhatsApp Image 2026-01-13 at 10.35.51 PM.jpeg';

// Fallback image mapping
const fallbackImages = [img1, img2, img3, img4, img5, img6, img7, img8, img9, img10, img11, img12, img13, img14, img15, img16, img17, img18, img19, img20, img21, img22, img23, img24, img25, img26, img27, img28, img29, img30];

function JanaiLynn() {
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
      let data = await productService.getProductsByBrand('JANAI LYNN');
      
      // If no products from database, create mock products
      if (!data || data.length === 0) {
        data = fallbackImages.map((img, index) => ({
          id: `janai-lynn-product-${index + 1}`,
          name: `JANAI LYNN Collection ${index + 1}`,
          description: 'Elegance meets edge. Sophisticated streetwear for the modern woman who commands attention.',
          brand: 'JANAI LYNN',
          category: 'Premium Streetwear',
          base_price: 3999 + (index * 250),
          status: 'active' as const,
          featured: index === 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          images: [],
          variants: [],
          averageRating: 4.5 + (Math.random() * 0.5),
          reviewCount: Math.floor(Math.random() * 180) + 70
        }));
      }
      
      // Map fallback images and create mock variants if needed
      const productsWithImages = data.map((product, index) => {
        const images = product.images && product.images.length > 0 
          ? product.images 
          : [{ id: `fallback-janai-${index}`, url: fallbackImages[index % fallbackImages.length], is_primary: true }];
        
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
        id: `janai-lynn-product-${index + 1}`,
        name: `JANAI LYNN Collection ${index + 1}`,
        description: 'Elegance meets edge. Sophisticated streetwear for the modern woman who commands attention.',
        brand: 'JANAI LYNN',
        category: 'Premium Streetwear',
        base_price: 3999 + (index * 250),
        status: 'active' as const,
        featured: index === 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        images: [{ id: `fallback-janai-${index}`, url: img, is_primary: true }],
        variants: [
          { id: `mock-janai-${index + 1}-xs`, size: 'XS', color: 'Black', price: 3999 + (index * 250), quantity_available: 10 },
          { id: `mock-janai-${index + 1}-s`, size: 'S', color: 'Black', price: 3999 + (index * 250), quantity_available: 10 },
          { id: `mock-janai-${index + 1}-m`, size: 'M', color: 'Black', price: 3999 + (index * 250), quantity_available: 10 },
          { id: `mock-janai-${index + 1}-l`, size: 'L', color: 'Black', price: 3999 + (index * 250), quantity_available: 10 },
          { id: `mock-janai-${index + 1}-xl`, size: 'XL', color: 'Black', price: 3999 + (index * 250), quantity_available: 10 },
          { id: `mock-janai-${index + 1}-xxl`, size: 'XXL', color: 'Black', price: 3999 + (index * 250), quantity_available: 10 },
        ],
        averageRating: 4.5 + (Math.random() * 0.5),
        reviewCount: Math.floor(Math.random() * 180) + 70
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
              JANAI LYNN™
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
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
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
            ✨ Exclusive
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-full text-sm font-medium whitespace-nowrap">
            💎 Luxury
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
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {filteredProducts.map((product, index) => {
              const primaryImage = product.images.find(img => img.is_primary) || product.images[0];
              const discount = Math.round(Math.random() * 35) + 20;
              const originalPrice = Math.round(product.base_price / (1 - discount / 100));

              return (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  image={primaryImage?.url || fallbackImages[index % fallbackImages.length]}
                  price={product.base_price}
                  originalPrice={originalPrice}
                  rating={product.averageRating || 4.5 + Math.random() * 0.4}
                  reviewCount={product.reviewCount || Math.floor(Math.random() * 180) + 70}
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
          ELEGANCE REDEFINED
        </h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          Where sophistication meets street culture. For the woman who defines her own style.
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

export default JanaiLynn;