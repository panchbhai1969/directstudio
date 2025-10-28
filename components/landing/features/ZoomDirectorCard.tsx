"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"

const zoomStates = [
  { level: "1.0x", position: { x: 0, y: 0 }, focus: "center" },
  { level: "1.5x", position: { x: 20, y: -10 }, focus: "button" },
  { level: "2.0x", position: { x: -15, y: 15 }, focus: "input" },
  { level: "1.0x", position: { x: 0, y: 0 }, focus: "wide" }
]

export function ZoomDirectorCard() {
  const [currentZoom, setCurrentZoom] = useState(0)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentZoom((prev) => (prev + 1) % zoomStates.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  const currentState = zoomStates[currentZoom]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
      className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="mb-6 h-56 flex items-center justify-center bg-gradient-to-br from-gray-50 via-indigo-50/20 to-purple-50/20 rounded-xl overflow-hidden relative">
        {/* Grid overlay for depth */}
        <div className="absolute inset-0 opacity-[0.02]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="zoom-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <circle cx="5" cy="5" r="0.5" fill="black" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#zoom-grid)" />
          </svg>
        </div>

        {/* Viewfinder container */}
        <div className="relative w-full h-full flex items-center justify-center">
          {/* Camera viewfinder */}
          <motion.div
            className="relative"
            animate={{
              scale: parseFloat(currentState.level),
              x: currentState.position.x,
              y: currentState.position.y
            }}
            transition={{ 
              duration: 1.2, 
              ease: [0.4, 0, 0.2, 1]
            }}
          >
            {/* Main viewfinder frame */}
            <motion.div
              className="relative w-32 h-24 border-2 border-indigo-500/50 rounded-lg"
              animate={{ 
                borderColor: ["rgba(99, 102, 241, 0.3)", "rgba(99, 102, 241, 0.6)", "rgba(99, 102, 241, 0.3)"]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {/* Corner markers */}
              <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-indigo-600" />
              <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-indigo-600" />
              <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-indigo-600" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-indigo-600" />

              {/* Center crosshair */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div 
                  className="relative"
                  animate={{ 
                    opacity: [0.3, 0.6, 0.3],
                    scale: [0.8, 1, 0.8]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <div className="absolute w-8 h-px bg-indigo-400 -left-4 top-1/2 -translate-y-1/2" />
                  <div className="absolute h-8 w-px bg-indigo-400 left-1/2 -top-4 -translate-x-1/2" />
                  <div className="w-2 h-2 border border-indigo-500 rounded-full" />
                </motion.div>
              </div>

              {/* Content preview */}
              <div className="absolute inset-2 bg-white/5 backdrop-blur-sm rounded flex flex-col items-center justify-center">
                {currentState.focus === "button" && (
                  <motion.div 
                    className="w-12 h-4 bg-indigo-500/20 rounded"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                )}
                {currentState.focus === "input" && (
                  <motion.div 
                    className="space-y-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="w-16 h-1 bg-indigo-400/30 rounded" />
                    <div className="w-12 h-1 bg-indigo-400/20 rounded" />
                  </motion.div>
                )}
                {currentState.focus === "center" && (
                  <motion.div 
                    className="w-3 h-3 bg-indigo-500/30 rounded-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                )}
              </div>
            </motion.div>

            {/* Focus indicator ring */}
            <motion.div
              className="absolute inset-0 border-2 border-indigo-400 rounded-lg"
              animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0, 0.5, 0]
              }}
              transition={{ 
                duration: 1.5,
                repeat: Infinity,
                repeatDelay: 1
              }}
            />
          </motion.div>

          {/* Zoom level indicator */}
          <motion.div 
            className="absolute bottom-4 right-4 bg-black/10 backdrop-blur-sm px-3 py-1 rounded-full"
            key={currentZoom}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <span className="text-sm font-mono font-bold text-indigo-600">
              {currentState.level}
            </span>
          </motion.div>

          {/* Focus point indicator */}
          <motion.div 
            className="absolute top-4 left-4 flex items-center gap-2"
            key={currentState.focus}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs text-gray-600 font-medium capitalize">
              {currentState.focus}
            </span>
          </motion.div>
        </div>

        {/* Tracking lines animation */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <motion.line
            x1="50%"
            y1="0"
            x2="50%"
            y2="100%"
            stroke="rgba(99, 102, 241, 0.1)"
            strokeWidth="1"
            strokeDasharray="4 4"
            animate={{ strokeDashoffset: [0, 8] }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <motion.line
            x1="0"
            y1="50%"
            x2="100%"
            y2="50%"
            stroke="rgba(99, 102, 241, 0.1)"
            strokeWidth="1"
            strokeDasharray="4 4"
            animate={{ strokeDashoffset: [0, 8] }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </svg>
      </div>

      <h4 className="text-lg font-semibold mb-2 text-gray-900">Zoom Director</h4>
      <p className="text-gray-600 text-sm leading-relaxed">
        Smart auto-zoom follows your actions. Manual control for perfect focus and framing.
      </p>
    </motion.div>
  )
}