import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { CleanUIBrand } from '@/data/brands';

interface BrandCardProps {
  brand: CleanUIBrand;
  index: number;
}

export default function BrandCard({ brand, index }: BrandCardProps) {
  return (
    <motion.div
      id={brand.id}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay: index * 0.1 }}
      className="group brand-card h-full"
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <motion.img
          src={brand.image}
          alt={brand.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent opacity-80" />
        
        {/* Category Badge */}
        <div className="absolute top-4 left-4">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium industrial-text"
            style={{ backgroundColor: `${brand.color}20`, color: brand.color }}
          >
            <span>{brand.icon}</span>
            {brand.category}
          </span>
        </div>

        {/* Hover Arrow */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileHover={{ opacity: 1, scale: 1 }}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-accent flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          <ArrowUpRight className="w-5 h-5 text-accent-foreground" />
        </motion.div>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <p className="text-xs font-medium text-gold-muted mb-2 uppercase tracking-wider">
              {brand.subtitle}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl text-foreground mb-2">
              {brand.title}
            </h3>
            <p className="tagline text-base text-gold-light/80 mb-3">
              "{brand.tagline}"
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {brand.description}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Accent Border Animation */}
      <motion.div
        className="absolute bottom-0 left-0 h-1 bg-accent"
        initial={{ width: 0 }}
        whileHover={{ width: '100%' }}
        transition={{ duration: 0.4 }}
      />
    </motion.div>
  );
}
