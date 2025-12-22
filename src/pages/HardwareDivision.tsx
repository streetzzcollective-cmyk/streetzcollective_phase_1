import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Link, Zap, Shield, Wrench } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function HardwareDivision() {
  const navigate = useNavigate()

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const hardwareCategories = [
    {
      id: 1,
      title: 'Buckles & Clasps',
      subtitle: 'Industrial-Grade Fastening',
      description: 'Precision-engineered buckles and clasps that define the Streetz Collective™ aesthetic across all divisions.',
      icon: Link,
      color: 'from-amber-600 to-yellow-500'
    },
    {
      id: 2,
      title: 'Zippers & Hardware',
      subtitle: 'Tactical Functionality',
      description: 'Heavy-duty zippers and hardware components built to withstand the demands of street culture.',
      icon: Zap,
      color: 'from-orange-600 to-red-500'
    },
    {
      id: 3,
      title: 'Protective Elements',
      subtitle: 'Street-Ready Reinforcement',
      description: 'Reinforcement patches, protective panels, and structural elements that merge form with function.',
      icon: Shield,
      color: 'from-gray-600 to-slate-500'
    },
    {
      id: 4,
      title: 'Custom Tooling',
      subtitle: 'Signature Design DNA',
      description: 'Proprietary hardware designs that create the unified visual language across all Streetz Collective™ brands.',
      icon: Wrench,
      color: 'from-bronze-600 to-copper-500'
    }
  ]

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-50 p-4 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-black border border-black/20 px-3 py-2 rounded-md hover:bg-[#8B4513] hover:text-white transition-all duration-300 ease-out"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm font-medium ml-2">Back</span>
          </button>
          
          <h1 className="text-2xl md:text-3xl font-light uppercase tracking-[0.3em] text-black">
            THE HARDWARE DIVISION
          </h1>
          
          <div className="w-16"></div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative overflow-hidden py-20 md:py-32 bg-gradient-to-b from-amber-50 to-white">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-5xl md:text-7xl font-bold text-black mb-6 uppercase tracking-tight">
              Shared Design DNA
            </h2>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              The hardware that unifies all divisions. Every buckle, zipper, and component carries the Streetz Collective™ signature.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Hardware Categories */}
      <div className="max-w-7xl mx-auto px-4 py-16 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {hardwareCategories.map((category, index) => {
            const Icon = category.icon
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="group relative"
              >
                <div className="relative h-full bg-white border border-gray-200 rounded-2xl p-8 hover:border-amber-400 hover:shadow-lg transition-all duration-500 overflow-hidden">
                  {/* Gradient overlay on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
                  
                  {/* Icon */}
                  <div className="relative z-10 mb-6">
                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${category.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-500`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-black mb-2 uppercase tracking-wide">
                      {category.title}
                    </h3>
                    <p className="text-sm text-gray-500 mb-4 uppercase tracking-wider">
                      {category.subtitle}
                    </p>
                    <p className="text-gray-700 leading-relaxed">
                      {category.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Unity Statement */}
      <div className="max-w-7xl mx-auto px-4 py-20 text-center bg-amber-50">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          <h3 className="text-3xl md:text-4xl font-bold text-black mb-6 uppercase tracking-wide">
            One Vision, Seven Expressions
          </h3>
          <p className="text-gray-700 text-lg max-w-3xl mx-auto leading-relaxed">
            Every piece of hardware is meticulously designed to carry the Streetz Collective™ DNA. From STREETZ WEAR's industrial buckles to JANAI LYNN's refined clasps, each component tells the same story of authenticity and craftsmanship.
          </p>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="bg-white p-8 text-center border-t border-gray-100">
        <h2 className="text-xl md:text-2xl font-light text-black mb-4 uppercase tracking-[0.2em]">
          SHARED DESIGN DNA
        </h2>
        <p className="text-sm text-black/60 leading-relaxed font-light">
          The foundation that unifies all divisions.
        </p>
      </footer>
    </div>
  )
}

export default HardwareDivision