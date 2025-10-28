"use client"

import { motion } from "framer-motion"
import { MousePointer } from "lucide-react"

export function CursorEffectsCard() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.25, duration: 0.6, ease: "easeOut" }}
      className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="mb-6 h-56 flex items-center justify-center bg-gradient-to-br from-gray-50 via-purple-50/20 to-pink-50/20 rounded-xl overflow-hidden relative">
        {/* Subtle pattern background */}
        <div className="absolute inset-0 opacity-[0.02]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="cursor-dots" width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="15" cy="15" r="1" fill="black" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#cursor-dots)" />
          </svg>
        </div>

        {/* Interactive area visualization */}
        <div className="relative w-40 h-32">
          {/* Smooth cursor path */}
          <svg className="absolute inset-0 w-full h-full">
            <motion.path
              d="M 20 60 Q 50 20, 80 40 T 120 60 Q 100 80, 60 70"
              stroke="url(#cursor-gradient)"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ 
                pathLength: [0, 1, 1],
                opacity: [0, 0.3, 0]
              }}
              transition={{ 
                duration: 4,
                times: [0, 0.5, 1],
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <defs>
              <linearGradient id="cursor-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
                <stop offset="50%" stopColor="#EC4899" stopOpacity="1" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Animated cursor */}
          <motion.div
            className="absolute"
            animate={{
              x: [10, 60, 100, 60, 10],
              y: [40, 10, 30, 50, 40]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: [0.4, 0, 0.6, 1],
              times: [0, 0.25, 0.5, 0.75, 1]
            }}
          >
            {/* Cursor icon with glow */}
            <div className="relative">
              <motion.div
                className="absolute inset-0 bg-purple-400 rounded-full blur-xl"
                animate={{ 
                  scale: [1, 1.5, 1],
                  opacity: [0.2, 0.4, 0.2]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity
                }}
                style={{ width: '24px', height: '24px', left: '-4px', top: '-4px' }}
              />
              <MousePointer className="w-4 h-4 text-purple-600 relative z-10" />
            </div>

            {/* Click ripple effect */}
            <motion.div
              className="absolute"
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: [0, 3, 3],
                opacity: [0, 0.4, 0]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatDelay: 2.5,
                times: [0, 0.3, 1]
              }}
            >
              <div className="w-4 h-4 border-2 border-purple-400 rounded-full" />
            </motion.div>

            {/* Secondary ripple */}
            <motion.div
              className="absolute"
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: [0, 2, 2],
                opacity: [0, 0.3, 0]
              }}
              transition={{
                duration: 1.5,
                delay: 0.2,
                repeat: Infinity,
                repeatDelay: 2.5,
                times: [0, 0.3, 1]
              }}
            >
              <div className="w-4 h-4 border border-pink-400 rounded-full" />
            </motion.div>
          </motion.div>

          {/* Interactive elements */}
          <motion.div 
            className="absolute top-8 left-12 w-12 h-4 bg-purple-200/50 rounded"
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          
          <motion.div 
            className="absolute bottom-8 right-8 w-8 h-8 bg-pink-200/50 rounded-full"
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 4, delay: 1, repeat: Infinity }}
          />

          {/* Click text indicators */}
          <motion.span
            className="absolute text-xs text-purple-500 font-medium"
            style={{ left: '60px', top: '20px' }}
            initial={{ opacity: 0, y: 5 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: [5, 0, 0, -5]
            }}
            transition={{
              duration: 2,
              delay: 1,
              repeat: Infinity,
              repeatDelay: 2,
              times: [0, 0.2, 0.8, 1]
            }}
          >
            Click
          </motion.span>

          <motion.span
            className="absolute text-xs text-pink-500 font-medium"
            style={{ left: '90px', top: '45px' }}
            initial={{ opacity: 0, y: 5 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: [5, 0, 0, -5]
            }}
            transition={{
              duration: 2,
              delay: 2.5,
              repeat: Infinity,
              repeatDelay: 2,
              times: [0, 0.2, 0.8, 1]
            }}
          >
            Hover
          </motion.span>
        </div>

        {/* Status indicator */}
        <div className="absolute bottom-4 left-4 flex items-center gap-2">
          <motion.div 
            className="w-2 h-2 bg-green-500 rounded-full"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className="text-xs text-gray-500">Tracking active</span>
        </div>
      </div>

      <h4 className="text-lg font-semibold mb-2 text-gray-900">Cursor Effects</h4>
      <p className="text-gray-600 text-sm leading-relaxed">
        Smooth movements, click highlights, and motion effects for professional tutorials.
      </p>
    </motion.div>
  )
}