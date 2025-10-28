/**
 * Utility functions for checking and managing companion app installation status
 */

const STORAGE_KEYS = {
  COMPANION_APP_INSTALLED: 'companion_app_installed',
  INSTALLATION_DATE: 'companion_app_installation_date',
  APP_VERSION: 'companion_app_version',
  DOWNLOAD_ATTEMPTED: 'companion_app_download_attempted',
  OS_TYPE: 'companion_app_os_type',
};

export type OSType = 'mac' | 'windows' | 'chrome' | 'other';

/**
 * Detect the user's operating system or Chrome browser
 */
export function detectOS(): OSType {
  if (typeof window === 'undefined') return 'other';

  const platform = window.navigator.platform.toLowerCase();
  const userAgent = window.navigator.userAgent.toLowerCase();

  // Check if running Chrome browser (but not Edge or other Chromium browsers)
  const isChrome = userAgent.includes('chrome') && !userAgent.includes('edg');

  if (platform.includes('mac') || userAgent.includes('mac')) {
    return 'mac';
  } else if (platform.includes('win') || userAgent.includes('win')) {
    return 'windows';
  } else if (isChrome) {
    return 'chrome';
  }

  return 'other';
}

/**
 * Check if the companion app is marked as installed
 */
export function isCompanionAppInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  
  const installed = localStorage.getItem(STORAGE_KEYS.COMPANION_APP_INSTALLED);
  return installed === 'true';
}

/**
 * Mark the companion app as installed
 */
export function markCompanionAppInstalled(version?: string): void {
  if (typeof window === 'undefined') return;
  
  localStorage.setItem(STORAGE_KEYS.COMPANION_APP_INSTALLED, 'true');
  localStorage.setItem(STORAGE_KEYS.INSTALLATION_DATE, new Date().toISOString());
  
  if (version) {
    localStorage.setItem(STORAGE_KEYS.APP_VERSION, version);
  }
  
  const os = detectOS();
  localStorage.setItem(STORAGE_KEYS.OS_TYPE, os);
}

/**
 * Mark that a download was attempted
 */
export function markDownloadAttempted(): void {
  if (typeof window === 'undefined') return;
  
  localStorage.setItem(STORAGE_KEYS.DOWNLOAD_ATTEMPTED, 'true');
}

/**
 * Check if a download was attempted
 */
export function wasDownloadAttempted(): boolean {
  if (typeof window === 'undefined') return false;
  
  return localStorage.getItem(STORAGE_KEYS.DOWNLOAD_ATTEMPTED) === 'true';
}

/**
 * Get installation details
 */
export function getInstallationDetails() {
  if (typeof window === 'undefined') return null;
  
  const installed = isCompanionAppInstalled();
  if (!installed) return null;
  
  return {
    installed,
    date: localStorage.getItem(STORAGE_KEYS.INSTALLATION_DATE),
    version: localStorage.getItem(STORAGE_KEYS.APP_VERSION),
    os: localStorage.getItem(STORAGE_KEYS.OS_TYPE) as OSType,
  };
}

/**
 * Clear installation status (for debugging/testing)
 */
export function clearInstallationStatus(): void {
  if (typeof window === 'undefined') return;
  
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}

/**
 * Check if the OS/platform is supported (Mac, Windows, or Chrome)
 */
export function isOSSupported(): boolean {
  const os = detectOS();
  return os === 'mac' || os === 'windows' || os === 'chrome';
}