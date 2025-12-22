import { motion } from 'framer-motion';
import { Instagram, Twitter, Youtube, Mail } from 'lucide-react';
import { theStreetzCollectiveBrands, brandIcons } from '@/data/brands';

export default function Footer() {
  const socialLinks = [
    { icon: Instagram, href: "#", label: "Instagram" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Youtube, href: "#", label: "YouTube" },
    { icon: Mail, href: "#", label: "Email" },
  ];

  return (
    <footer id="contact" className="py-16 lg:py-24 border-t border-border/30">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-display text-4xl sm:text-5xl text-foreground mb-4">
                STREETZ <span className="text-accent">COLLECTIVE™</span>
              </h2>
              <p className="tagline text-lg text-gold-muted mb-6">
                "Where Truth Hits Harder Than Headlines"
              </p>
              <p className="text-sm text-muted-foreground mb-8 max-w-sm">
                A fashion ecosystem born from the streets, 
                engineered for those who refuse to compromise.
              </p>
              
              {/* Social Links */}
              <div className="flex gap-4">
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-full glass flex items-center justify-center text-muted-foreground hover:text-accent hover:border-accent/50 transition-colors"
                    aria-label={social.label}
                  >
                    <social.icon className="w-5 h-5" />
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Divisions Directory */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <h3 className="industrial-text text-sm text-accent mb-6 tracking-wider">
                Divisions
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {theStreetzCollectiveBrands.map((brand) => {
                  const IconComponent = brandIcons[brand.iconName];
                  return (
                    <motion.a
                      key={brand.id}
                      href={`#${brand.id}`}
                      whileHover={{ x: 4 }}
                      className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <span className="underline decoration-1 underline-offset-2">{brand.title.split('™')[0]}</span>
                    </motion.a>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="industrial-text text-sm text-accent mb-6 tracking-wider">
                Connect
              </h3>
              <div className="space-y-4">
                <a
                  href="mailto:contact@streetzcollective.com"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  contact@streetzcollective.com
                </a>
                <p className="text-sm text-muted-foreground">
                  Press & Media Inquiries:<br />
                  media@streetzcollective.com
                </p>
                <p className="text-sm text-muted-foreground">
                  Wholesale & Partnerships:<br />
                  partners@streetzcollective.com
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="pt-8 border-t border-border/30 flex flex-col sm:flex-row justify-between items-center gap-4"
        >
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Streetz Collective™. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Terms of Service
            </a>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Shipping
            </a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
