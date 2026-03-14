import { describe, test, expect, vi, beforeEach } from 'vitest';
import { extractArticle } from '@/lib/extractor';

// 1. Mock WXT globals BEFORE importing the script using vi.hoisted
const { capturedContentScriptFn } = vi.hoisted(() => {
  const fn = vi.fn();
  (globalThis as any).defineContentScript = vi.fn((config: any) => {
    fn.mockImplementation(config.main);
    return config;
  });
  return { capturedContentScriptFn: fn };
});

// 2. Mock internal modules
vi.mock('@/lib/extractor', () => ({
  extractArticle: vi.fn(),
}));

// Mock wxt/browser to use the global browser mock from setup.ts
vi.mock('wxt/browser', () => ({
  browser: (globalThis as any).browser,
}));

// Import the content script
import '../content';

describe('content.ts wiring', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('registers message listener on startup', () => {
    const mainFn = capturedContentScriptFn.getMockImplementation()!;
    mainFn();

    expect(browser.runtime.onMessage.addListener).toHaveBeenCalled();
  });

  test('handles EXTRACT_ARTICLE and sends back the result', () => {
    const mainFn = capturedContentScriptFn.getMockImplementation()!;
    mainFn();

    const mockResult = { title: 'Test', content: '# Test', url: 'https://test.com' };
    vi.mocked(extractArticle).mockReturnValue(mockResult);

    const addListenerMock = vi.mocked(browser.runtime.onMessage.addListener);
    const callback = addListenerMock.mock.calls[0][0];
    
    const sendResponse = vi.fn();
    const message = { type: 'EXTRACT_ARTICLE', payload: null };
    
    callback(message, {}, sendResponse);
    
    expect(extractArticle).toHaveBeenCalled();
    expect(sendResponse).toHaveBeenCalledWith({
      type: 'ARTICLE_EXTRACTED',
      payload: mockResult,
    });
  });

  test('handles extraction failure', () => {
    const mainFn = capturedContentScriptFn.getMockImplementation()!;
    mainFn();

    vi.mocked(extractArticle).mockReturnValue(null);

    const addListenerMock = vi.mocked(browser.runtime.onMessage.addListener);
    const callback = addListenerMock.mock.calls[0][0];
    
    const sendResponse = vi.fn();
    const message = { type: 'EXTRACT_ARTICLE', payload: null };
    
    callback(message, {}, sendResponse);
    
    expect(sendResponse).toHaveBeenCalledWith({
      type: 'ARTICLE_EXTRACTED',
      payload: null,
    });
  });

  test('ignores other message types', () => {
    const mainFn = capturedContentScriptFn.getMockImplementation()!;
    mainFn();

    const addListenerMock = vi.mocked(browser.runtime.onMessage.addListener);
    const callback = addListenerMock.mock.calls[0][0];
    
    const sendResponse = vi.fn();
    const message = { type: 'OTHER_MESSAGE', payload: null } as any;
    
    callback(message, {}, sendResponse);
    
    expect(extractArticle).not.toHaveBeenCalled();
    expect(sendResponse).not.toHaveBeenCalled();
  });
});
