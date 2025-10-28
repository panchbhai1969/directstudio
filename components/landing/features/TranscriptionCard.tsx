"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"

const transcriptLines = [
  { time: "00:01", text: "Welcome to our tutorial" },
  { time: "00:03", text: "Today we'll explore" },
  { time: "00:05", text: "Advanced features" }
]

export function TranscriptionCard() {
  const [activeLine, setActiveLine] = useState(0)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveLine((prev) => (prev + 1) % transcriptLines.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.05, duration: 0.6, ease: "easeOut" }}
      className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="mb-6 h-56 flex flex-col justify-center bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 rounded-xl overflow-hidden relative px-6">
        {/* Subtle dot pattern background */}
        <div className="absolute inset-0 opacity-[0.02]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="black" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
        </div>

        {/* Waveform visualization */}
        <div className="absolute top-4 left-6 right-6">
          <div className="flex items-center justify-center gap-1">
            {[...Array(24)].map((_, i) => (
              <motion.div
                key={i}
                className="flex-1 bg-gradient-to-t from-blue-400 to-indigo-400 rounded-full opacity-40"
                animate={{
                  height: [
                    `${8 + Math.sin(i * 0.5) * 4}px`,
                    `${12 + Math.sin(i * 0.5 + 1) * 6}px`,
                    `${8 + Math.sin(i * 0.5) * 4}px`
                  ],
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.05,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                style={{ minHeight: '2px' }}
              />
            ))}
          </div>
        </div>

        {/* Transcript lines */}
        <div className="relative z-10 space-y-3 mt-8">
          {transcriptLines.map((line, index) => (
            <motion.div 
              key={index}
              className="flex items-start gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ 
                opacity: index <= activeLine ? 1 : 0.3,
                x: 0,
                scale: index === activeLine ? 1 : 0.95
              }}
              transition={{ 
                duration: 0.5, 
                delay: index * 0.1,
                ease: "easeOut"
              }}
            >
              {/* Timestamp */}
              <motion.span 
                className="text-xs font-mono mt-0.5"
                style={{
                  color: index === activeLine ? '#4F46E5' : '#9CA3AF'
                }}
              >
                {line.time}
              </motion.span>
              
              {/* Text with typing effect */}
              <div className="flex-1">
                {index === activeLine ? (
                  <span className="text-sm font-medium text-gray-800">
                    {line.text.split("").map((char, charIndex) => (
                      <motion.span
                        key={charIndex}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ 
                          delay: charIndex * 0.03,
                          duration: 0.2,
                          ease: "easeOut"
                        }}
                      >
                        {char}
                      </motion.span>
                    ))}
                    <motion.span
                      className="inline-block w-0.5 h-4 bg-blue-500 ml-0.5"
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  </span>
                ) : (
                  <span className="text-sm text-gray-500">
                    {index < activeLine ? line.text : ""}
                  </span>
                )}
              </div>

              {/* Status indicator */}
              {index === activeLine && (
                <motion.div
                  className="mt-1"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500 }}
                >
                  <div className="relative">
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    <motion.div
                      className="absolute inset-0 w-2 h-2 bg-blue-500 rounded-full"
                      animate={{ scale: [1, 2], opacity: [1, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-4 left-6 right-6">
          <div className="h-0.5 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-400 to-indigo-500"
              animate={{ width: `${((activeLine + 1) / transcriptLines.length) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>

      <h4 className="text-lg font-semibold mb-2 text-gray-900">Smart Transcription</h4>
      <p className="text-gray-600 text-sm leading-relaxed">
        Auto-generate accurate transcripts. Edit and sync subtitles with multiple style options.
      </p>
    </motion.div>
  )
}