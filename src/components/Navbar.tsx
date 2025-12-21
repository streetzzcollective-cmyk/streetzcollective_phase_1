import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, User, Heart, ShoppingBag, LogIn } from 'lucide-react';
import { cleanUIBrands, brandIcons } from '@/data/brands';
import { Button } from '@/components/ui/button';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/30"
    >
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <motion.a
            href="#"
            className="flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="font-display text-3xl tracking-wider text-foreground">
              CLEAN<span className="text-accent">-UI</span>
            </span>
          </motion.a>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {/* Brands Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('brands')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors industrial-text">
                Divisions
                <ChevronDown className="w-4 h-4" />
              </button>
              
              <AnimatePresence>
                {activeDropdown === 'brands' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 mt-2 w-72 glass rounded-lg p-2 bg-popover border border-border/50"
                  >
                    {cleanUIBrands.map((brand, index) => {
                      const IconComponent = brandIcons[brand.iconName];
                      return (
                        <motion.a
                          key={brand.id}
                          href={`#${brand.id}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-secondary/50 transition-colors group"
                        >
                          <IconComponent className="w-5 h-5" style={{ color: brand.color }} />
                          <div>
                            <p className="text-sm font-medium text-foreground group-hover:text-accent transition-colors">
                              {brand.title}
                            </p>
                            <p className="text-xs text-muted-foreground">{brand.subtitle}</p>
                          </div>
                        </motion.a>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a href="#ecosystem" className="px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors industrial-text">
              Ecosystem
            </a>
            <a href="#heritage" className="px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors industrial-text">
              Heritage
            </a>
            <a href="#contact" className="px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors industrial-text">
              Contact
            </a>
          </div>

          {/* User Actions */}
          <div className="hidden lg:flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-foreground/80 hover:text-foreground">
              <Heart className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-foreground/80 hover:text-foreground">
              <ShoppingBag className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="sm" className="text-foreground/80 hover:text-foreground gap-2">
              <LogIn className="w-4 h-4" />
              Login
            </Button>
            <Button variant="brand" size="sm">
              <User className="w-4 h-4 mr-2" />
              Sign Up
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-foreground"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden glass border-t border-border/30"
          >
            <div className="container mx-auto px-4 py-6 space-y-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Divisions</p>
              {cleanUIBrands.map((brand) => {
                const IconComponent = brandIcons[brand.iconName];
                return (
                  <a
                    key={brand.id}
                    href={`#${brand.id}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 py-2"
                  >
                    <IconComponent className="w-5 h-5" style={{ color: brand.color }} />
                    <span className="text-foreground">{brand.title}</span>
                  </a>
                );
              })}
              <div className="pt-4 border-t border-border/30 flex flex-col gap-3">
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" className="flex-1">
                    <Heart className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="flex-1">
                    <ShoppingBag className="w-5 h-5" />
                  </Button>
                </div>
                <Button variant="outline" className="w-full gap-2">
                  <LogIn className="w-4 h-4" />
                  Login
                </Button>
                <Button variant="brand" className="w-full gap-2">
                  <User className="w-4 h-4" />
                  Sign Up
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
