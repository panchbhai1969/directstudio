"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"

const backgrounds = [
  { 
    name: "Gradient",
    style: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    particles: true
  },
  { 
    name: "Radial",
    style: "radial-gradient(circle at center, #ffeaa7 0%, #fdcb6e 60%)",
    particles: false
  },
  { 
    name: "Aurora",
    style: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    particles: true
  },
  { 
    name: "Ocean",
    style: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    particles: false
  }
]

export function BackgroundsCard() {
  const [currentBg, setCurrentBg] = useState(0)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % backgrounds.length)
    }, 3500)
    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.15, duration: 0.6, ease: "easeOut" }}
      className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="mb-6 h-56 relative rounded-xl overflow-hidden">
        {/* Animated background */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBg}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
            style={{ background: backgrounds[currentBg].style }}
          >
            {/* Animated particles overlay */}
            {backgrounds[currentBg].particles && (
              <div className="absolute inset-0">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-white/30 rounded-full"
                    animate={{
                      x: [0, Math.random() * 100 - 50, Math.random() * 100 - 50, 0],
                      y: [0, Math.random() * 100 - 50, Math.random() * 100 - 50, 0],
                      opacity: [0, 0.5, 0.5, 0]
                    }}
                    transition={{
                      duration: 8,
                      delay: i * 0.5,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    style={{
                      left: `${20 + i * 12}%`,
                      top: `${30 + i * 10}%`
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Content preview window */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div 
            className="relative"
            animate={{ 
              y: [0, -5, 0],
              rotate: [0, 1, 0]
            }}
            transition={{ 
              duration: 4, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            {/* Browser window */}
            <motion.div 
              className="w-32 h-24 bg-white/95 backdrop-blur-sm rounded-lg shadow-2xl overflow-hidden"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              {/* Browser chrome */}
              <div className="h-6 bg-gray-100 border-b border-gray-200 flex items-center px-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-red-400 rounded-full" />
                  <div className="w-2 h-2 bg-yellow-400 rounded-full" />
                  <div className="w-2 h-2 bg-green-400 rounded-full" />
                </div>
              </div>
              
              {/* Content area */}
              <div className="p-2">
                <div className="h-2 bg-gray-200 rounded mb-1" />
                <div className="h-2 bg-gray-200 rounded w-4/5 mb-1" />
                <div className="h-2 bg-gray-200 rounded w-3/5" />
              </div>
            </motion.div>

            {/* Floating UI elements */}
            <motion.div
              className="absolute -top-2 -right-2 w-8 h-8 bg-white/90 rounded-lg shadow-lg flex items-center justify-center"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <div className="w-4 h-4 rounded bg-gradient-to-br from-purple-400 to-pink-400" />
            </motion.div>
          </motion.div>
        </div>

        {/* Background type indicator */}
        <motion.div 
          className="absolute bottom-3 right-3"
          key={currentBg}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <span className="text-xs text-white/90 bg-black/20 backdrop-blur-sm px-3 py-1 rounded-full font-medium">
            {backgrounds[currentBg].name}
          </span>
        </motion.div>

        {/* Progress dots */}
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {backgrounds.map((_, index) => (
            <motion.button
              key={index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentBg 
                  ? 'w-4 bg-white/80' 
                  : 'w-1.5 bg-white/40 hover:bg-white/60'
              }`}
              whileHover={{ scale: 1.2 }}
              onClick={() => setCurrentBg(index)}
            />
          ))}
        </div>
      </div>

      <h4 className="text-lg font-semibold mb-2 text-gray-900">Pro Backgrounds</h4>
      <p className="text-gray-600 text-sm leading-relaxed">
        Add gradient, blur, or custom backgrounds. Make your videos stand out professionally.
      </p>
    </motion.div>
  )
}