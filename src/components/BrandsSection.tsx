import { motion } from 'framer-motion';
import { cleanUIBrands } from '@/data/brands';
import BrandCard from '@/components/BrandCard';

export default function BrandsSection() {
  return (
    <section id="brands" className="py-24 lg:py-32 relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23DAA520' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 lg:mb-24"
        >
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="industrial-text text-sm text-accent mb-4 tracking-[0.3em]"
          >
            The Ecosystem
          </motion.p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-foreground mb-6">
            Seven Divisions
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Each brand carries the CLEAN-UI DNA while serving distinct communities, 
            united by authenticity and industrial craftsmanship.
          </p>
        </motion.div>

        {/* Brand Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
          {cleanUIBrands.slice(0, 4).map((brand, index) => (
            <BrandCard key={brand.id} brand={brand} index={index} />
          ))}
        </div>

        {/* Second Row - 3 Cards Centered */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mt-6 lg:mt-8 max-w-5xl mx-auto">
          {cleanUIBrands.slice(4).map((brand, index) => (
            <BrandCard key={brand.id} brand={brand} index={index + 4} />
          ))}
        </div>
      </div>
    </section>
  );
}
