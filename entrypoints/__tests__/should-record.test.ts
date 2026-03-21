import { describe, test, expect, beforeEach, vi } from 'vitest';
import { HistoryManager } from '@/lib/history-manager';
import { TabTracker } from '@/lib/tab-tracker';
import { createStorage } from '@/lib/storage';
import { DEFAULT_USER_SETTINGS } from '@/lib/types';

describe('shouldRecord domain filtering', () => {
  let manager: HistoryManager;
  let tracker: TabTracker;

  beforeEach(async () => {
    tracker = new TabTracker();
    // Mock storage with default settings
    const mockBackend = {
      get: vi.fn().mockResolvedValue({ user_settings: DEFAULT_USER_SETTINGS }),
      set: vi.fn().mockResolvedValue(undefined),
    };
    const storage = createStorage(mockBackend);
    manager = new HistoryManager(storage, tracker);
    await manager.init();
  });

  test('normal URL returns true', () => {
    expect(manager.shouldRecord('https://github.com', { incognito: false })).toBe(true);
  });

  test('incognito returns false', () => {
    expect(manager.shouldRecord('https://github.com', { incognito: true })).toBe(false);
  });

  test('system protocols return false', () => {
    expect(manager.shouldRecord('chrome://extensions', {})).toBe(false);
    expect(manager.shouldRecord('about:blank', {})).toBe(false);
    expect(manager.shouldRecord('edge://settings', {})).toBe(false);
  });

  test('excluded domain returns false', async () => {
    // Manually refresh settings to simulate update
    manager.refreshSettings({
      ...DEFAULT_USER_SETTINGS,
      historyExcludedDomains: ['example.com'],
    });
    
    expect(manager.shouldRecord('https://example.com/page', {})).toBe(false);
    expect(manager.shouldRecord('https://sub.example.com/page', {})).toBe(false);
    expect(manager.shouldRecord('https://google.com', {})).toBe(true);
  });

  test('globally disabled history returns false', () => {
    manager.refreshSettings({
      ...DEFAULT_USER_SETTINGS,
      historyEnabled: false,
    });
    expect(manager.shouldRecord('https://github.com', {})).toBe(false);
  });
});
