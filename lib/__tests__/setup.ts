import { vi, afterEach } from 'vitest';

/**
 * Mock WebExtension browser API.
 * Used to run code involving browser.runtime / browser.tabs in Vitest environment.
 */
const browserMock = {
  runtime: {
    sendMessage: vi.fn(),
    onMessage: {
      addListener: vi.fn(),
      removeListener: vi.fn(),
    },
    openOptionsPage: vi.fn(),
  },
  tabs: {
    query: vi.fn(),
    create: vi.fn(),
    onCreated: { addListener: vi.fn() },
    onUpdated: { addListener: vi.fn() },
    onRemoved: { addListener: vi.fn() },
  },
  storage: {
    local: {
      get: vi.fn(),
      set: vi.fn(),
    },
  },
};

// Inject mock into global variables
(globalThis as any).browser = browserMock;
(globalThis as any).chrome = browserMock; // Compatible with some chrome references

// Set navigator.language to en-US for consistent date formatting in tests
Object.defineProperty(navigator, 'language', {
  value: 'en-US',
  configurable: true,
});

// Global cleanup logic
afterEach(() => {
  vi.clearAllMocks();
});
