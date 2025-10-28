'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'

export default function CompliancePage() {
  const compliancePages = [
    {
      title: 'Privacy Policy',
      description: 'Learn how we collect, use, and protect your personal information and recording data.',
      href: '/compliance/privacy',
      icon: '🔒',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Terms of Service',
      description: 'Read the terms and conditions that govern your use of Direct Studio.',
      href: '/compliance/terms',
      icon: '📋',
      color: 'from-indigo-500 to-indigo-600'
    },
    {
      title: 'Cookie Policy',
      description: 'Understand how we use cookies and similar technologies to enhance your experience.',
      href: '/compliance/cookies',
      icon: '🍪',
      color: 'from-sky-500 to-sky-600'
    },
    {
      title: 'GDPR Compliance',
      description: 'Your data protection rights under the General Data Protection Regulation.',
      href: '/compliance/gdpr',
      icon: '🛡️',
      color: 'from-blue-600 to-indigo-600'
    },
    {
      title: 'Refund Policy',
      description: 'Information about our no-refund policy for per-project payments.',
      href: '/compliance/refund',
      icon: '💳',
      color: 'from-indigo-500 to-blue-500'
    },
    {
      title: 'Contact Us',
      description: 'Get in touch with our support team for any questions or concerns.',
      href: '/compliance/contact',
      icon: '📧',
      color: 'from-sky-500 to-blue-500'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200">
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
            
            <Link
              href="/"
              className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors duration-200"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="py-16">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
              Legal & Compliance
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Your privacy and data protection are important to us. Here you'll find all the legal documents 
              and policies that govern your use of Direct Studio.
            </p>
          </motion.div>

          {/* Compliance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {compliancePages.map((page, index) => (
              <motion.div
                key={page.href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Link
                  href={page.href}
                  className="group block bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 border border-gray-100 hover:border-blue-200"
                >
                  <div className="flex flex-col space-y-4">
                    <div className={`w-14 h-14 bg-gradient-to-r ${page.color} rounded-xl flex items-center justify-center text-white text-2xl shadow-lg`}>
                      {page.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {page.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed mb-4">
                        {page.description}
                      </p>
                      <div className="flex items-center text-blue-600 group-hover:text-blue-700 transition-colors">
                        <span className="text-sm font-medium">Read more</span>
                        <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Additional Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 bg-white rounded-2xl shadow-lg p-8 border border-gray-100"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Need Help?
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Email Support</h3>
                <p className="text-sm text-gray-600 mb-2">For general questions and support</p>
                <a href="mailto:support@directstudio.io" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  support@directstudio.io
                </a>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Privacy Inquiries</h3>
                <p className="text-sm text-gray-600 mb-2">For privacy and data protection questions</p>
                <a href="mailto:support@directstudio.io" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                  support@directstudio.io
                </a>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Live Chat</h3>
                <p className="text-sm text-gray-600 mb-2">Monday - Friday, 9AM - 5PM PST</p>
                <button className="text-sky-600 hover:text-sky-700 text-sm font-medium">
                  Start Chat
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}