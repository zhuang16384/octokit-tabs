import { describe, test, expect, beforeEach } from 'vitest';
import { TabTracker } from '../tab-tracker';

describe('TabTracker', () => {
  let tracker: TabTracker;

  beforeEach(() => {
    tracker = new TabTracker();
  });

  test('trackOpen + get: accessible after registration', () => {
    tracker.trackOpen(123);
    const snap = tracker.get(123);
    expect(snap).toBeDefined();
    expect(snap?.tabId).toBe(123);
    expect(snap?.openedAt).toBeGreaterThan(0);
  });

  test('update: updates URL and title', () => {
    tracker.trackOpen(1);
    tracker.update(1, { url: 'https://github.com', title: 'GitHub' });
    const snap = tracker.get(1);
    expect(snap?.url).toBe('https://github.com');
    expect(snap?.title).toBe('GitHub');
    expect(snap?.domain).toBe('github.com');
  });

  test('trackClose: returns snapshot and removes from Map', () => {
    tracker.trackOpen(1);
    const snap = tracker.trackClose(1);
    expect(snap).toBeDefined();
    expect(tracker.get(1)).toBeUndefined();
  });

  test('trackClose: returns undefined for non-existent tabId', () => {
    expect(tracker.trackClose(999)).toBeUndefined();
  });

  test('rebuild: rebuilds state from tabs.query result', () => {
    const mockTabs = [
      { id: 1, url: 'https://a.com', title: 'A' },
      { id: 2, url: 'https://b.com', title: 'B' },
    ] as any[];

    tracker.rebuild(mockTabs);
    expect(tracker.getAll()).toHaveLength(2);
    expect(tracker.get(1)?.url).toBe('https://a.com');
    expect(tracker.get(2)?.url).toBe('https://b.com');
  });

  test('rebuild: skips tabs without an id', () => {
    const mockTabs = [{ url: 'https://a.com' }] as any[];
    tracker.rebuild(mockTabs);
    expect(tracker.getAll()).toHaveLength(0);
  });
});
