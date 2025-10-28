'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import ComplianceLayout from '@/components/compliance/ComplianceLayout'

export default function ContactPage() {
  const contactOptions = [
    {
      title: 'General Support',
      description: 'Get help with your account, recordings, or technical issues',
      email: 'support@directstudio.io',
      responseTime: 'Within 24 hours',
      icon: '💬',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Sales & Billing',
      description: 'Questions about pricing, project payments, or invoices',
      email: 'support@directstudio.io',
      responseTime: 'Within 12 hours',
      icon: '💳',
      color: 'from-indigo-500 to-indigo-600'
    },
    {
      title: 'Privacy & Data',
      description: 'Data protection inquiries and GDPR requests',
      email: 'support@directstudio.io',
      responseTime: 'Within 48 hours',
      icon: '🔒',
      color: 'from-sky-500 to-sky-600'
    },
    {
      title: 'Legal Inquiries',
      description: 'Terms of service, compliance, and legal questions',
      email: 'support@directstudio.io',
      responseTime: 'Within 72 hours',
      icon: '⚖️',
      color: 'from-indigo-600 to-blue-600'
    },
    {
      title: 'Partnership',
      description: 'Business development and partnership opportunities',
      email: 'support@directstudio.io',
      responseTime: 'Within 3-5 days',
      icon: '🤝',
      color: 'from-blue-500 to-indigo-500'
    },
    {
      title: 'Media & Press',
      description: 'Press inquiries, media kits, and PR requests',
      email: 'support@directstudio.io',
      responseTime: 'Within 48 hours',
      icon: '📰',
      color: 'from-sky-600 to-blue-600'
    }
  ]

  const officeLocations = [
    {
      city: 'Hyderabad',
      address: '102 Royal Residency, Beside Amba Theatre',
      location: 'Mehdipatnam, Hyderabad',
      country: 'Telangana, India, 500028',
      type: 'Headquarters',
      timezone: 'IST (UTC+5:30)'
    }
  ]

  return (
    <ComplianceLayout
      title="Contact Us"
      description="Get in touch with Direct Studio's support team for any questions or concerns."
      icon="📧"
    >
      {/* Contact Options Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-12">
        {contactOptions.map((option, index) => (
          <motion.div
            key={option.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            className="bg-gray-50 rounded-xl p-6 border border-gray-200 hover:border-blue-300 transition-colors"
          >
            <div className="flex items-start space-x-4">
              <div className={`w-12 h-12 bg-gradient-to-r ${option.color} rounded-lg flex items-center justify-center text-white text-xl flex-shrink-0 shadow-lg`}>
                {option.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {option.title}
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  {option.description}
                </p>
                <div className="space-y-1">
                  <a href={`mailto:${option.email}`} className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                    {option.email}
                  </a>
                  <p className="text-xs text-gray-500">
                    Response time: {option.responseTime}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Live Chat Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-8 border border-blue-200 mb-12"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-2xl mx-auto mb-4 shadow-lg">
            💬
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            Need Immediate Help?
          </h3>
          <p className="text-gray-600 mb-6">
            Chat with our support team in real-time. Available Monday-Friday, 9AM-5PM PST.
          </p>
          <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-colors shadow-lg">
            Start Live Chat
          </button>
          <p className="text-sm text-gray-500 mt-3">
            Average response time: Under 2 minutes
          </p>
        </div>
      </motion.div>

      {/* Office Locations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="mb-12"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6">Our Offices</h3>
        <div className="grid md:grid-cols-2 gap-6">
          {officeLocations.map((office, index) => (
            <div key={office.city} className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex justify-between items-start mb-3">
                <h4 className="text-lg font-semibold text-gray-900">{office.city}</h4>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                  {office.type}
                </span>
              </div>
              <div className="space-y-1 text-sm text-gray-600">
                <p>{office.address}</p>
                <p>{office.location}</p>
                <p>{office.country}</p>
                <p className="text-xs text-gray-500 mt-2">Timezone: {office.timezone}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* FAQ Link */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.8 }}
        className="bg-gray-50 rounded-xl p-6 border border-gray-200 text-center"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Looking for Quick Answers?
        </h3>
        <p className="text-gray-600 mb-4">
          Check our FAQ section for instant answers to common questions.
        </p>
        <Link 
          href="/#faq" 
          className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
        >
          <span>Visit FAQ Section</span>
          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </motion.div>
    </ComplianceLayout>
  )
}