import { describe, test, expect, vi, beforeEach } from 'vitest';
import { canInjectContentScript } from '../injection';

describe('canInjectContentScript utility', () => {
  test('returns true for normal https pages', () => {
    expect(canInjectContentScript('https://github.com/octokit')).toBe(true);
    expect(canInjectContentScript('http://example.com')).toBe(true);
  });

  test('returns false for restricted protocols', () => {
    expect(canInjectContentScript('chrome://settings')).toBe(false);
    expect(canInjectContentScript('chrome-extension://abc/popup.html')).toBe(false);
    expect(canInjectContentScript('about:blank')).toBe(false);
    expect(canInjectContentScript('edge://history')).toBe(false);
    expect(canInjectContentScript('moz-extension://def/options.html')).toBe(false);
  });

  test('returns false for Google Web Store', () => {
    expect(canInjectContentScript('https://chrome.google.com/webstore/detail/abc')).toBe(false);
    expect(canInjectContentScript('https://chromewebstore.google.com/item/def')).toBe(false);
  });

  test('returns false for local file files if they look like PDFs', () => {
    // Basic check for .pdf extension
    expect(canInjectContentScript('file:///home/user/doc.pdf')).toBe(false);
    expect(canInjectContentScript('https://example.com/file.pdf')).toBe(false);
  });
});
