import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { TheStreetzCollectiveBrand, brandIcons } from '@/data/brands';
import { useNavigate } from 'react-router-dom';
import LoadingScreen from './LoadingScreen';

interface BrandCardProps {
  brand: TheStreetzCollectiveBrand;
  index: number;
}

export default function BrandCard({ brand, index }: BrandCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const IconComponent = brandIcons[brand.iconName];

  const handleClick = () => {
    const routeMap: { [key: string]: string } = {
      'streetz-wear': '/streetz-wear',
      'dez-streetz': '/dez-streetz',
      'janai-lynn': '/janai-lynn',
      'strz-wear': '/strz-wear',
      'my-hood': '/my-hood',
      'hardware-division': '/hardware-division',
      'streetz-media': '/streetz-media',
      'future-expansions': '/future-expansions'
    };
    
    const route = routeMap[brand.id];
    if (route) {
      setIsLoading(true);
      setTimeout(() => {
        navigate(route);
      }, 1000);
    }
  };

  return (
    <motion.div
      id={brand.id}
      initial={{ opacity: 0, y: 50, rotateX: 15 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.08 }}
      className="group perspective-1000"
      style={{ perspective: '1000px' }}
    >
      <AnimatePresence>
        {isLoading && <LoadingScreen />}
      </AnimatePresence>
      <motion.div
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        onClick={handleClick}
        animate={{
          rotateY: isHovered ? 5 : 0,
          rotateX: isHovered ? -5 : 0,
          z: isHovered ? 50 : 0,
          scale: isHovered ? 1.02 : 1,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="brand-card h-full relative cursor-pointer"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* 3D Shadow Layer */}
        <motion.div
          className="absolute inset-0 rounded-lg bg-black/40 blur-xl"
          animate={{
            y: isHovered ? 20 : 10,
            scale: isHovered ? 0.95 : 0.9,
            opacity: isHovered ? 0.6 : 0.3,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          style={{ transform: 'translateZ(-50px)' }}
        />

        {/* Card Content */}
        <div className="relative h-full overflow-hidden rounded-lg bg-card border border-border/50">
          {/* Image Container */}
          <div className="relative aspect-[4/5] overflow-hidden">
            <motion.img
              src={brand.image}
              alt={brand.title}
              className="w-full h-full object-cover"
              animate={{
                scale: isHovered ? 1.1 : 1,
              }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
            
            {/* 3D Floating Badge */}
            <motion.div 
              className="absolute top-3 left-3"
              animate={{
                y: isHovered ? -5 : 0,
                z: isHovered ? 30 : 0,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold industrial-text uppercase tracking-wider backdrop-blur-sm"
                style={{ backgroundColor: `${brand.color}30`, color: brand.color, border: `1px solid ${brand.color}40` }}
              >
                <IconComponent className="w-3 h-3" />
                {brand.category}
              </span>
            </motion.div>

            {/* 3D Hover Arrow */}
            <motion.div
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-accent flex items-center justify-center"
              animate={{
                opacity: isHovered ? 1 : 0,
                scale: isHovered ? 1 : 0.5,
                rotateZ: isHovered ? 0 : -45,
                z: isHovered ? 40 : 0,
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <ArrowUpRight className="w-4 h-4 text-accent-foreground" />
            </motion.div>

            {/* Content with 3D lift */}
            <motion.div 
              className="absolute bottom-0 left-0 right-0 p-4"
              animate={{
                y: isHovered ? -8 : 0,
                z: isHovered ? 20 : 0,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <p className="text-[10px] font-medium text-gold-muted mb-1 uppercase tracking-wider">
                {brand.subtitle}
              </p>
              <h3 className="font-display text-xl text-foreground mb-1 leading-tight">
                {brand.title}
              </h3>
              <motion.p 
                className="tagline text-xs text-gold-light/80 mb-2 line-clamp-1"
                animate={{ opacity: isHovered ? 1 : 0.8 }}
              >
                "{brand.tagline}"
              </motion.p>
              <motion.p 
                className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2"
                animate={{ 
                  opacity: isHovered ? 1 : 0,
                  y: isHovered ? 0 : 10,
                }}
                transition={{ duration: 0.3 }}
              >
                {brand.description}
              </motion.p>
            </motion.div>
          </div>

          {/* 3D Accent Border */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-0.5"
            style={{ backgroundColor: brand.color }}
            animate={{
              scaleX: isHovered ? 1 : 0,
              opacity: isHovered ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
          />

          {/* Edge Highlight */}
          <motion.div
            className="absolute inset-0 rounded-lg pointer-events-none"
            animate={{
              boxShadow: isHovered 
                ? `inset 0 1px 0 0 ${brand.color}40, inset 0 0 20px ${brand.color}10`
                : 'inset 0 1px 0 0 transparent',
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
