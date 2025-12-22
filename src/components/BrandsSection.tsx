import { motion } from 'framer-motion';
import { theStreetzCollectiveBrands } from '@/data/brands';
import BrandCard from '@/components/BrandCard';
import ScrollingShapes from '@/components/3d/ScrollingShapes';

export default function BrandsSection() {
  return (
    <section id="brands" className="py-16 lg:py-24 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23DAA520' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* 3D Floating Shapes */}
      <ScrollingShapes />

      <div className="container mx-auto px-4 sm:px-6 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10 lg:mb-14"
        >
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="industrial-text text-sm text-accent mb-3 tracking-[0.3em]"
          >
            The Ecosystem
          </motion.p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-foreground mb-4">
            Seven Divisions
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-base">
            Each brand carries the Streetz Collective™ DNA while serving distinct communities.
          </p>
        </motion.div>

        {/* Brand Cards Grid - Tighter spacing */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
          {theStreetzCollectiveBrands.slice(0, 4).map((brand, index) => (
            <BrandCard key={brand.id} brand={brand} index={index} />
          ))}
        </div>

        {/* Second Row - 3 Cards Centered with tighter spacing */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-5 mt-3 sm:mt-4 lg:mt-5 max-w-4xl mx-auto">
          {theStreetzCollectiveBrands.slice(4).map((brand, index) => (
            <BrandCard key={brand.id} brand={brand} index={index + 4} />
          ))}
        </div>
      </div>
    </section>
  );
}
