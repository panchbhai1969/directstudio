'use client'

import ComplianceLayout, { 
  ComplianceSection, 
  ComplianceParagraph,
  ComplianceList,
  ComplianceHighlight,
  ComplianceContact 
} from '@/components/compliance/ComplianceLayout'

export default function PrivacyPolicyPage() {
  return (
    <ComplianceLayout
      title="Privacy Policy"
      description="Learn how Direct Studio collects, uses, and protects your personal information and recording data."
      lastUpdated="January 29, 2025"
      icon="🔒"
    >
      <ComplianceSection title="Information We Collect" index={0}>
        <ComplianceParagraph>
          We collect information you provide directly to us when you create an account, use our screen recording services, or contact us for support.
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Account Information: Name, email address, username, and password',
            'Recording Data: Screen recordings, audio narrations, and webcam videos you create',
            'Usage Data: Information about features used, recording duration, and editing patterns',
            'Device Information: IP address, browser type, operating system, and device identifiers',
            'Payment Information: Billing details and project payment information (processed securely by our payment provider)'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="Application-Specific Privacy Practices" index={1}>
        <ComplianceParagraph>
          Direct Studio is available as a Chrome Extension, macOS app, and Windows app. Each application follows strict privacy practices and only collects data during active recording sessions.
        </ComplianceParagraph>

        <h3 className="text-lg font-semibold mt-6 mb-3">Chrome Extension</h3>
        <ComplianceParagraph>
          Our Chrome extension records browser tabs with optional microphone audio for creating tutorials and demos. The extension remains completely dormant when not recording.
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Browser Tab Video: Records the visible content of the active browser tab you choose to record',
            'Microphone Audio: Optional recording of your voice narration (only when enabled by you)',
            'Cursor Data: Mouse position coordinates, click events, and cursor types are collected and uploaded via HTTPS to Direct Studio servers for synchronized playback analysis',
            'Local Storage: All video recordings are saved to your Downloads folder on your computer',
            'No Page Content Collection: We do not collect form inputs, passwords, cookies, browsing history, or any personal data from web pages',
            'No Analytics on Content: Analytics are collected only on the extension UI, never on injected webpage content',
            'Inactive When Not Recording: The extension does not collect any data unless you actively start a recording'
          ]}
        />

        <h3 className="text-lg font-semibold mt-6 mb-3">macOS & Windows Apps</h3>
        <ComplianceParagraph>
          Our desktop applications provide powerful screen recording capabilities with local-first processing. You have full control over what gets recorded and uploaded.
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Screen Recording: Capture full screen, specific windows, or custom regions',
            'Audio Recording: Optional microphone and system audio recording (when enabled)',
            'Cursor Tracking: Mouse position and click event data for enhanced playback',
            'Local Processing: All recording and editing happens locally on your device',
            'Local Storage: Recordings are saved to your chosen local folder by default',
            'Optional Cloud Upload: You choose when and what to upload to Direct Studio cloud storage',
            'No Background Collection: Apps do not collect data when not actively recording',
            'Privacy-First: No analysis of recorded content for personal data or sensitive information'
          ]}
        />

        <h3 className="text-lg font-semibold mt-6 mb-3">Common to All Applications</h3>
        <ComplianceList
          items={[
            'HTTPS Encryption: All data transmitted to Direct Studio servers uses HTTPS encryption',
            'No Remote Code: All application code is local - no remote code execution',
            'User Control: You control all uploads and can record locally without any cloud storage',
            'Data Deletion: Delete your recordings and associated cursor data at any time',
            'Transparent Collection: Data is only collected during active recording sessions with your knowledge',
            'No Data Selling: We never sell, trade, or share your recording data with third parties'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="How We Use Your Information" index={2}>
        <ComplianceParagraph>
          We use the information we collect to provide, maintain, and improve Direct Studio's services:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'To provide and deliver the screen recording and editing services you request',
            'To process your project payments and manage your account',
            'To send you technical notices, updates, security alerts, and support messages',
            'To respond to your comments, questions, and customer service requests',
            'To monitor and analyze usage patterns to improve our service',
            'To detect, prevent, and address technical issues and security threats',
            'To provide customer support and resolve technical issues'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="Information Sharing and Disclosure" index={3}>
        <ComplianceParagraph>
          We do not sell, trade, or rent your personal information to third parties. We may share your information in the following situations:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Service Providers: We may share information with trusted third-party service providers who assist in operating our platform (e.g., cloud storage, payment processing)',
            'Legal Requirements: We may disclose information if required by law, court order, or government request',
            'Protection of Rights: To protect the rights, property, or safety of Direct Studio, our users, or others',
            'Business Transfers: In connection with a merger, acquisition, or sale of assets',
            'With Your Consent: We may share information with your explicit consent'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="Data Storage and Security" index={4}>
        <ComplianceParagraph>
          We implement appropriate technical and organizational measures to protect your personal information:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'All data transmission is encrypted using industry-standard SSL/TLS protocols',
            'Recordings are stored securely in encrypted cloud storage',
            'Access to personal information is restricted to authorized personnel only',
            'We regularly monitor our systems for vulnerabilities and attacks',
            'We maintain secure backup systems to prevent data loss',
            'Automatic deletion of temporary files and processing data'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="Your Recording Data" index={5}>
        <ComplianceParagraph>
          Your screen recordings and related content are important to us:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Recordings are private by default and only accessible to you',
            'You retain full ownership of all content you create',
            'Recordings are automatically deleted from our servers 30 days after deletion from your account',
            'Export your recordings at any time in various formats',
            'Share recordings only with your explicit permission via share links',
            'We never use your recordings for training AI models or other purposes without consent'
          ]}
        />
      </ComplianceSection>

      <ComplianceHighlight title="Important Note" type="info">
        <ComplianceParagraph>
          Direct Studio processes your recordings locally in your browser whenever possible to minimize data transfer and enhance privacy. Only final exports and saved projects are uploaded to our secure servers.
        </ComplianceParagraph>
      </ComplianceHighlight>

      <ComplianceSection title="Cookies and Tracking Technologies" index={6}>
        <ComplianceParagraph>
          We use cookies and similar tracking technologies to enhance your experience:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Essential cookies for authentication and security',
            'Preference cookies to remember your settings',
            'Analytics cookies to understand usage patterns',
            'Performance cookies to optimize service delivery',
            'You can control cookies through your browser settings'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="Your Rights and Choices" index={7}>
        <ComplianceParagraph>
          You have several rights regarding your personal information:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Access: Request a copy of your personal information',
            'Correction: Update or correct inaccurate information',
            'Deletion: Request deletion of your account and associated data',
            'Portability: Export your data in a machine-readable format',
            'Opt-out: Unsubscribe from marketing communications',
            'Restriction: Request limited processing of your data'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="Children\'s Privacy" index={8}>
        <ComplianceParagraph>
          Direct Studio is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has provided us with personal information, please contact us immediately.
        </ComplianceParagraph>
      </ComplianceSection>

      <ComplianceSection title="Changes to This Policy" index={9}>
        <ComplianceParagraph>
          We may update this Privacy Policy from time to time to reflect changes in our practices or for legal, operational, or regulatory reasons. We will notify you of any material changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
        </ComplianceParagraph>
      </ComplianceSection>

      <ComplianceContact
        title="Contact Us About Privacy"
        description="If you have any questions about this Privacy Policy or our data practices, please contact our privacy team:"
        email="support@directstudio.io"
      />
    </ComplianceLayout>
  )
}