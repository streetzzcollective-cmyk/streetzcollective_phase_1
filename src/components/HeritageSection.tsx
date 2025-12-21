import { motion } from 'framer-motion';

const timelineEvents = [
  {
    year: "Origin",
    title: "The Vision",
    description: "CLEAN-UI was born from the streets with a mission to create authentic, industrial-grade fashion for the culture.",
  },
  {
    year: "Growth",
    title: "Division Expansion",
    description: "Seven distinct divisions emerged, each serving unique communities while sharing the CLEAN-UI DNA.",
  },
  {
    year: "Now",
    title: "Global Movement",
    description: "From the block to the world, CLEAN-UI stands as a testament to authentic streetwear culture.",
  },
  {
    year: "Future",
    title: "Infinite Expansion",
    description: "Performance, Atelier, and Heirloom collections on the horizon. The ecosystem continues to grow.",
  },
];

const values = [
  { icon: "💎", title: "Authenticity", description: "Real stories, real culture, real impact" },
  { icon: "⚡", title: "Innovation", description: "Pushing boundaries in design and function" },
  { icon: "🔗", title: "Unity", description: "Seven divisions, one family" },
  { icon: "🌍", title: "Global Reach", description: "Built from the block, worn by the world" },
];

export default function HeritageSection() {
  return (
    <section id="heritage" className="py-24 lg:py-32 relative">
      <div className="container mx-auto px-4 sm:px-6">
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
            The CLEAN-UI Heritage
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
                <div className="glass p-6 rounded-lg border border-border/50 hover:border-accent/30 transition-colors">
                  <span className="industrial-text text-sm text-accent tracking-wider">
                    {event.year}
                  </span>
                  <h3 className="font-display text-2xl text-foreground mt-2 mb-3">
                    {event.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {event.description}
                  </p>
                </div>
              </div>

              {/* Node */}
              <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full bg-accent border-4 border-background" />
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
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="group text-center p-8 glass rounded-lg border border-border/50 hover:border-accent/50 transition-all duration-300"
              >
                <motion.span
                  className="text-4xl block mb-4"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: index * 0.5 }}
                >
                  {value.icon}
                </motion.span>
                <h4 className="font-display text-xl text-foreground mb-2">
                  {value.title}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Manifesto Quote */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative max-w-3xl mx-auto text-center p-12 glass-gold rounded-lg"
        >
          <div className="absolute -top-4 left-1/2 -translate-x-1/2">
            <span className="text-6xl text-accent opacity-50">"</span>
          </div>
          <blockquote className="font-luxury text-2xl sm:text-3xl text-foreground mb-6 leading-relaxed">
            We don't follow trends. We document truth. 
            From the concrete to the catwalk, CLEAN-UI is 
            the uniform of the uncompromising.
          </blockquote>
          <cite className="industrial-text text-sm text-accent tracking-wider">
            — THE CLEAN-UI MANIFESTO
          </cite>
        </motion.div>
      </div>
    </section>
  );
}
