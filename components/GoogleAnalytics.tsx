'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { initGoogleAdsConversion } from '@/lib/analytics/google-ads-conversion';

const GA_MEASUREMENT_ID = 'G-R5TJHWBVMK';
const GOOGLE_ADS_ID = 'AW-17080447116';

export default function GoogleAnalytics() {
  const [hasConsent, setHasConsent] = useState<boolean | null>(null);

  useEffect(() => {
    // Check initial consent
    const checkConsent = () => {
      const consent = localStorage.getItem('analytics-consent');
      setHasConsent(consent === 'true');
    };

    checkConsent();

    // Listen for consent updates
    const handleConsentUpdate = () => checkConsent();
    window.addEventListener('analytics-consent-updated', handleConsentUpdate);

    return () => {
      window.removeEventListener('analytics-consent-updated', handleConsentUpdate);
    };
  }, []);

  useEffect(() => {
    // Initialize Google Ads conversion tracking when consent is granted
    if (hasConsent) {
      initGoogleAdsConversion();
    }
  }, [hasConsent]);

  // Don't render analytics if no consent
  if (!hasConsent) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
          gtag('config', '${GOOGLE_ADS_ID}');
        `}
      </Script>
    </>
  );
}