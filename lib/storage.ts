import { generateId } from './id';
import type {
  PageRecord,
  VisitEntry,
  SavedArticleMeta,
  UserSettings,
  GetPagesQuery,
  PagesResult,
} from './types';
import { DEFAULT_USER_SETTINGS } from './types';

// === Storage Adapter Interface ===

/**
 * Storage abstraction interface.
 * Phase 1/2 implementation: ChromeStorageAdapter (browser.storage.local)
 * Future implementation: HttpStorageAdapter (Local HTTP service)
 */
export interface StorageAdapter {
  getPageRecords(query?: GetPagesQuery): Promise<PagesResult>;
  upsertPageRecord(url: string, title: string, domain: string): Promise<PageRecord>;

  getVisits(filter: { since?: number; until?: number; domain?: string }): Promise<VisitEntry[]>;
  addVisit(entry: Omit<VisitEntry, 'id'>): Promise<VisitEntry>;

  getSavedArticles(): Promise<SavedArticleMeta[]>;
  addSavedArticle(meta: Omit<SavedArticleMeta, 'id'>): Promise<SavedArticleMeta>;

  getSettings(): Promise<UserSettings>;
  updateSettings(partial: Partial<UserSettings>): Promise<UserSettings>;
}

// === Storage Keys ===

const KEYS = {
  PAGE_RECORDS: 'page_records',
  VISITS_INDEX: 'visits_index',
  SAVED_ARTICLES: 'saved_articles',
  USER_SETTINGS: 'user_settings',
} as const;

// === Storage Backend Interface (for dependency injection) ===

/**
 * Minimal storage.local interface.
 * Compatible with chrome.storage.local and browser.storage.local (WXT).
 */
export interface StorageBackend {
  get(keys: string | string[] | null): Promise<Record<string, any>>;
  set(items: Record<string, any>): Promise<void>;
}

// === ChromeStorageAdapter Implementation ===

class ChromeStorageAdapter implements StorageAdapter {
  private backend: StorageBackend;

  constructor(backend: StorageBackend) {
    this.backend = backend;
  }

  // --- Internal helpers ---

  private async read<T>(key: string): Promise<T | undefined> {
    try {
      const result = await this.backend.get(key);
      return result[key] as T | undefined;
    } catch (err) {
      console.error(`[StorageAdapter] Failed to read key: ${key}`, err);
      return undefined;
    }
  }

  private async write(key: string, value: any): Promise<void> {
    try {
      await this.backend.set({ [key]: value });
    } catch (err) {
      console.error(`[StorageAdapter] Failed to write key: ${key}`, err);
    }
  }

  /**
   * Gets the storage key name for the current month's VisitEntry shard.
   */
  private getVisitShardKey(date?: Date): string {
    const d = date ?? new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `visits_${year}_${month}`;
  }

  /**
   * Reads the list of shard keys.
   */
  private async getVisitShardIndex(): Promise<string[]> {
    return (await this.read<string[]>(KEYS.VISITS_INDEX)) ?? [];
  }

  /**
   * Registers a new shard key in the index.
   */
  private async registerVisitShard(shardKey: string): Promise<void> {
    const index = await this.getVisitShardIndex();
    if (!index.includes(shardKey)) {
      index.unshift(shardKey); // Latest first
      await this.write(KEYS.VISITS_INDEX, index);
    }
  }

  // --- PageRecord ---

  async getPageRecords(query?: GetPagesQuery): Promise<PagesResult> {
    let records = (await this.read<PageRecord[]>(KEYS.PAGE_RECORDS)) ?? [];

    // Filter by domain
    if (query?.domain) {
      records = records.filter((r) => r.domain === query.domain);
    }

    // Keyword search (match title or url, case-insensitive)
    if (query?.query) {
      const q = query.query.toLowerCase();
      records = records.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.url.toLowerCase().includes(q)
      );
    }

    // Sort: by lastSeenAt descending
    records.sort((a, b) => b.lastSeenAt - a.lastSeenAt);

    const total = records.length;

    // Pagination
    const offset = query?.offset ?? 0;
    const limit = query?.limit ?? 50;
    records = records.slice(offset, offset + limit);

    return { records, total };
  }

  async upsertPageRecord(
    url: string,
    title: string,
    domain: string
  ): Promise<PageRecord> {
    const records = (await this.read<PageRecord[]>(KEYS.PAGE_RECORDS)) ?? [];
    const now = Date.now();

    const existing = records.find((r) => r.url === url);

    if (existing) {
      existing.title = title;
      existing.lastSeenAt = now;
      existing.visitCount += 1;
      await this.write(KEYS.PAGE_RECORDS, records);
      return { ...existing };
    }

    const newRecord: PageRecord = {
      id: generateId('pr'),
      url,
      title,
      domain,
      firstSeenAt: now,
      lastSeenAt: now,
      visitCount: 1,
    };
    records.push(newRecord);
    await this.write(KEYS.PAGE_RECORDS, records);
    return { ...newRecord };
  }

  // --- VisitEntry ---

  async addVisit(entry: Omit<VisitEntry, 'id'>): Promise<VisitEntry> {
    const visitDate = new Date(entry.visitedAt);
    const shardKey = this.getVisitShardKey(visitDate);

    const shard = (await this.read<VisitEntry[]>(shardKey)) ?? [];

    const newEntry: VisitEntry = {
      id: generateId('vl'),
      ...entry,
    };
    shard.push(newEntry);

    await this.write(shardKey, shard);
    await this.registerVisitShard(shardKey);

    return { ...newEntry };
  }

  async getVisits(
    filter: { since?: number; until?: number; domain?: string }
  ): Promise<VisitEntry[]> {
    const index = await this.getVisitShardIndex();
    let allVisits: VisitEntry[] = [];

    // Read all shards (can be optimized to only read relevant month's shards)
    for (const shardKey of index) {
      const shard = (await this.read<VisitEntry[]>(shardKey)) ?? [];
      allVisits = allVisits.concat(shard);
    }

    // Filter by time range
    if (filter.since != null) {
      allVisits = allVisits.filter((v) => v.visitedAt >= filter.since!);
    }
    if (filter.until != null) {
      allVisits = allVisits.filter((v) => v.visitedAt <= filter.until!);
    }

    // Filter by domain
    if (filter.domain) {
      allVisits = allVisits.filter((v) => v.domain === filter.domain);
    }

    // Sort by time descending
    allVisits.sort((a, b) => b.visitedAt - a.visitedAt);

    return allVisits;
  }

  // --- SavedArticleMeta ---

  async getSavedArticles(): Promise<SavedArticleMeta[]> {
    return (await this.read<SavedArticleMeta[]>(KEYS.SAVED_ARTICLES)) ?? [];
  }

  async addSavedArticle(
    meta: Omit<SavedArticleMeta, 'id'>
  ): Promise<SavedArticleMeta> {
    const articles =
      (await this.read<SavedArticleMeta[]>(KEYS.SAVED_ARTICLES)) ?? [];

    const newMeta: SavedArticleMeta = {
      id: generateId('sa'),
      ...meta,
    };
    articles.push(newMeta);
    await this.write(KEYS.SAVED_ARTICLES, articles);
    return { ...newMeta };
  }

  // --- UserSettings ---

  async getSettings(): Promise<UserSettings> {
    const stored = await this.read<UserSettings>(KEYS.USER_SETTINGS);
    return stored ?? { ...DEFAULT_USER_SETTINGS };
  }

  async updateSettings(partial: Partial<UserSettings>): Promise<UserSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...partial };
    await this.write(KEYS.USER_SETTINGS, updated);
    return updated;
  }
}

// === Factory ===

/**
 * Creates a storage adapter instance.
 *
 * @param backend - Storage backend (chrome.storage.local / browser.storage.local / mock)
 *                  Pass `browser.storage.local` (from 'wxt/browser') in the extension runtime.
 *                  Pass a mock backend in tests.
 */
export function createStorage(backend: StorageBackend): StorageAdapter {
  return new ChromeStorageAdapter(backend);
}

/**
 * Default storage instance for extension runtime.
 */
export const storage: StorageAdapter = createStorage(
  typeof browser !== 'undefined' ? browser.storage.local : (null as any)
);
