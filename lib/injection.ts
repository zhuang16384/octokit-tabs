/**
 * Safe injection utilities for Browser Extensions.
 */

/**
 * Checks if a content script can be injected into the given URL.
 * Browser extensions are restricted from injecting scripts into:
 * - Internal pages (chrome://, about:, etc.)
 * - Chrome Web Store
 * - PDF views rendered by the browser
 */
export function canInjectContentScript(url: string | undefined): boolean {
  if (!url) return false;

  const restrictedProtocols = [
    'chrome:',
    'about:',
    'chrome-extension:',
    'moz-extension:',
    'edge:',
    'devtools:',
    'view-source:',
  ];

  if (restrictedProtocols.some(p => url.startsWith(p))) {
    return false;
  }

  // Chrome Web Store restriction
  if (url.includes('chrome.google.com/webstore') || url.includes('chromewebstore.google.com')) {
    return false;
  }

  // Basic PDF detection (browser PDF viewer is often a restricted internal page or has limited API)
  if (url.toLowerCase().endsWith('.pdf')) {
    return false;
  }

  return true;
}
