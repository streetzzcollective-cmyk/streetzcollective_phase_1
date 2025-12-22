import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

// Import all suit-2 images
import img1 from '../assets/suit-2/IMG-20251115-WA0013.jpg'
import img2 from '../assets/suit-2/IMG-20251208-WA0004.jpg'
import img3 from '../assets/suit-2/IMG-20251208-WA0006.jpg'
import img4 from '../assets/suit-2/IMG-20251208-WA0009.jpg'
import img5 from '../assets/suit-2/IMG-20251208-WA0012.jpg'
import img6 from '../assets/suit-2/IMG-20251208-WA0013.jpg'
import img7 from '../assets/suit-2/IMG-20251208-WA0014.jpg'
import img8 from '../assets/suit-2/IMG-20251208-WA0017.jpg'
import img9 from '../assets/suit-2/IMG-20251208-WA0018.jpg'
import img10 from '../assets/suit-2/IMG-20251208-WA0024.jpg'
import img11 from '../assets/suit-2/IMG-20251208-WA0029.jpg'
import img12 from '../assets/suit-2/IMG-20251208-WA0034.jpg'
import img13 from '../assets/suit-2/IMG-20251208-WA0046.jpg'
import img14 from '../assets/suit-2/IMG-20251208-WA0062.jpg'

const images = [
  { id: 1, src: img1, alt: 'Dez Streetz Collection 1' },
  { id: 2, src: img2, alt: 'Dez Streetz Collection 2' },
  { id: 3, src: img3, alt: 'Dez Streetz Collection 3' },
  { id: 4, src: img4, alt: 'Dez Streetz Collection 4' },
  { id: 5, src: img5, alt: 'Dez Streetz Collection 5' },
  { id: 6, src: img6, alt: 'Dez Streetz Collection 6' },
  { id: 7, src: img7, alt: 'Dez Streetz Collection 7' },
  { id: 8, src: img8, alt: 'Dez Streetz Collection 8' },
  { id: 9, src: img9, alt: 'Dez Streetz Collection 9' },
  { id: 10, src: img10, alt: 'Dez Streetz Collection 10' },
  { id: 11, src: img11, alt: 'Dez Streetz Collection 11' },
  { id: 12, src: img12, alt: 'Dez Streetz Collection 12' },
  { id: 13, src: img13, alt: 'Dez Streetz Collection 13' },
  { id: 14, src: img14, alt: 'Dez Streetz Collection 14' },
]

function DezStreetz() {
  const navigate = useNavigate()
  const [randomizedImages, setRandomizedImages] = useState([])

  useEffect(() => {
    // Arrange specific images: 9 first, then 1, 10, and 3, then rest
    const img9 = images.find(img => img.id === 9)
    const img1 = images.find(img => img.id === 1)
    const img10 = images.find(img => img.id === 10)
    const img3 = images.find(img => img.id === 3)
    const remaining = images.filter(img => img.id !== 9 && img.id !== 1 && img.id !== 10 && img.id !== 3)
    
    const orderedImages = [img9, img1, img10, img3, ...remaining]
    setRandomizedImages(orderedImages)
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* Jacquemus Header */}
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
            DEZ STREETZ™
          </h1>
          
          <div className="w-16"></div>
        </div>
      </header>

      {/* Image Gallery - Exact Jacquemus Style */}
      <div className="grid grid-cols-12 gap-[2px] bg-white">
        {randomizedImages.map((image, index) => {
          // Responsive Jacquemus grid layout
          const layouts = [
            'col-span-12 h-[100vh] md:h-[130vh]', // Hero - responsive height
            'col-span-12 md:col-span-4 h-[60vh] md:h-[90vh]', // Mobile: full width, Desktop: third
            'col-span-12 md:col-span-4 h-[60vh] md:h-[90vh]',
            'col-span-12 md:col-span-4 h-[60vh] md:h-[90vh]',
            'col-span-12 md:col-span-6 h-[50vh] md:h-[70vh]', // Mobile: full width, Desktop: half
            'col-span-12 md:col-span-6 h-[50vh] md:h-[70vh]',
            'col-span-12 md:col-span-8 h-[40vh] md:h-[50vh]', // Mobile: full width, Desktop: 2/3
            'col-span-12 md:col-span-4 h-[40vh] md:h-[50vh]',
            'col-span-6 md:col-span-3 h-[30vh] md:h-[40vh]',  // Mobile: half, Desktop: quarter
            'col-span-6 md:col-span-3 h-[30vh] md:h-[40vh]',
            'col-span-6 md:col-span-3 h-[30vh] md:h-[40vh]',
            'col-span-6 md:col-span-3 h-[30vh] md:h-[40vh]',
            'col-span-12 md:col-span-6 h-[60vh] md:h-[80vh]',  // Left side
            'col-span-12 md:col-span-6 h-[40vh] md:h-[80vh]'   // Right side - matching height
          ]
          
          const layoutClass = layouts[index] || 'col-span-6 h-[50vh]'

          return (
            <div
              key={image.id}
              className={`group cursor-pointer relative overflow-hidden ${layoutClass}`}
            >
              <div 
                className="w-full h-full bg-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                style={{
                  backgroundImage: `url(${image.src})`,
                  backgroundPosition: index <= 3 ? 'center 10%' : 'center center',
                }}
              >
                {/* Jacquemus hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
                    <div className="bg-white/95 backdrop-blur-sm px-3 py-2 inline-block">
                      <p className="text-black text-xs font-medium uppercase tracking-[0.1em]">
                        Collection {image.id}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Subtle corner indicator */}
                <div className="absolute top-3 right-3 w-1 h-1 bg-white/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            </div>
          )
        })}
      </div>
      
      {/* Jacquemus-style bottom spacing */}
      <div className="h-[2px] bg-white"></div>
      
      {/* Minimal Footer */}
      <footer className="bg-white p-8 text-center border-t border-gray-100">
        <h2 className="text-xl md:text-2xl font-light text-black mb-4 uppercase tracking-[0.2em]">
          BUILT FOR THE GRIND
        </h2>
        <p className="text-sm text-black/60 leading-relaxed font-light">
          Tactical precision meets street authenticity.
        </p>
      </footer>
    </div>
  )
}

export default DezStreetz