import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

// Import all suit-4 images
import img1 from '../assets/suit-4/IMG-20251208-WA0021.jpg'
import img2 from '../assets/suit-4/IMG-20251208-WA0022.jpg'
import img3 from '../assets/suit-4/IMG-20251208-WA0023.jpg'
import img4 from '../assets/suit-4/IMG-20251208-WA0025.jpg'
import img5 from '../assets/suit-4/IMG-20251208-WA0030.jpg'
import img6 from '../assets/suit-4/IMG-20251208-WA0033.jpg'
import img7 from '../assets/suit-4/IMG-20251208-WA0036.jpg'
import img8 from '../assets/suit-4/IMG-20251208-WA0040.jpg'
import img9 from '../assets/suit-4/IMG-20251208-WA0043.jpg'
import img10 from '../assets/suit-4/IMG-20251208-WA0049.jpg'
import img11 from '../assets/suit-4/IMG-20251208-WA0050.jpg'
import img12 from '../assets/suit-4/IMG-20251208-WA0051.jpg'
import img13 from '../assets/suit-4/IMG-20251208-WA0052.jpg'
import img14 from '../assets/suit-4/IMG-20251208-WA0054.jpg'
import img15 from '../assets/suit-4/IMG-20251208-WA0057.jpg'
import img16 from '../assets/suit-4/IMG-20251208-WA0058.jpg'

const images = [
  { id: 1, src: img1, alt: 'Strz Wear Collection 1' },
  { id: 2, src: img2, alt: 'Strz Wear Collection 2' },
  { id: 3, src: img3, alt: 'Strz Wear Collection 3' },
  { id: 4, src: img4, alt: 'Strz Wear Collection 4' },
  { id: 5, src: img5, alt: 'Strz Wear Collection 5' },
  { id: 6, src: img6, alt: 'Strz Wear Collection 6' },
  { id: 7, src: img7, alt: 'Strz Wear Collection 7' },
  { id: 8, src: img8, alt: 'Strz Wear Collection 8' },
  { id: 9, src: img9, alt: 'Strz Wear Collection 9' },
  { id: 10, src: img10, alt: 'Strz Wear Collection 10' },
  { id: 11, src: img11, alt: 'Strz Wear Collection 11' },
  { id: 12, src: img12, alt: 'Strz Wear Collection 12' },
  { id: 13, src: img13, alt: 'Strz Wear Collection 13' },
  { id: 14, src: img14, alt: 'Strz Wear Collection 14' },
  { id: 15, src: img15, alt: 'Strz Wear Collection 15' },
  { id: 16, src: img16, alt: 'Strz Wear Collection 16' },
]

function StrzWear() {
  const navigate = useNavigate()
  const [randomizedImages, setRandomizedImages] = useState([])

  useEffect(() => {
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
            STRZ WEAR™
          </h1>
          
          <div className="w-16"></div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-[2px] bg-white">
        {randomizedImages.map((image, index) => {
          const layouts = [
            'col-span-12 h-[100vh] md:h-[130vh]',
            'col-span-12 md:col-span-4 h-[60vh] md:h-[90vh]',
            'col-span-12 md:col-span-4 h-[60vh] md:h-[90vh]',
            'col-span-12 md:col-span-4 h-[60vh] md:h-[90vh]',
            'col-span-12 md:col-span-6 h-[50vh] md:h-[70vh]',
            'col-span-12 md:col-span-6 h-[50vh] md:h-[70vh]',
            'col-span-12 md:col-span-8 h-[40vh] md:h-[50vh]',
            'col-span-12 md:col-span-4 h-[40vh] md:h-[50vh]',
            'col-span-6 md:col-span-3 h-[30vh] md:h-[40vh]',
            'col-span-6 md:col-span-3 h-[30vh] md:h-[40vh]',
            'col-span-6 md:col-span-3 h-[30vh] md:h-[40vh]',
            'col-span-6 md:col-span-3 h-[30vh] md:h-[40vh]',
            'col-span-12 md:col-span-6 h-[60vh] md:h-[80vh]',
            'col-span-12 md:col-span-6 h-[40vh] md:h-[80vh]'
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
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
                    <div className="bg-white/95 backdrop-blur-sm px-3 py-2 inline-block">
                      <p className="text-black text-xs font-medium uppercase tracking-[0.1em]">
                        Collection {image.id}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="absolute top-3 right-3 w-1 h-1 bg-white/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            </div>
          )
        })}
      </div>
      
      <div className="h-[2px] bg-white"></div>
      
      <footer className="bg-white p-8 text-center border-t border-gray-100">
        <h2 className="text-xl md:text-2xl font-light text-black mb-4 uppercase tracking-[0.2em]">
          STRZ NEVER SLEEP
        </h2>
        <p className="text-sm text-black/60 leading-relaxed font-light">
          Essential global street line for the restless.
        </p>
      </footer>
    </div>
  )
}

export default StrzWear