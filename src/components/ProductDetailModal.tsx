import { useState, useEffect } from 'react';
import { X, Heart, Share2, Star, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { toast } from 'sonner';

interface ProductVariant {
  id: string;
  size: string;
  color: string;
  price: number;
  quantity_available: number;
}

interface ProductDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    description: string;
    base_price: number;
    images: Array<{ url: string; is_primary: boolean }>;
    variants: ProductVariant[];
    averageRating?: number;
    reviewCount?: number;
  };
}

export default function ProductDetailModal({ isOpen, onClose, product }: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.addItem);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();
  const inWishlist = isInWishlist(product.id);

  const primaryImage = product.images.find(img => img.is_primary) || product.images[0];
  const discount = Math.round(Math.random() * 50) + 10; // Mock discount
  const originalPrice = Math.round(product.base_price / (1 - discount / 100));

  // Ensure variants exist, create mock ones if needed
  const variants = product.variants && product.variants.length > 0 
    ? product.variants.map(v => ({
        ...v,
        quantity_available: v.quantity_available ?? 10 // Ensure quantity is always set
      }))
    : [
        { id: `${product.id}-s`, size: 'S', color: 'Black', price: product.base_price, quantity_available: 10 },
        { id: `${product.id}-m`, size: 'M', color: 'Black', price: product.base_price, quantity_available: 10 },
        { id: `${product.id}-l`, size: 'L', color: 'Black', price: product.base_price, quantity_available: 10 },
        { id: `${product.id}-xl`, size: 'XL', color: 'Black', price: product.base_price, quantity_available: 10 },
        { id: `${product.id}-xxl`, size: 'XXL', color: 'Black', price: product.base_price, quantity_available: 10 },
      ];

  // Get unique sizes and colors
  const sizes = [...new Set(variants.map(v => v.size))];
  const colors = selectedVariant 
    ? [selectedVariant.color]
    : [...new Set(variants.map(v => v.color))];

  console.log('Variants:', variants);
  console.log('Sizes:', sizes);

  // Reset selected variant when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedVariant(null);
    }
  }, [isOpen]);

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      toast.error('Please select a size');
      return;
    }

    setIsAddingToCart(true);
    try {
      await addItem({
        product_variant_id: selectedVariant.id,
        product_name: product.name,
        product_image: primaryImage?.url || '',
        size: selectedVariant.size,
        color: selectedVariant.color,
        price: selectedVariant.price,
        quantity
      });
      toast.success('Added to cart!');
      onClose();
    } catch (error) {
      toast.error('Failed to add to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleSizeSelect = (size: string) => {
    const variant = variants.find(v => v.size === size);
    if (variant) {
      setSelectedVariant(variant);
      setQuantity(1);
      toast.success(`Size ${size} selected`);
      console.log('Size selected:', size, 'Variant:', variant);
    }
  };

  const handleToggleWishlist = async () => {
    try {
      if (inWishlist) {
        await removeFromWishlist(product.id);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist({
          product_id: product.id,
          product_name: product.name,
          product_image: primaryImage?.url || '',
          price: product.base_price
        });
        toast.success('Added to wishlist! ❤️');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-[60] bg-white rounded-t-3xl max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center justify-between z-10">
              <h2 className="text-sm font-medium text-gray-700 max-w-[70%] truncate">
                MY HOOD {product.name}
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="pb-24">
              {/* Product Image */}
              <div className="relative w-full bg-gray-50" style={{ paddingBottom: '100%' }}>
                <img
                  src={primaryImage?.url}
                  alt={product.name}
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                />
                
                {/* Action Buttons */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <button 
                    onClick={handleToggleWishlist}
                    className={`p-3 rounded-full shadow-lg hover:scale-110 transition-transform ${
                      inWishlist ? 'bg-pink-500' : 'bg-white'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${inWishlist ? 'fill-white text-white' : 'text-gray-900'}`} />
                  </button>
                  <button className="p-3 bg-white rounded-full shadow-lg hover:scale-110 transition-transform">
                    <Share2 className="w-5 h-5 text-gray-900" />
                  </button>
                </div>

                {/* Discount Badge */}
                <div className="absolute top-4 left-4 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  ↓{discount}% ₹{originalPrice}
                </div>

                {/* Rating */}
                {product.averageRating && (
                  <div className="absolute bottom-4 left-4 bg-white px-3 py-1.5 rounded-full flex items-center gap-1.5">
                    <span className="font-semibold text-sm">{product.averageRating.toFixed(1)}</span>
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    {product.reviewCount && (
                      <span className="text-xs text-gray-500">| {product.reviewCount}</span>
                    )}
                  </div>
                )}
              </div>

              {/* Size Selection */}
              <div className="p-4 border-b">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-base text-gray-900">Select Size</h3>
                  {!selectedVariant && (
                    <span className="text-xs text-red-500 font-medium">Please select a size</span>
                  )}
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {sizes.map((size) => {
                    const variant = variants.find(v => v.size === size);
                    const isSelected = selectedVariant?.size === size;
                    const isAvailable = variant && variant.quantity_available > 0;

                    console.log(`Size ${size}:`, { variant, isAvailable, quantity: variant?.quantity_available });

                    return (
                      <button
                        key={size}
                        onClick={() => {
                          console.log(`Clicked size ${size}`);
                          handleSizeSelect(size);
                        }}
                        type="button"
                        className={`
                          py-3 rounded-lg border-2 font-medium transition-all relative touch-manipulation cursor-pointer
                          ${isSelected 
                            ? 'border-blue-600 bg-blue-600 text-white shadow-lg scale-105' 
                            : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50 text-gray-900 active:scale-95'
                          }
                        `}
                      >
                        {size}
                        {isSelected && (
                          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {selectedVariant && (
                  <p className="mt-2 text-sm text-green-600 font-medium">
                    ✓ Size {selectedVariant.size} selected
                  </p>
                )}
              </div>

              {/* Product Info */}
              <div className="p-4 border-b">
                <h1 className="text-sm font-medium text-gray-700 uppercase tracking-wide">
                  MY HOOD
                </h1>
                <h2 className="text-base font-semibold text-gray-900 mt-1">{product.name}</h2>

                {/* Price */}
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-green-600 font-semibold text-sm">↓{discount}%</span>
                  <span className="text-gray-400 line-through text-sm">${originalPrice}</span>
                  <span className="text-2xl font-bold text-black">${product.base_price}</span>
                </div>

                {/* Offers */}
                <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm font-semibold text-blue-900 mb-2">
                    WOW! Apply offers for maximum savings
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="text-xs font-medium bg-yellow-200 px-2 py-1 rounded">
                          Best value for you
                        </div>
                        <span className="text-sm">$10 off - Paytm</span>
                      </div>
                      <button className="text-sm text-blue-600 font-medium">Apply</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Details */}
              <div className="p-4 border-b">
                <h3 className="font-semibold text-base text-gray-900 mb-3">Delivery details</h3>
                <div className="space-y-2">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">EXPRESS</span> Delivery in 2 days
                  </p>
                  <p className="text-xs text-gray-500">
                    Fulfilled by HSAtlastradeFashion<br />
                    4.2 ★ • 3 years with Flipkart
                  </p>
                </div>
              </div>

              {/* Features */}
              <div className="p-4 border-b">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-base text-gray-900">Product highlights</h3>
                </div>
                <div className="grid grid-cols-2 gap-y-3 text-sm">
                  <div>
                    <p className="text-gray-500">Color</p>
                    <p className="font-medium text-gray-900">{colors[0] || 'Multiple'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Fabric</p>
                    <p className="font-medium text-gray-900">Cotton Blend</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Pattern</p>
                    <p className="font-medium text-gray-900">Solid</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Sleeve</p>
                    <p className="font-medium text-gray-900">Full Sleeve</p>
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="p-4 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-2 bg-blue-50 rounded-full flex items-center justify-center">
                    <Check className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-xs font-medium text-gray-900">7-Day Return</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-2 bg-blue-50 rounded-full flex items-center justify-center">
                    <Check className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-xs font-medium text-gray-900">Cash on Delivery</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-2 bg-blue-50 rounded-full flex items-center justify-center">
                    <Check className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-xs font-medium text-gray-900">Flipkart Assured</p>
                </div>
              </div>
            </div>

            {/* Fixed Bottom Actions */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex gap-3 z-20">
              <button
                onClick={handleAddToCart}
                disabled={!selectedVariant || isAddingToCart}
                type="button"
                className={`
                  flex-1 py-3 rounded-lg font-semibold transition-all
                  ${selectedVariant
                    ? 'bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 active:scale-95'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }
                `}
              >
                {isAddingToCart ? 'Adding...' : selectedVariant ? `Add to cart (${selectedVariant.size})` : 'Select size first'}
              </button>
              <button
                onClick={handleAddToCart}
                disabled={!selectedVariant || isAddingToCart}
                type="button"
                className={`
                  flex-1 py-3 rounded-lg font-semibold transition-all
                  ${selectedVariant
                    ? 'bg-yellow-500 text-black hover:bg-yellow-600 active:scale-95'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }
                `}
              >
                {selectedVariant ? `Buy at $${selectedVariant.price}` : 'Select size first'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
