"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"

const fileFormats = [
  { format: "MP4", color: "from-purple-400 to-purple-600", icon: "▶", size: "2.4 GB" },
  { format: "MOV", color: "from-indigo-400 to-indigo-600", icon: "◆", size: "3.1 GB" },
  { format: "AVI", color: "from-pink-400 to-pink-600", icon: "■", size: "1.8 GB" }
]

export function FileManagementCard() {
  const [activeFile, setActiveFile] = useState(0)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFile((prev) => (prev + 1) % fileFormats.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0, duration: 0.6, ease: "easeOut" }}
      className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="mb-6 h-56 flex items-center justify-center bg-gradient-to-br from-gray-50 via-purple-50/30 to-indigo-50/20 rounded-xl overflow-hidden relative">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 opacity-[0.03]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="black" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Central file display */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFile}
              className="flex flex-col items-center"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -20 }}
              transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* File icon container */}
              <motion.div 
                className={`w-20 h-24 rounded-lg bg-gradient-to-br ${fileFormats[activeFile].color} shadow-lg flex items-center justify-center relative overflow-hidden`}
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {/* Shimmer effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ x: [-100, 100] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                />
                <span className="text-white text-2xl font-light">{fileFormats[activeFile].icon}</span>
                
                {/* File format badge */}
                <div className="absolute -bottom-1 -right-1 bg-white rounded-bl-lg px-2 py-0.5">
                  <span className="text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    {fileFormats[activeFile].format}
                  </span>
                </div>
              </motion.div>

              {/* File details */}
              <motion.div 
                className="mt-4 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="text-xs text-gray-500 mb-1">Recording_2024</div>
                <div className="text-xs font-medium text-gray-700">{fileFormats[activeFile].size}</div>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Floating particles */}
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-purple-400/40 rounded-full"
              animate={{
                x: [0, 30, -30, 0],
                y: [0, -30, -15, 0],
                opacity: [0, 1, 1, 0]
              }}
              transition={{
                duration: 4,
                delay: i * 1.3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              style={{
                left: `${20 + i * 25}%`,
                top: `${60 + i * 10}%`
              }}
            />
          ))}
        </div>

        {/* Progress indicator dots */}
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
          {fileFormats.map((_, index) => (
            <motion.div
              key={index}
              className={`h-1 rounded-full transition-all duration-300 ${
                index === activeFile ? 'w-6 bg-purple-500' : 'w-1 bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      <h4 className="text-lg font-semibold mb-2 text-gray-900">File Management</h4>
      <p className="text-gray-600 text-sm leading-relaxed">
        Upload and organize your recordings. Import multiple formats with cloud storage integration.
      </p>
    </motion.div>
  )
}