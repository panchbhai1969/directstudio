'use client'

import ComplianceLayout, { 
  ComplianceSection, 
  ComplianceParagraph,
  ComplianceList,
  ComplianceHighlight,
  ComplianceContact 
} from '@/components/compliance/ComplianceLayout'

export default function RefundPolicyPage() {
  return (
    <ComplianceLayout
      title="Refund Policy"
      description="Information about our no-refund policy for Direct Studio per-project payments."
      lastUpdated="January 29, 2025"
      icon="💳"
    >
      <ComplianceSection title="No Refund Policy" index={0}>
        <ComplianceParagraph>
          Direct Studio operates on a per-project payment model. Once a project payment is made, it is <strong>final and non-refundable</strong>. This policy is in place because you receive immediate access to all features and can begin creating and exporting your video content instantly upon payment.
        </ComplianceParagraph>
        <ComplianceHighlight title="Important Notice" type="warning">
          <ComplianceParagraph>
            All sales are final. We do not offer refunds, returns, or exchanges for any reason except as outlined in the limited exceptions below.
          </ComplianceParagraph>
        </ComplianceHighlight>
      </ComplianceSection>

      <ComplianceSection title="Why We Don't Offer Refunds" index={1}>
        <ComplianceParagraph>
          Our no-refund policy exists for the following reasons:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Digital Product: Direct Studio is a digital service with instant delivery and immediate access to all features',
            'Per-Project Model: Each payment unlocks full access for a specific project, not a time-based subscription',
            'Immediate Value: You can create, edit, and export unlimited content for your project immediately after payment',
            'No Watermarks: All exports are watermark-free and fully usable from the moment of purchase',
            'Resource Allocation: Computing resources and AI processing are allocated immediately upon purchase'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="Limited Exceptions" index={2}>
        <ComplianceParagraph>
          We may consider refunds only in the following exceptional circumstances:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Billing Errors: Duplicate charges or incorrect billing amounts',
            'Complete Service Failure: The service is completely unavailable for more than 7 consecutive days',
            'Technical Impossibility: Proven technical issues that make the service completely unusable on your system despite our support efforts'
          ]}
        />
        <ComplianceParagraph>
          <strong>Note:</strong> These exceptions are evaluated on a case-by-case basis and require documentation. Approval is not guaranteed.
        </ComplianceParagraph>
      </ComplianceSection>

      <ComplianceSection title="Before You Purchase" index={3}>
        <ComplianceParagraph>
          To ensure Direct Studio meets your needs before purchasing:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Try the free features first to test compatibility with your system',
            'Review our demo videos and documentation',
            'Check system requirements and browser compatibility',
            'Contact support with any questions before purchasing',
            'Understand that payment unlocks features for one project only'
          ]}
        />
        <ComplianceHighlight title="Try Before You Buy" type="info">
          <ComplianceParagraph>
            Direct Studio offers free recording and basic editing features. We strongly recommend testing these features before making a purchase to ensure the software meets your requirements.
          </ComplianceParagraph>
        </ComplianceHighlight>
      </ComplianceSection>

      <ComplianceSection title="What Your Payment Includes" index={4}>
        <ComplianceParagraph>
          When you pay for a Direct Studio project, you receive:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Unlimited exports for your project without watermarks',
            'Access to all AI-powered editing features',
            'Full quality video exports up to 4K resolution',
            'Shareable links for your project',
            'All current and future features for that specific project'
          ]}
        />
        <ComplianceParagraph>
          These benefits are available immediately and permanently for your paid project.
        </ComplianceParagraph>
      </ComplianceSection>

      <ComplianceSection title="Billing Disputes and Chargebacks" index={5}>
        <ComplianceParagraph>
          Before initiating a chargeback with your bank or credit card company:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Contact our support team at support@directstudio.io to resolve any issues',
            'Provide your order number and a description of the problem',
            'Allow 48 hours for our team to investigate and respond',
            'Understand that chargebacks may result in account suspension',
            'Note that disputed accounts cannot create new projects until resolved'
          ]}
        />
        <ComplianceHighlight title="Chargeback Warning" type="warning">
          <ComplianceParagraph>
            Initiating a chargeback without first contacting our support team may result in permanent account termination and loss of access to all projects.
          </ComplianceParagraph>
        </ComplianceHighlight>
      </ComplianceSection>

      <ComplianceSection title="Alternative Solutions" index={6}>
        <ComplianceParagraph>
          While we don't offer refunds, we provide the following alternatives:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Technical Support: Free assistance to resolve any issues you encounter',
            'Feature Requests: We consider all feedback for future updates',
            'Account Credits: In rare cases, we may offer credits for future projects',
            'Extended Access: For technical issues, we may extend your project access',
            'Priority Support: Paid users receive priority technical support'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="European Union Customers" index={7}>
        <ComplianceParagraph>
          For customers in the European Union:
        </ComplianceParagraph>
        <ComplianceList
          items={[
            'Digital content is excluded from the 14-day cooling-off period once download/access begins',
            'By purchasing, you acknowledge immediate access and waive cooling-off rights',
            'Consumer protection laws regarding defective digital content still apply',
            'Contact support for assistance with any quality or functionality issues'
          ]}
        />
      </ComplianceSection>

      <ComplianceSection title="Policy Changes" index={8}>
        <ComplianceParagraph>
          We reserve the right to modify this refund policy at any time. Changes will apply to future purchases only. Your purchase is governed by the refund policy in effect at the time of your transaction.
        </ComplianceParagraph>
        <ComplianceParagraph>
          Last updated: January 29, 2025
        </ComplianceParagraph>
      </ComplianceSection>

      <ComplianceContact
        title="Refund Support"
        description="For refund requests or billing questions:"
        email="support@directstudio.io"
      />
    </ComplianceLayout>
  )
}