import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Sparkles, Rocket, Zap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function FutureExpansions() {
  const navigate = useNavigate()

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const expansions = [
    {
      id: 1,
      title: 'Streetz Performance',
      subtitle: 'Athletic-Engineered Urbanwear',
      description: 'Where street culture meets peak performance. Technical fabrics, ergonomic design, and urban aesthetics converge.',
      icon: Zap,
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 2,
      title: 'Streetz Atelier',
      subtitle: 'Custom Tailoring Meets Industrial Design',
      description: 'Bespoke craftsmanship with an edge. Each piece tells your story, built to your exact specifications.',
      icon: Sparkles,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 3,
      title: 'Streetz Heirloom',
      subtitle: 'Jewelry, Watches & Limited Collectibles',
      description: 'Timeless pieces under Dez/Janai crossover aesthetics. Legacy items designed to be passed down.',
      icon: Rocket,
      color: 'from-amber-500 to-orange-500'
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
            FUTURE EXPANSIONS
          </h1>
          
          <div className="w-16"></div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative overflow-hidden py-20 md:py-32 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-5xl md:text-7xl font-bold text-black mb-6 uppercase tracking-tight">
              Coming Soon
            </h2>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              The future of street culture innovation is being crafted. Stay tuned for revolutionary concepts that will redefine urban fashion.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Expansion Cards */}
      <div className="max-w-7xl mx-auto px-4 py-16 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {expansions.map((expansion, index) => {
            const Icon = expansion.icon
            return (
              <motion.div
                key={expansion.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="group relative"
              >
                <div className="relative h-full bg-white border border-gray-200 rounded-2xl p-8 hover:border-gray-400 hover:shadow-lg transition-all duration-500 overflow-hidden">
                  {/* Gradient overlay on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${expansion.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
                  
                  {/* Icon */}
                  <div className="relative z-10 mb-6">
                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${expansion.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-500`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-black mb-2 uppercase tracking-wide">
                      {expansion.title}
                    </h3>
                    <p className="text-sm text-gray-500 mb-4 uppercase tracking-wider">
                      {expansion.subtitle}
                    </p>
                    <p className="text-gray-700 leading-relaxed">
                      {expansion.description}
                    </p>
                  </div>
                  
                  {/* Coming Soon Badge */}
                  <div className="relative z-10 mt-6">
                    <span className="inline-block px-4 py-2 bg-gray-100 rounded-full text-xs text-gray-600 uppercase tracking-wider border border-gray-200">
                      Concept Stage
                    </span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="max-w-7xl mx-auto px-4 py-20 text-center bg-gray-50">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          <h3 className="text-3xl md:text-4xl font-bold text-black mb-4 uppercase tracking-wide">
            Innovation in Progress
          </h3>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            These concepts represent the next evolution of STREETZ. Each division is being carefully developed to maintain our commitment to authenticity and quality.
          </p>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="bg-white p-8 text-center border-t border-gray-100">
        <h2 className="text-xl md:text-2xl font-light text-black mb-4 uppercase tracking-[0.2em]">
          CONCEPT STAGE
        </h2>
        <p className="text-sm text-black/60 leading-relaxed font-light">
          The future of street culture innovation.
        </p>
      </footer>
    </div>
  )
}

export default FutureExpansions