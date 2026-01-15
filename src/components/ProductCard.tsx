import { motion } from 'framer-motion';
import { Heart, Star } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { toast } from 'sonner';

interface ProductCardProps {
  id: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  rating?: number;
  reviewCount?: number;
  discount?: number;
  featured?: boolean;
  onClick: () => void;
}

export default function ProductCard({
  id,
  name,
  image,
  price,
  originalPrice,
  rating,
  reviewCount,
  discount,
  featured,
  onClick
}: ProductCardProps) {
  const { addItem, removeItem, isInWishlist } = useWishlistStore();
  const isLiked = isInWishlist(id);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (isLiked) {
        await removeItem(id);
        toast.success('Removed from wishlist');
      } else {
        await addItem({
          product_id: id,
          product_name: name,
          product_image: image,
          price
        });
        toast.success('Added to wishlist! ❤️');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-lg shadow-sm hover:shadow-xl transition-all cursor-pointer overflow-hidden group relative"
      onClick={onClick}
    >
      {/* Product Image */}
      <div className="relative w-full overflow-hidden bg-gray-100" style={{ paddingBottom: '133.33%' }}>
        <img
          src={image}
          alt={name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Badges */}
        {discount && (
          <div className="absolute top-2 left-2 bg-green-600 text-white px-2 py-1 rounded text-xs font-semibold">
            ↓{discount}%
          </div>
        )}
        
        {featured && (
          <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-semibold">
            AD
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          className={`absolute ${featured ? 'top-12' : 'top-2'} right-2 p-2 rounded-full shadow-md hover:scale-110 transition-all ${
            isLiked 
              ? 'bg-pink-500 text-white' 
              : 'bg-white text-gray-600'
          }`}
        >
          <Heart
            className={`w-4 h-4 ${isLiked ? 'fill-white' : ''}`}
          />
        </button>

        {/* Rating Badge */}
        {rating && (
          <div className="absolute bottom-2 left-2 bg-white px-2 py-1 rounded flex items-center gap-1 text-xs">
            <span className="font-semibold">{rating.toFixed(1)}</span>
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            {reviewCount && <span className="text-gray-500">| {reviewCount}</span>}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-3">
        <h3 className="font-medium text-sm text-gray-800 truncate uppercase tracking-wide">
          MY HOOD
        </h3>
        <p className="text-xs text-gray-600 truncate mt-1">
          {name}
        </p>

        {/* Price */}
        <div className="mt-2 flex items-center gap-2">
          <span className="text-lg font-bold text-black">${price}</span>
          {originalPrice && originalPrice > price && (
            <>
              <span className="text-sm text-gray-400 line-through">${originalPrice}</span>
              <span className="text-xs text-green-600 font-semibold">
                {Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF
              </span>
            </>
          )}
        </div>

        {/* Delivery Info */}
        <p className="text-xs text-gray-500 mt-2">
          <span className="font-semibold">EXPRESS</span> 2 day delivery
        </p>
      </div>
    </motion.div>
  );
}
