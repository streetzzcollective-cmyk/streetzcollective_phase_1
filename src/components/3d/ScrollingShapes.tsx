import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

interface FloatingShapeProps {
  className?: string;
  delay?: number;
  duration?: number;
  color?: string;
  size?: string;
  shape?: 'diamond' | 'circle' | 'square' | 'triangle';
}

function FloatingShape({ className = '', delay = 0, duration = 20, color = '#DAA520', size = '60px', shape = 'diamond' }: FloatingShapeProps) {
  const shapeStyles: Record<string, React.CSSProperties> = {
    diamond: {
      width: size,
      height: size,
      transform: 'rotate(45deg)',
      background: `linear-gradient(135deg, ${color}40 0%, ${color}10 100%)`,
      border: `1px solid ${color}30`,
    },
    circle: {
      width: size,
      height: size,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color}30 0%, ${color}05 70%)`,
      border: `1px solid ${color}40`,
    },
    square: {
      width: size,
      height: size,
      background: `linear-gradient(45deg, ${color}20 0%, ${color}05 100%)`,
      border: `1px solid ${color}25`,
    },
    triangle: {
      width: '0',
      height: '0',
      borderLeft: `${parseInt(size)/2}px solid transparent`,
      borderRight: `${parseInt(size)/2}px solid transparent`,
      borderBottom: `${size} solid ${color}30`,
    },
  };

  return (
    <motion.div
      className={`absolute ${className}`}
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ delay, duration: 0.8 }}
      animate={{
        y: [0, -30, 0],
        rotateZ: shape === 'diamond' ? [45, 55, 45] : [0, 10, 0],
      }}
      style={shapeStyles[shape]}
    />
  );
}

export default function ScrollingShapes() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-50, 150]);
  const y3 = useTransform(scrollYProgress, [0, 1], [50, -150]);
  const rotate1 = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const rotate2 = useTransform(scrollYProgress, [0, 1], [180, 0]);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Left Side Shapes */}
      <motion.div
        className="absolute left-[5%] top-[20%]"
        style={{ y: y1, rotate: rotate1 }}
      >
        <div 
          className="w-16 h-16 border border-accent/30 rotate-45"
          style={{ background: 'linear-gradient(135deg, rgba(218,165,32,0.1) 0%, transparent 100%)' }}
        />
      </motion.div>

      <motion.div
        className="absolute left-[10%] top-[60%]"
        style={{ y: y2 }}
      >
        <div 
          className="w-24 h-24 rounded-full border border-gold-dark/20"
          style={{ background: 'radial-gradient(circle, rgba(139,69,19,0.15) 0%, transparent 70%)' }}
        />
      </motion.div>

      <motion.div
        className="absolute left-[3%] top-[80%]"
        style={{ y: y3, rotate: rotate2 }}
      >
        <div 
          className="w-12 h-12 border border-gold-muted/40"
          style={{ background: 'linear-gradient(45deg, rgba(205,133,63,0.2) 0%, transparent 100%)' }}
        />
      </motion.div>

      {/* Right Side Shapes */}
      <motion.div
        className="absolute right-[8%] top-[15%]"
        style={{ y: y2, rotate: rotate2 }}
      >
        <div 
          className="w-20 h-20 rounded-full border border-accent/20"
          style={{ background: 'radial-gradient(circle, rgba(218,165,32,0.2) 0%, transparent 70%)' }}
        />
      </motion.div>

      <motion.div
        className="absolute right-[5%] top-[45%]"
        style={{ y: y1, rotate: rotate1 }}
      >
        <div 
          className="w-14 h-14 rotate-45 border border-gold-light/30"
          style={{ background: 'linear-gradient(135deg, rgba(184,134,11,0.15) 0%, transparent 100%)' }}
        />
      </motion.div>

      <motion.div
        className="absolute right-[12%] top-[75%]"
        style={{ y: y3 }}
      >
        <div 
          className="w-10 h-10 border border-gold-dark/25 rotate-12"
          style={{ background: 'linear-gradient(45deg, rgba(160,82,45,0.2) 0%, transparent 100%)' }}
        />
      </motion.div>

      {/* Center Floating Elements */}
      <motion.div
        className="absolute left-[25%] top-[30%]"
        style={{ y: y1 }}
      >
        <div 
          className="w-8 h-8 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(244,164,96,0.3) 0%, transparent 70%)' }}
        />
      </motion.div>

      <motion.div
        className="absolute right-[30%] top-[50%]"
        style={{ y: y2, rotate: rotate1 }}
      >
        <div 
          className="w-6 h-6 rotate-45 border border-accent/40"
        />
      </motion.div>
    </div>
  );
}
