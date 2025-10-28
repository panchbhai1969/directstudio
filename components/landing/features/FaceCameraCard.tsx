"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Camera, User } from "lucide-react"
import { useState, useEffect } from "react"

const cameraPositions = [
  { position: "top-right", x: "120px", y: "10px", size: "small" },
  { position: "bottom-right", x: "120px", y: "80px", size: "medium" },
  { position: "bottom-left", x: "10px", y: "80px", size: "large" },
  { position: "center", x: "60px", y: "45px", size: "fullscreen" }
]

export function FaceCameraCard() {
  const [currentPos, setCurrentPos] = useState(0)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPos((prev) => (prev + 1) % cameraPositions.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  const current = cameraPositions[currentPos]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
      className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="mb-6 h-56 bg-gradient-to-br from-gray-50 via-orange-50/20 to-red-50/20 rounded-xl overflow-hidden relative">
        {/* Subtle geometric pattern */}
        <div className="absolute inset-0 opacity-[0.02]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="face-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <rect x="0" y="0" width="20" height="20" fill="none" stroke="black" strokeWidth="0.5" />
                <rect x="20" y="20" width="20" height="20" fill="none" stroke="black" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#face-pattern)" />
          </svg>
        </div>

        {/* Main screen representation */}
        <div className="absolute inset-4 bg-white/60 backdrop-blur-sm rounded-lg border border-gray-200 shadow-inner">
          {/* Content placeholder */}
          <div className="p-3 space-y-2">
            <div className="h-2 bg-gray-200/50 rounded w-3/4" />
            <div className="h-2 bg-gray-200/50 rounded w-1/2" />
            <div className="h-2 bg-gray-200/50 rounded w-2/3" />
          </div>

          {/* Animated face camera */}
          <motion.div
            className="absolute"
            animate={{
              x: current.x,
              y: current.y,
              width: current.size === "small" ? "32px" : 
                     current.size === "medium" ? "40px" : 
                     current.size === "large" ? "48px" : "64px",
              height: current.size === "small" ? "32px" : 
                      current.size === "medium" ? "40px" : 
                      current.size === "large" ? "48px" : "64px"
            }}
            transition={{ 
              duration: 0.8,
              ease: [0.4, 0, 0.2, 1]
            }}
          >
            {/* Camera container with glow */}
            <motion.div 
              className="relative w-full h-full"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              {/* Glow effect */}
              <motion.div
                className="absolute inset-0 bg-orange-400 rounded-full blur-md"
                animate={{ 
                  opacity: [0.3, 0.5, 0.3],
                  scale: [1, 1.2, 1]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity
                }}
              />
              
              {/* Camera circle */}
              <div className="relative w-full h-full bg-gradient-to-br from-orange-400 to-red-500 rounded-full shadow-lg flex items-center justify-center">
                <User className="text-white" style={{ width: '60%', height: '60%' }} />
                
                {/* Recording indicator */}
                <motion.div 
                  className="absolute top-0 right-0 w-2 h-2 bg-green-500 rounded-full"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </div>

              {/* Camera frame corners */}
              {current.size !== "small" && (
                <>
                  <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-white" />
                  <div className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-white" />
                  <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-white" />
                  <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-white" />
                </>
              )}
            </motion.div>
          </motion.div>

          {/* Position indicator */}
          <AnimatePresence mode="wait">
            <motion.div 
              key={current.position}
              className="absolute bottom-2 left-2 flex items-center gap-2"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.3 }}
            >
              <Camera className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500 font-medium">
                {current.position.replace("-", " ")}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Size indicator dots */}
        <div className="absolute bottom-4 right-4 flex gap-1.5">
          {cameraPositions.map((_, index) => (
            <motion.div
              key={index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentPos 
                  ? 'w-4 bg-orange-500' 
                  : 'w-1.5 bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      <h4 className="text-lg font-semibold mb-2 text-gray-900">Face Camera</h4>
      <p className="text-gray-600 text-sm leading-relaxed">
        Picture-in-picture webcam overlay with background removal and position control.
      </p>
    </motion.div>
  )
}