'use client';

import { useState, useEffect } from 'react';
import { X, Cookie } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GoogleAnalytics from './GoogleAnalytics';

// EU countries + UK
const EU_UK_COUNTRIES = [
  'GB', // United Kingdom
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 
  'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 
  'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'
];

export default function CookieConsentBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasConsent, setHasConsent] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if consent already given
    const consent = localStorage.getItem('analytics-consent');
    if (consent !== null) {
      setHasConsent(consent === 'true');
      setIsLoading(false);
      return;
    }

    // Check user location
    fetch('/api/geolocation/check')
      .then(res => res.json())
      .then(data => {
        const isEuUk = EU_UK_COUNTRIES.includes(data.countryCode);
        if (isEuUk) {
          setShowBanner(true);
          setHasConsent(false);
        } else {
          // Non-EU/UK users get analytics by default
          localStorage.setItem('analytics-consent', 'true');
          setHasConsent(true);
          window.dispatchEvent(new Event('analytics-consent-updated'));
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to check location:', err);
        // Default to not showing banner on error
        setHasConsent(true);
        setIsLoading(false);
      });
  }, []);

  const handleAccept = () => {
    localStorage.setItem('analytics-consent', 'true');
    setHasConsent(true);
    window.dispatchEvent(new Event('analytics-consent-updated'));
    setShowBanner(false);
  };

  const handleReject = () => {
    localStorage.setItem('analytics-consent', 'false');
    setHasConsent(false);
    window.dispatchEvent(new Event('analytics-consent-updated'));
    setShowBanner(false);
  };

  // Log analytics state in development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && hasConsent) {
      console.log('📊 Google Analytics would be loaded (disabled in development)');
    }
  }, [hasConsent]);

  return (
    <>
      {/* Render Google Analytics if consent is given and not in development */}
      {hasConsent && process.env.NODE_ENV !== 'development' && <GoogleAnalytics />}
      
      {/* Show banner only if needed */}
      {!isLoading && showBanner && (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white border-t border-gray-200 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Cookie className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-gray-700">
            <p className="font-medium mb-1">We use cookies for analytics</p>
            <p className="text-gray-600">
              We use Google Analytics to understand how you use our site and improve your experience. 
              You can choose to accept or reject analytics cookies.
              <a href="/compliance/cookies" className="underline ml-1 text-purple-600 hover:text-purple-700">
                Learn more
              </a>
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReject}
            className="text-gray-600 hover:text-gray-900"
          >
            Reject
          </Button>
          <Button
            size="sm"
            onClick={handleAccept}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            Accept Analytics
          </Button>
          <button
            onClick={() => setShowBanner(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors ml-2"
            aria-label="Close banner"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>
    </div>
      )}
    </>
  );
}