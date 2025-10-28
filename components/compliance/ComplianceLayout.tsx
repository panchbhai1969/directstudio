'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ReactNode } from 'react'
import Image from 'next/image'

interface ComplianceLayoutProps {
  children: ReactNode
  title: string
  description: string
  lastUpdated?: string
  icon?: string
}

export default function ComplianceLayout({ 
  children, 
  title, 
  description, 
  lastUpdated, 
  icon = "📋" 
}: ComplianceLayoutProps) {
  const pathname = usePathname()
  
  const navigationItems = [
    { name: 'Privacy Policy', href: '/compliance/privacy', icon: '🔒' },
    { name: 'Terms of Service', href: '/compliance/terms', icon: '📋' },
    { name: 'Cookie Policy', href: '/compliance/cookies', icon: '🍪' },
    { name: 'GDPR', href: '/compliance/gdpr', icon: '🛡️' },
    { name: 'Refund Policy', href: '/compliance/refund', icon: '💳' },
    { name: 'Contact', href: '/compliance/contact', icon: '📧' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Image 
                src="/FilmCutLogo.png" 
                alt="Direct Studio Logo" 
                width={32} 
                height={32} 
                className="w-8 h-8"
              />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Direct Studio
              </span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-4">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    pathname === item.href
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-gray-100'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>
            
            <Link
              href="/compliance"
              className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors duration-200"
            >
              ← All Policies
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="py-16">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <div className="flex justify-center mb-4">
              <span className="text-4xl">{icon}</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {title}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {description}
            </p>
            {lastUpdated && (
              <p className="text-sm text-gray-500 mt-4">
                Last updated: {lastUpdated}
              </p>
            )}
          </motion.div>

          {/* Content */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-white rounded-2xl shadow-xl p-8 lg:p-12"
          >
            {children}
          </motion.div>
        </div>
      </main>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-2">
        <div className="flex justify-around">
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center space-y-1 px-2 py-2 rounded-lg text-xs font-medium transition-colors duration-200 ${
                pathname === item.href
                  ? 'text-blue-700'
                  : 'text-gray-700 hover:text-blue-600'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.name.split(' ')[0]}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

// Reusable section component for compliance pages
export function ComplianceSection({ 
  title, 
  children, 
  index 
}: { 
  title: string
  children: ReactNode
  index: number 
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="mb-8"
    >
      <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
        <span className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
          {index + 1}
        </span>
        {title}
      </h2>
      <div className="space-y-3">
        {children}
      </div>
    </motion.section>
  )
}

// Reusable content paragraph component
export function ComplianceParagraph({ children }: { children: ReactNode }) {
  return (
    <p className="text-gray-700 leading-relaxed">
      {children}
    </p>
  )
}

// Reusable list component
export function ComplianceList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 ml-4">
      {items.map((item, index) => (
        <li key={index} className="flex items-start">
          <span className="text-blue-600 mr-2 mt-1">•</span>
          <span className="text-gray-700">{item}</span>
        </li>
      ))}
    </ul>
  )
}

// Reusable highlight box component
export function ComplianceHighlight({ 
  title, 
  children, 
  type = 'info' 
}: { 
  title: string
  children: ReactNode
  type?: 'info' | 'warning' | 'success' | 'error'
}) {
  const styles = {
    info: 'bg-blue-50 border-blue-500 text-blue-900',
    warning: 'bg-amber-50 border-amber-500 text-amber-900',
    success: 'bg-green-50 border-green-500 text-green-900',
    error: 'bg-red-50 border-red-500 text-red-900'
  }
  
  const style = styles[type]
  
  return (
    <div className={`mb-8 p-6 ${style} rounded-lg border-l-4`}>
      <h3 className={`text-lg font-semibold mb-2`}>{title}</h3>
      <div>
        {children}
      </div>
    </div>
  )
}

// Reusable contact information component
export function ComplianceContact({ 
  title = "Contact Us",
  description = "If you have any questions about this policy, please contact us:",
  email = "support@directstudio.io",
  phone,
  address = "102 Royal Residency, Beside Amba Theatre, Mehdipatnam, Hyderabad, Telangana, India, 500028"
}: {
  title?: string
  description?: string
  email?: string
  phone?: string
  address?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.6 }}
      className="mt-12 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200"
    >
      <h3 className="text-lg font-semibold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-700 mb-4">{description}</p>
      <div className="space-y-2 text-gray-700">
        {email && <p><strong>Email:</strong> <a href={`mailto:${email}`} className="text-blue-600 hover:text-blue-700">{email}</a></p>}
        {phone && <p><strong>Phone:</strong> {phone}</p>}
        {address && <p><strong>Address:</strong> {address}</p>}
      </div>
    </motion.div>
  )
}