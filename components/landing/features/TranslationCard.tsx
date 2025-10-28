"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"

const translations = [
  { text: "Hello World", lang: "English", flag: "🇺🇸", color: "from-blue-400 to-blue-600" },
  { text: "Hola Mundo", lang: "Spanish", flag: "🇪🇸", color: "from-red-400 to-yellow-500" },
  { text: "नमस्ते दुनिया", lang: "Hindi", flag: "🇮🇳", color: "from-orange-400 to-green-500" },
  { text: "你好世界", lang: "Chinese", flag: "🇨🇳", color: "from-red-400 to-red-600" },
  { text: "Bonjour le Monde", lang: "French", flag: "🇫🇷", color: "from-blue-400 to-red-500" }
]

export function TranslationCard() {
  const [currentIndex, setCurrentIndex] = useState(0)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % translations.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.1, duration: 0.6, ease: "easeOut" }}
      className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="mb-6 h-56 flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 via-green-50/20 to-blue-50/20 rounded-xl overflow-hidden relative">
        {/* Subtle world map pattern */}
        <div className="absolute inset-0 opacity-[0.02]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="globe" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                <circle cx="20" cy="20" r="15" fill="none" stroke="black" strokeWidth="0.5" strokeDasharray="2 2"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#globe)" />
          </svg>
        </div>

        {/* Central translation display */}
        <div className="relative w-full px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              className="text-center"
              initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -20, filter: "blur(4px)" }}
              transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* Flag and language */}
              <motion.div 
                className="flex items-center justify-center gap-2 mb-3"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
              >
                <span className="text-3xl">{translations[currentIndex].flag}</span>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {translations[currentIndex].lang}
                </span>
              </motion.div>

              {/* Translated text */}
              <motion.div 
                className={`text-2xl font-bold bg-gradient-to-r ${translations[currentIndex].color} bg-clip-text text-transparent`}
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                {translations[currentIndex].text}
              </motion.div>

              {/* Translation indicator */}
              <motion.div 
                className="flex items-center justify-center gap-2 mt-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-gray-300" />
                <span className="text-xs text-gray-400">AI Translated</span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-gray-300" />
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Connecting lines animation */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <motion.path
              d="M 20 50 Q 50 30, 80 50 T 140 50"
              stroke="url(#gradient)"
              strokeWidth="1"
              fill="none"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.2 }}
              transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0" />
                <stop offset="50%" stopColor="#3B82F6" stopOpacity="1" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Language selector dots */}
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
          {translations.map((_, index) => (
            <motion.button
              key={index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'w-6 bg-gradient-to-r from-blue-400 to-green-400' 
                  : 'w-1.5 bg-gray-300 hover:bg-gray-400'
              }`}
              whileHover={{ scale: 1.2 }}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </div>

        {/* Floating language bubbles */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-xs text-gray-300 font-medium"
            animate={{
              x: [0, 20, -20, 0],
              y: [0, -15, -10, 0],
              opacity: [0, 0.3, 0.3, 0]
            }}
            transition={{
              duration: 6,
              delay: i * 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            style={{
              left: `${25 + i * 25}%`,
              top: `${20 + i * 15}%`
            }}
          >
            {translations[(currentIndex + i + 1) % translations.length].lang}
          </motion.div>
        ))}
      </div>

      <h4 className="text-lg font-semibold mb-2 text-gray-900">Translation & Voice</h4>
      <p className="text-gray-600 text-sm leading-relaxed">
        Translate to 50+ languages with AI voice dubbing and natural voice synthesis.
      </p>
    </motion.div>
  )
}