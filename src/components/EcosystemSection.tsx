import { motion } from 'framer-motion';
import { theStreetzCollectiveBrands, brandIcons } from '@/data/brands';
import ScrollingShapes from '@/components/3d/ScrollingShapes';

export default function EcosystemSection() {
  return (
    <section id="ecosystem" className="py-24 lg:py-32 relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-radial from-secondary/50 to-background" />
      
      {/* 3D Floating Shapes */}
      <ScrollingShapes />

      <div className="container mx-auto px-4 sm:px-6 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 lg:mb-24"
        >
          <p className="industrial-text text-sm text-accent mb-4 tracking-[0.3em]">
            Brand Architecture
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-foreground mb-6">
            The Streetz Collective™ Ecosystem
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            A unified vision across seven divisions, each contributing to the 
            collective power of street culture.
          </p>
        </motion.div>

        {/* Ecosystem Visualization */}
        <div className="relative max-w-5xl mx-auto">
          {/* Center Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          >
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-background border-2 border-accent flex items-center justify-center animate-glow">
              <span className="font-display text-lg sm:text-xl text-foreground text-center leading-tight">
                STREETZ<br /><span className="text-accent">COLLECTIVE™</span>
              </span>
            </div>
          </motion.div>

          {/* Orbital Rings */}
          <div className="relative aspect-square">
            {/* Outer Ring */}
            <motion.div
              initial={{ opacity: 0, rotate: -180 }}
              whileInView={{ opacity: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border border-border/30"
            />

            {/* Middle Ring */}
            <motion.div
              initial={{ opacity: 0, rotate: 180 }}
              whileInView={{ opacity: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute inset-[15%] rounded-full border border-border/50"
            />

            {/* Inner Ring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="absolute inset-[30%] rounded-full border border-accent/30"
            />

            {/* Brand Nodes */}
            {theStreetzCollectiveBrands.map((brand, index) => {
              const angle = (index * 360) / theStreetzCollectiveBrands.length - 90;
              const radius = 45;
              const x = 50 + radius * Math.cos((angle * Math.PI) / 180);
              const y = 50 + radius * Math.sin((angle * Math.PI) / 180);
              const IconComponent = brandIcons[brand.iconName];

              return (
                <motion.div
                  key={brand.id}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                  className="absolute"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <motion.a
                    href={`#${brand.id}`}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.95 }}
                    className="group relative block"
                  >
                    <div
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-300 group-hover:shadow-lg"
                      style={{
                        backgroundColor: `${brand.color}20`,
                        borderColor: brand.color,
                        borderWidth: 2,
                      }}
                    >
                      <IconComponent className="w-6 h-6 sm:w-8 sm:h-8" style={{ color: brand.color }} />
                    </div>
                    
                    {/* Tooltip */}
                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-8 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      <span className="text-xs font-medium text-foreground bg-popover px-2 py-1 rounded border border-border">
                        {brand.title.split('™')[0]}
                      </span>
                    </div>

                    {/* Connection Line */}
                    <motion.div
                      className="absolute left-1/2 top-1/2 w-px h-12 sm:h-16 origin-top"
                      style={{
                        backgroundColor: brand.color,
                        opacity: 0.3,
                        transform: `rotate(${angle + 90}deg)`,
                      }}
                    />
                  </motion.a>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-24 max-w-4xl mx-auto"
        >
          {[
            { value: "7", label: "Divisions" },
            { value: "1", label: "Unified Vision" },
            { value: "∞", label: "Possibilities" },
            { value: "24/7", label: "Culture" },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 + index * 0.1 }}
              className="text-center"
            >
              <p className="font-display text-4xl sm:text-5xl text-accent mb-2">
                {stat.value}
              </p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
