import { describe, test, expect, beforeEach } from 'vitest';
import { createStorage, type StorageBackend, type StorageAdapter } from '../storage';

// === In-memory mock StorageBackend ===

function createMockBackend(): StorageBackend {
  const data = new Map<string, any>();
  return {
    get: async (keys: string | string[] | null) => {
      const result: Record<string, any> = {};
      if (keys === null) {
        for (const [k, v] of data) result[k] = v;
      } else {
        const keyList = Array.isArray(keys) ? keys : [keys];
        for (const k of keyList) {
          if (data.has(k)) result[k] = data.get(k);
        }
      }
      return result;
    },
    set: async (items: Record<string, any>) => {
      for (const [k, v] of Object.entries(items)) {
        data.set(k, v);
      }
    },
  };
}

let storage: StorageAdapter;

beforeEach(() => {
  storage = createStorage(createMockBackend());
});

describe('ChromeStorageAdapter — PageRecord', () => {
  test('upsertPageRecord: creates new record for new URL', async () => {
    const record = await storage.upsertPageRecord(
      'https://example.com', 'Example', 'example.com'
    );
    expect(record.id).toMatch(/^pr_/);
    expect(record.url).toBe('https://example.com');
    expect(record.title).toBe('Example');
    expect(record.domain).toBe('example.com');
    expect(record.visitCount).toBe(1);
    expect(record.firstSeenAt).toBeGreaterThan(0);
    expect(record.lastSeenAt).toBe(record.firstSeenAt);
  });

  test('upsertPageRecord: updates count and title for existing URL', async () => {
    await storage.upsertPageRecord('https://example.com', 'Old Title', 'example.com');
    await new Promise((r) => setTimeout(r, 5));
    const updated = await storage.upsertPageRecord(
      'https://example.com', 'New Title', 'example.com'
    );
    expect(updated.visitCount).toBe(2);
    expect(updated.title).toBe('New Title');
    expect(updated.lastSeenAt).toBeGreaterThan(updated.firstSeenAt);
  });

  test('getPageRecords: sorted by lastSeenAt descending', async () => {
    await storage.upsertPageRecord('https://a.com', 'A', 'a.com');
    await new Promise((r) => setTimeout(r, 5));
    await storage.upsertPageRecord('https://b.com', 'B', 'b.com');

    const result = await storage.getPageRecords({ limit: 10, offset: 0 });
    expect(result.records).toHaveLength(2);
    expect(result.records[0].url).toBe('https://b.com');
    expect(result.total).toBe(2);
  });

  test('getPageRecords: domain filtering', async () => {
    await storage.upsertPageRecord('https://a.com/1', 'A1', 'a.com');
    await storage.upsertPageRecord('https://b.com/1', 'B1', 'b.com');

    const result = await storage.getPageRecords({
      limit: 10, offset: 0, domain: 'a.com',
    });
    expect(result.records).toHaveLength(1);
    expect(result.records[0].domain).toBe('a.com');
  });

  test('getPageRecords: query keyword search (matches title or url)', async () => {
    await storage.upsertPageRecord('https://github.com/repo', 'GitHub Repo', 'github.com');
    await storage.upsertPageRecord('https://example.com/page', 'Example Page', 'example.com');

    const result = await storage.getPageRecords({
      limit: 10, offset: 0, query: 'github',
    });
    expect(result.records).toHaveLength(1);
    expect(result.records[0].title).toBe('GitHub Repo');
  });

  test('getPageRecords: pagination with limit + offset', async () => {
    for (let i = 0; i < 5; i++) {
      await storage.upsertPageRecord(`https://site${i}.com`, `Site ${i}`, `site${i}.com`);
    }
    const page1 = await storage.getPageRecords({ limit: 2, offset: 0 });
    const page2 = await storage.getPageRecords({ limit: 2, offset: 2 });

    expect(page1.records).toHaveLength(2);
    expect(page2.records).toHaveLength(2);
    expect(page1.total).toBe(5);
    expect(page1.records[0].url).not.toBe(page2.records[0].url);
  });
});

describe('ChromeStorageAdapter — VisitEntry', () => {
  test('addVisit: writes to the correct monthly shard', async () => {
    const entry = await storage.addVisit({
      pageRecordId: 'pr_test_abc123',
      url: 'https://example.com',
      domain: 'example.com',
      visitedAt: Date.now(),
    });
    expect(entry.id).toMatch(/^vl_/);
    expect(entry.url).toBe('https://example.com');
  });

  test('getVisits: returns all records', async () => {
    await storage.addVisit({
      pageRecordId: 'pr_1', url: 'https://a.com',
      domain: 'a.com', visitedAt: Date.now(),
    });
    await storage.addVisit({
      pageRecordId: 'pr_2', url: 'https://b.com',
      domain: 'b.com', visitedAt: Date.now(),
    });

    const visits = await storage.getVisits({});
    expect(visits).toHaveLength(2);
  });

  test('getVisits: domain filtering', async () => {
    await storage.addVisit({
      pageRecordId: 'pr_1', url: 'https://a.com',
      domain: 'a.com', visitedAt: Date.now(),
    });
    await storage.addVisit({
      pageRecordId: 'pr_2', url: 'https://b.com',
      domain: 'b.com', visitedAt: Date.now(),
    });

    const visits = await storage.getVisits({ domain: 'a.com' });
    expect(visits).toHaveLength(1);
    expect(visits[0].domain).toBe('a.com');
  });

  test('getVisits: time range filtering', async () => {
    const now = Date.now();
    await storage.addVisit({
      pageRecordId: 'pr_1', url: 'https://a.com',
      domain: 'a.com', visitedAt: now - 100000,
    });
    await storage.addVisit({
      pageRecordId: 'pr_2', url: 'https://b.com',
      domain: 'b.com', visitedAt: now,
    });

    const visits = await storage.getVisits({ since: now - 50000 });
    expect(visits).toHaveLength(1);
    expect(visits[0].url).toBe('https://b.com');
  });
});

describe('ChromeStorageAdapter — SavedArticleMeta', () => {
  test('addSavedArticle + getSavedArticles', async () => {
    const meta = await storage.addSavedArticle({
      url: 'https://example.com/article',
      title: 'Test Article',
      savedAt: Date.now(),
      fileName: '2026-03-14_test-article.md',
    });
    expect(meta.id).toMatch(/^sa_/);

    const articles = await storage.getSavedArticles();
    expect(articles).toHaveLength(1);
    expect(articles[0].title).toBe('Test Article');
  });
});

describe('ChromeStorageAdapter — UserSettings', () => {
  test('getSettings: returns defaults when no data', async () => {
    const settings = await storage.getSettings();
    expect(settings.historyEnabled).toBe(true);
    expect(settings.historyExcludedDomains).toEqual([]);
    expect(settings.saveDirectoryName).toBe('octokit');
  });

  test('updateSettings: partial update', async () => {
    await storage.updateSettings({ historyEnabled: false });
    const settings = await storage.getSettings();
    expect(settings.historyEnabled).toBe(false);
    expect(settings.saveDirectoryName).toBe('octokit');
  });

  test('updateSettings: appending excluded domains', async () => {
    await storage.updateSettings({ historyExcludedDomains: ['x.com'] });
    const s1 = await storage.getSettings();
    expect(s1.historyExcludedDomains).toEqual(['x.com']);

    await storage.updateSettings({ historyExcludedDomains: ['x.com', 'ads.com'] });
    const s2 = await storage.getSettings();
    expect(s2.historyExcludedDomains).toEqual(['x.com', 'ads.com']);
  });
});
