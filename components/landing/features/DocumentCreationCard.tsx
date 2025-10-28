"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Video, FileText, FileSpreadsheet, Presentation } from "lucide-react"
import { useState, useEffect } from "react"

const documentFormats = [
  { 
    type: "PDF", 
    color: "from-red-400 to-red-600",
    bgColor: "bg-red-50",
    icon: FileText,
    pages: 12
  },
  { 
    type: "DOCX", 
    color: "from-blue-400 to-blue-600",
    bgColor: "bg-blue-50",
    icon: FileSpreadsheet,
    pages: 8
  },
  { 
    type: "Slides", 
    color: "from-orange-400 to-orange-600",
    bgColor: "bg-orange-50",
    icon: Presentation,
    pages: 24
  }
]

export function DocumentCreationCard() {
  const [currentFormat, setCurrentFormat] = useState(0)
  const [progress, setProgress] = useState(0)
  
  useEffect(() => {
    const formatInterval = setInterval(() => {
      setCurrentFormat((prev) => (prev + 1) % documentFormats.length)
      setProgress(0)
    }, 3000)
    return () => clearInterval(formatInterval)
  }, [])

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 5, 100))
    }, 100)
    return () => clearInterval(progressInterval)
  }, [currentFormat])

  const current = documentFormats[currentFormat]
  const Icon = current.icon

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.35, duration: 0.6, ease: "easeOut" }}
      className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="mb-6 h-56 flex items-center justify-center bg-gradient-to-br from-gray-50 via-teal-50/20 to-cyan-50/20 rounded-xl overflow-hidden relative">
        {/* Subtle line pattern */}
        <div className="absolute inset-0 opacity-[0.02]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="doc-lines" width="100%" height="20" patternUnits="userSpaceOnUse">
                <line x1="0" y1="10" x2="100%" y2="10" stroke="black" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#doc-lines)" />
          </svg>
        </div>

        {/* Conversion visualization */}
        <div className="relative flex items-center gap-8">
          {/* Video source */}
          <motion.div 
            className="relative"
            animate={{ scale: [1, 0.95, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <div className="w-16 h-16 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-xl shadow-lg flex items-center justify-center">
              <Video className="w-8 h-8 text-white" />
            </div>
            
            {/* Pulse effect */}
            <motion.div 
              className="absolute inset-0 bg-teal-400 rounded-xl"
              animate={{ scale: [1, 1.2], opacity: [0.5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </motion.div>

          {/* Animated arrow with particles */}
          <div className="relative w-16">
            <svg className="w-full h-8">
              <motion.path
                d="M 0 16 L 50 16 L 40 8 M 50 16 L 40 24"
                stroke="url(#arrow-gradient)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <defs>
                <linearGradient id="arrow-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity="0" />
                  <stop offset="50%" stopColor="#14B8A6" stopOpacity="1" />
                  <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            {/* Floating particles */}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-teal-400 rounded-full"
                animate={{
                  x: [0, 64, 64],
                  y: [16, 16 + (i - 1) * 8, 16],
                  opacity: [0, 1, 0]
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.2,
                  repeat: Infinity,
                  ease: "easeOut"
                }}
              />
            ))}
          </div>

          {/* Document output */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentFormat}
              className="relative"
              initial={{ opacity: 0, scale: 0.8, rotateY: -90 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotateY: 90 }}
              transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            >
              <div className={`w-16 h-20 bg-gradient-to-br ${current.color} rounded-lg shadow-lg relative overflow-hidden`}>
                {/* Document icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <Icon className="w-8 h-8 text-white/90" />
                </div>
                
                {/* Progress fill */}
                <motion.div
                  className="absolute bottom-0 left-0 right-0 bg-white/20"
                  animate={{ height: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                />
                
                {/* Format label */}
                <div className="absolute bottom-1 left-0 right-0 text-center">
                  <span className="text-xs text-white font-bold">{current.type}</span>
                </div>
              </div>

              {/* Page count indicator */}
              <motion.div 
                className="absolute -bottom-2 -right-2 bg-white rounded-full px-2 py-0.5 shadow-md"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 500 }}
              >
                <span className="text-xs font-bold text-gray-700">{current.pages}p</span>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Processing status */}
        <div className="absolute bottom-4 left-0 right-0 px-4">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>Converting...</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-teal-400 to-cyan-500"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>
      </div>

      <h4 className="text-lg font-semibold mb-2 text-gray-900">Create Documents</h4>
      <p className="text-gray-600 text-sm leading-relaxed">
        Export to PDF, generate slides, and create shareable documentation instantly.
      </p>
    </motion.div>
  )
}