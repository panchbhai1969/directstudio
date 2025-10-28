'use client'

import ComplianceLayout, { 
  ComplianceSection, 
  ComplianceParagraph,
  ComplianceList,
  ComplianceHighlight,
  ComplianceContact 
} from '@/components/compliance/ComplianceLayout'

export default function CookiePolicyPage() {
  return (
    <ComplianceLayout
      title="Cookie Policy"
      description="Understand how Direct Studio uses cookies and similar technologies to enhance your experience."
      lastUpdated="January 29, 2025"
      icon="🍪"
    >
      <ComplianceSection title="What Are Cookies" index={0}>
        <ComplianceParagraph>
          Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience by remembering your preferences, analyzing how you use our service, and enabling certain features.
        </ComplianceParagraph>
        <ComplianceParagraph>
          We also use similar technologies like local storage, session storage, and pixel tags for similar purposes.
        </ComplianceParagraph>
      </ComplianceSection>

      <ComplianceSection title="Types of Cookies We Use" index={1}>
        <ComplianceParagraph>
          <strong>Essential Cookies:</strong> Required for the operation of our service
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Authentication: Keep you signed in to your account',
            'Security: Protect against unauthorized access and fraud',
            'Session Management: Maintain your session state',
            'Load Balancing: Ensure optimal performance'
          ]}
        />
        
        <ComplianceParagraph>
          <strong>Functional Cookies:</strong> Enhance your experience
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Preferences: Remember your settings and choices',
            'Language: Display content in your preferred language',
            'Recent Projects: Quick access to your recent recordings',
            'UI State: Remember sidebar positions and view preferences'
          ]}
        />
        
        <ComplianceParagraph>
          <strong>Analytics Cookies:</strong> Help us understand usage patterns
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Usage Analytics: Track features and tools you use most',
            'Performance Metrics: Monitor loading times and errors',
            'User Journey: Understand how you navigate our service',
            'A/B Testing: Optimize features based on user behavior'
          ]}
        />
      </ComplianceSection>

      <ComplianceHighlight title="Your Privacy Matters" type="info">
        <ComplianceParagraph>
          We do not use cookies to track your browsing activity on other websites, and we never sell cookie data to third parties. All analytics data is anonymized and used solely to improve Direct Studio.
        </ComplianceParagraph>
      </ComplianceHighlight>

      <ComplianceSection title="Third-Party Cookies" index={2}>
        <ComplianceParagraph>
          Some third-party services we integrate may set their own cookies:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Payment Processors: For secure payment handling',
            'Customer Support: To provide help desk functionality',
            'Content Delivery Networks: For faster content delivery',
            'Video Players: For embedded tutorial videos'
          ]}
        />
        <ComplianceParagraph>
          We carefully select our partners and require them to comply with privacy standards. However, we recommend reviewing their privacy policies for more information.
        </ComplianceParagraph>
      </ComplianceSection>

      <ComplianceSection title="Local Storage and Session Storage" index={3}>
        <ComplianceParagraph>
          In addition to cookies, we use browser storage technologies:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Local Storage: Stores preferences and draft recordings locally',
            'Session Storage: Maintains temporary data during your session',
            'IndexedDB: Caches recording data for offline editing',
            'WebSQL: Legacy storage for older browser support'
          ]}
        />
        <ComplianceParagraph>
          This data is stored locally on your device and is not transmitted to our servers unless you explicitly save or export your work.
        </ComplianceParagraph>
      </ComplianceSection>

      <ComplianceSection title="Managing Cookies" index={4}>
        <ComplianceParagraph>
          You have several options for managing cookies:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Browser Settings: Most browsers allow you to block or delete cookies',
            'Cookie Preferences: Use our cookie consent banner to manage preferences',
            'Opt-Out Tools: Use industry opt-out tools for analytics cookies',
            'Do Not Track: We respect Do Not Track browser signals'
          ]}
        />
        <ComplianceHighlight title="Important" type="warning">
          <ComplianceParagraph>
            Disabling essential cookies may prevent you from using certain features of Direct Studio, including signing in to your account and accessing your recordings.
          </ComplianceParagraph>
        </ComplianceHighlight>
      </ComplianceSection>

      <ComplianceSection title="Cookie Duration" index={5}>
        <ComplianceParagraph>
          Our cookies have different lifespans depending on their purpose:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Session Cookies: Deleted when you close your browser',
            'Persistent Cookies: Remain for a specified period (usually 30-365 days)',
            'Authentication Cookies: Valid for 30 days or until you sign out',
            'Preference Cookies: Stored for 1 year'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="Updates to This Policy" index={6}>
        <ComplianceParagraph>
          We may update this Cookie Policy from time to time to reflect changes in our practices or for legal reasons. We will notify you of any significant changes by displaying a notice on our website or sending you an email.
        </ComplianceParagraph>
        <ComplianceParagraph>
          Your continued use of Direct Studio after we make changes indicates your acceptance of the updated policy.
        </ComplianceParagraph>
      </ComplianceSection>

      <ComplianceSection title="Your Rights" index={7}>
        <ComplianceParagraph>
          Depending on your location, you may have specific rights regarding cookies:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Right to be informed about our cookie usage',
            'Right to withdraw consent for non-essential cookies',
            'Right to access information about cookies we\'ve set',
            'Right to request deletion of cookie data'
          ]}
        />
      </ComplianceSection>

      <ComplianceContact
        title="Cookie Questions?"
        description="If you have questions about our use of cookies or want to exercise your rights:"
        email="support@directstudio.io"
      />
    </ComplianceLayout>
  )
}