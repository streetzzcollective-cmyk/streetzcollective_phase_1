import { motion } from 'framer-motion';
import { Gem, Zap, Link2, Globe } from 'lucide-react';
import ScrollingShapes from '@/components/3d/ScrollingShapes';

const timelineEvents = [
  {
    year: "Origin",
    title: "The Vision",
    description: "Streetz Collective™ was born from the streets with a mission to create authentic, industrial-grade fashion for the culture.",
  },
  {
    year: "Growth",
    title: "Division Expansion",
    description: "Seven distinct divisions emerged, each serving unique communities while sharing the Streetz Collective™ DNA.",
  },
  {
    year: "Now",
    title: "Global Movement",
    description: "From the block to the world, Streetz Collective™ stands as a testament to authentic streetwear culture.",
  },
  {
    year: "Future",
    title: "Infinite Expansion",
    description: "Performance, Atelier, and Heirloom collections on the horizon. The ecosystem continues to grow.",
  },
];

const values = [
  { icon: Gem, title: "Authenticity", description: "Real stories, real culture, real impact" },
  { icon: Zap, title: "Innovation", description: "Pushing boundaries in design and function" },
  { icon: Link2, title: "Unity", description: "Seven divisions, one family" },
  { icon: Globe, title: "Global Reach", description: "Built from the block, worn by the world" },
];

export default function HeritageSection() {
  return (
    <section id="heritage" className="py-24 lg:py-32 relative overflow-hidden">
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
            Our Story
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-foreground mb-6">
            The Streetz Collective™ Heritage
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            A journey from the streets to global recognition, 
            built on authenticity and industrial craftsmanship.
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="relative max-w-4xl mx-auto mb-24">
          {/* Timeline Line */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-border" />

          {timelineEvents.map((event, index) => (
            <motion.div
              key={event.year}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              className={`relative flex items-center mb-12 ${
                index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
              }`}
            >
              {/* Content */}
              <div className={`ml-12 md:ml-0 md:w-1/2 ${
                index % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12 md:text-left'
              }`}>
                <motion.div 
                  className="glass p-6 rounded-lg border border-border/50 hover:border-accent/30 transition-colors"
                  whileHover={{ scale: 1.02, rotateY: 3 }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <span className="industrial-text text-sm text-accent tracking-wider">
                    {event.year}
                  </span>
                  <h3 className="font-display text-2xl text-foreground mt-2 mb-3">
                    {event.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {event.description}
                  </p>
                </motion.div>
              </div>

              {/* Node */}
              <motion.div 
                className="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full bg-accent border-4 border-background"
                whileInView={{ scale: [0, 1.2, 1] }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 + 0.3 }}
              />
            </motion.div>
          ))}
        </div>

        {/* Values Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-16"
        >
          <h3 className="font-display text-3xl text-foreground text-center mb-12">
            Core Values
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => {
              const IconComponent = value.icon;
              return (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 20, rotateX: 20 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -8, rotateY: 5, scale: 1.02 }}
                  className="group text-center p-8 glass rounded-lg border border-border/50 hover:border-accent/50 transition-all duration-300"
                  style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
                >
                  <motion.div
                    className="inline-block mb-4"
                    whileHover={{ rotateY: 180 }}
                    transition={{ duration: 0.6 }}
                  >
                    <IconComponent className="w-10 h-10 text-accent mx-auto" />
                  </motion.div>
                  <h4 className="font-display text-xl text-foreground mb-2">
                    {value.title}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {value.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Manifesto Quote */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, rotateX: 10 }}
          whileInView={{ opacity: 1, scale: 1, rotateX: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative max-w-3xl mx-auto text-center p-12 glass-gold rounded-lg"
          style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
        >
          <div className="absolute -top-4 left-1/2 -translate-x-1/2">
            <span className="text-6xl text-accent opacity-50">"</span>
          </div>
          <blockquote className="font-luxury text-2xl sm:text-3xl text-foreground mb-6 leading-relaxed">
            We don't follow trends. We document truth. 
            From the concrete to the catwalk, Streetz Collective™ is 
            the uniform of the uncompromising.
          </blockquote>
          <cite className="industrial-text text-sm text-accent tracking-wider">
            — STREETZ COLLECTIVE™ MANIFESTO
          </cite>
        </motion.div>
      </div>
    </section>
  );
}
