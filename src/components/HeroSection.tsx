import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { theStreetzCollectiveBrands, brandIcons } from '@/data/brands';
import Scene3D from '@/components/3d/Scene3D';
import heroBg from '@/assets/hero-bg.jpg';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import LoadingScreen from './LoadingScreen';

export default function HeroSection() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const getRoute = (brandId: string) => {
    const routeMap: { [key: string]: string } = {
      'streetz-wear': '/streetz-wear',
      'dez-streetz': '/dez-streetz',
      'janai-lynn': '/janai-lynn',
      'strz-wear': '/strz-wear',
      'hardware-division': '/hardware-division',
      'streetz-media': '/streetz-media',
      'future-expansions': '/future-expansions'
    };
    return routeMap[brandId] || '#';
  };

  const handleNavigation = (brandId: string) => {
    const route = getRoute(brandId);
    if (route !== '#') {
      setIsLoading(true);
      setTimeout(() => {
        navigate(route);
      }, 1000);
    }
  };
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      <AnimatePresence>
        {isLoading && <LoadingScreen />}
      </AnimatePresence>
      {/* Hero Background Image */}
      <div className="absolute top-20 left-0 right-0 bottom-0 z-0">
        <img
          src={heroBg}
          alt="Hero Background"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
      </div>

      {/* 3D Scene */}
      <Scene3D />

      {/* Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, staggerChildren: 0.1, delayChildren: 0.3 }}
        className="relative z-10 container mx-auto px-4 sm:px-6 text-center"
      >
        {/* Pre-title */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="industrial-text text-sm sm:text-base text-muted-foreground mb-6 tracking-[0.3em]"
        >
          A Fashion Ecosystem
        </motion.p>

        {/* Main Title with Letter Animation */}
        <h1 className="font-display text-6xl sm:text-8xl md:text-9xl lg:text-[12rem] leading-none mb-6">
          {"STREETZ COLLECTIVE™".split('').map((letter, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.6 }}
              className={letter === ' ' || letter === '™' ? 'text-accent' : 'text-foreground'}
            >
              {letter}
            </motion.span>
          ))}
        </h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="tagline text-xl sm:text-2xl md:text-3xl text-gold-muted max-w-3xl mx-auto mb-12"
        >
          "Where Truth Hits Harder Than Headlines"
        </motion.p>

        {/* Floating Brand Badges */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="flex flex-wrap justify-center gap-3 mb-16"
        >
          {theStreetzCollectiveBrands.map((brand, index) => {
            const IconComponent = brandIcons[brand.iconName];
            return (
              <motion.button
                key={brand.id}
                onClick={() => handleNavigation(brand.id)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.1, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className="group relative px-4 py-2 glass rounded-full border border-border/50 hover:border-accent/50 transition-all duration-300 hover-glow"
              >
                <span className="flex items-center gap-2 text-sm font-medium text-foreground/80 group-hover:text-foreground">
                  <span className="hidden sm:inline">{brand.title.split('™')[0]}</span>
                </span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Scroll Indicator */}
        <motion.a
          href="#brands"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="inline-flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <span className="text-xs uppercase tracking-widest">Explore</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <ArrowDown className="w-5 h-5" />
          </motion.div>
        </motion.a>
      </motion.div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10" />
    </section>
  );
}
