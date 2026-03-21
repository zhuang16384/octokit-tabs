import { describe, test, expect, vi, beforeEach } from 'vitest';
import { TabTracker } from '@/lib/tab-tracker';
import { HistoryManager } from '@/lib/history-manager';

// 1. Mock WXT globals BEFORE importing the script using vi.hoisted
const { capturedBackgroundFn } = vi.hoisted(() => {
  const fn = vi.fn();
  (globalThis as any).defineBackground = vi.fn((backgroundFn: any) => {
    fn.mockImplementation(backgroundFn);
    return backgroundFn;
  });
  return { capturedBackgroundFn: fn };
});

// 2. Mock internal modules
vi.mock('@/lib/tab-tracker', () => {
  return {
    TabTracker: vi.fn().mockImplementation(function() {
      return {
        trackOpen: vi.fn(),
        trackClose: vi.fn(),
        rebuild: vi.fn(),
      };
    }),
  };
});

vi.mock('@/lib/history-manager', () => {
  return {
    HistoryManager: vi.fn().mockImplementation(function() {
      return {
        init: vi.fn().mockResolvedValue(undefined),
        handleTabUpdate: vi.fn().mockResolvedValue(undefined),
        handleMessage: vi.fn().mockResolvedValue(undefined),
      };
    }),
  };
});

vi.mock('@/lib/storage', () => ({
  storage: {},
}));

// Mock wxt/browser to use the global browser mock from setup.ts
vi.mock('wxt/browser', () => ({
  browser: (globalThis as any).browser,
}));

// Import the background script
import '../background';

describe('background.ts wiring', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('registers event listeners on startup', async () => {
    const backgroundFn = capturedBackgroundFn.getMockImplementation()!;
    backgroundFn();

    expect(browser.tabs.onCreated.addListener).toHaveBeenCalled();
    expect(browser.tabs.onUpdated.addListener).toHaveBeenCalled();
    expect(browser.tabs.onRemoved.addListener).toHaveBeenCalled();
    expect(browser.runtime.onMessage.addListener).toHaveBeenCalled();
    expect(browser.tabs.query).toHaveBeenCalled();
  });

  test('forwards tabs.onCreated to tracker', () => {
    const backgroundFn = capturedBackgroundFn.getMockImplementation()!;
    backgroundFn();

    const trackerInstance = vi.mocked(TabTracker).mock.results[0].value;

    const addListenerMock = vi.mocked(browser.tabs.onCreated.addListener);
    const callback = addListenerMock.mock.calls[0][0];
    
    callback({ id: 123 } as any);
    expect(trackerInstance.trackOpen).toHaveBeenCalledWith(123);
  });

  test('forwards tabs.onUpdated to HistoryManager', async () => {
    const backgroundFn = capturedBackgroundFn.getMockImplementation()!;
    backgroundFn();

    const managerInstance = vi.mocked(HistoryManager).mock.results[0].value;

    const addListenerMock = vi.mocked(browser.tabs.onUpdated.addListener);
    const callback = addListenerMock.mock.calls[0][0];
    
    const changeInfo = { status: 'complete' } as any;
    const tab = { url: 'https://example.com' } as any;
    await callback(1, changeInfo, tab);
    
    expect(managerInstance.handleTabUpdate).toHaveBeenCalledWith(1, changeInfo, tab);
  });

  test('forwards runtime.onMessage to HistoryManager', async () => {
    const backgroundFn = capturedBackgroundFn.getMockImplementation()!;
    backgroundFn();

    const managerInstance = vi.mocked(HistoryManager).mock.results[0].value;

    const addListenerMock = vi.mocked(browser.runtime.onMessage.addListener);
    const callback = addListenerMock.mock.calls[0][0];
    
    const message = { type: 'GET_PAGES', payload: {} } as any;
    const sendResponse = vi.fn();
    
    callback(message, {}, sendResponse);
    
    expect(managerInstance.handleMessage).toHaveBeenCalledWith(message);
    
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(sendResponse).toHaveBeenCalled();
  });
});
