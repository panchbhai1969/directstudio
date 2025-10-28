/**
 * Google Ads Conversion Tracking
 * Tracks successful payment conversions for export feature
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

/**
 * Reports a purchase conversion to Google Ads
 * @param transactionId - Optional transaction/payment ID for tracking
 * @param value - Optional transaction value
 * @param currency - Optional currency code (default: 'INR')
 * @returns false to prevent default link behavior if used in onclick
 */
export function reportPurchaseConversion(
  transactionId?: string,
  value?: number,
  currency: string = 'INR'
): boolean {
  try {
    // Check if gtag is available
    if (typeof window !== 'undefined' && window.gtag) {
      // Report conversion event
      window.gtag('event', 'conversion', {
        'send_to': 'AW-17080447116/Ytw2CIH9nqgbEIzhy9A_',
        'transaction_id': transactionId || '',
        'value': value,
        'currency': currency,
      });
      
      console.log('Google Ads conversion tracked:', { transactionId, value, currency });
    } else {
      console.warn('Google Ads conversion tracking not available (gtag not loaded)');
    }
  } catch (error) {
    console.error('Error tracking Google Ads conversion:', error);
  }
  
  return false;
}

/**
 * Initialize Google Ads conversion tracking
 * This is called from GoogleAnalytics component
 */
export function initGoogleAdsConversion(): void {
  // Ensure dataLayer exists
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    
    // Define gtag function if it doesn't exist
    if (!window.gtag) {
      window.gtag = function() {
        window.dataLayer!.push(arguments);
      };
    }
  }
}

/**
 * Check if conversion tracking is available
 */
export function isConversionTrackingAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.gtag === 'function';
}