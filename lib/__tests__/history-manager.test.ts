import { describe, test, expect, beforeEach, vi } from 'vitest';
import { HistoryManager } from '../history-manager';
import { TabTracker } from '../tab-tracker';
import { createStorage, type StorageBackend } from '../storage';
import { DEFAULT_USER_SETTINGS } from '../types';

// Mock StorageBackend
function createMockBackend(): StorageBackend {
  const data = new Map<string, any>();
  return {
    get: async (keys) => {
      const result: Record<string, any> = {};
      const keyList = Array.isArray(keys) ? keys : keys === null ? Array.from(data.keys()) : [keys];
      for (const k of keyList) {
        if (data.has(k)) result[k] = data.get(k);
      }
      return result;
    },
    set: async (items) => {
      for (const [k, v] of Object.entries(items)) data.set(k, v);
    },
  };
}

describe('HistoryManager', () => {
  let manager: HistoryManager;
  let tracker: TabTracker;
  let storage: ReturnType<typeof createStorage>;

  beforeEach(async () => {
    tracker = new TabTracker();
    storage = createStorage(createMockBackend());
    manager = new HistoryManager(storage, tracker);
    await manager.init();
  });

  describe('shouldRecord (filtering logic)', () => {
    test('regular URL should be recorded', () => {
      expect(manager.shouldRecord('https://github.com', {})).toBe(true);
    });

    test('do not record in incognito mode', () => {
      expect(manager.shouldRecord('https://github.com', { incognito: true })).toBe(false);
    });

    test('do not record special protocols', () => {
      expect(manager.shouldRecord('chrome://settings', {})).toBe(false);
      expect(manager.shouldRecord('about:blank', {})).toBe(false);
      expect(manager.shouldRecord('edge://history', {})).toBe(false);
    });

    test('do not record excluded domains', async () => {
      await manager.handleMessage({
        type: 'UPDATE_SETTINGS',
        payload: { historyExcludedDomains: ['example.com'] },
      });
      expect(manager.shouldRecord('https://example.com/page', {})).toBe(false);
      expect(manager.shouldRecord('https://google.com', {})).toBe(true);
    });

    test('do not record when global switch is off', async () => {
      await manager.handleMessage({
        type: 'UPDATE_SETTINGS',
        payload: { historyEnabled: false },
      });
      expect(manager.shouldRecord('https://github.com', {})).toBe(false);
    });
  });

  describe('handleTabUpdate (recording logic)', () => {
    test('writes to storage correctly on complete', async () => {
      const upsertSpy = vi.spyOn(storage, 'upsertPageRecord');
      const addVisitSpy = vi.spyOn(storage, 'addVisit');

      // Simulate Tab open
      tracker.trackOpen(1);

      await manager.handleTabUpdate(1, { status: 'complete' }, {
        url: 'https://test.com',
        title: 'Test Title'
      });

      expect(upsertSpy).toHaveBeenCalledWith('https://test.com', 'Test Title', 'test.com');
      expect(addVisitSpy).toHaveBeenCalled();
      
      const snap = tracker.get(1);
      expect(snap?.url).toBe('https://test.com');
      expect(snap?.domain).toBe('test.com');
    });

    test('no write during loading state', async () => {
      const upsertSpy = vi.spyOn(storage, 'upsertPageRecord');
      await manager.handleTabUpdate(1, { status: 'loading' }, {
        url: 'https://test.com',
        title: 'Test'
      });
      expect(upsertSpy).not.toHaveBeenCalled();
    });

    test('no write when filtering rule matches', async () => {
      const upsertSpy = vi.spyOn(storage, 'upsertPageRecord');
      await manager.handleTabUpdate(1, { status: 'complete' }, {
        url: 'chrome://extensions',
        title: 'Extensions'
      });
      expect(upsertSpy).not.toHaveBeenCalled();
    });
  });

  describe('handleMessage (message handling)', () => {
    test('GET_SETTINGS returns current settings', async () => {
      const settings = await manager.handleMessage({ type: 'GET_SETTINGS', payload: null });
      expect(settings).toEqual(DEFAULT_USER_SETTINGS);
    });

    test('UPDATE_SETTINGS updates settings and refreshes cache', async () => {
      const payload = { historyEnabled: false };
      await manager.handleMessage({ type: 'UPDATE_SETTINGS', payload });
      
      const settings = await manager.handleMessage({ type: 'GET_SETTINGS', payload: null });
      expect(settings.historyEnabled).toBe(false);
      
      // Verify shouldRecord takes effect immediately
      expect(manager.shouldRecord('https://a.com', {})).toBe(false);
    });
  });
});
