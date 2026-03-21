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
 * 存储层抽象接口。
 * 第一版实现: ChromeStorageAdapter (chrome.storage.local)
 * 后续可替换为: HttpStorageAdapter (本地 HTTP 服务)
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
 * 最小化的 storage.local 接口。
 * 兼容 chrome.storage.local 和 browser.storage.local (WXT)。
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
    const result = await this.backend.get(key);
    return result[key] as T | undefined;
  }

  private async write(key: string, value: any): Promise<void> {
    await this.backend.set({ [key]: value });
  }

  /**
   * 获取当月的 VisitEntry 存储键名。
   */
  private getVisitShardKey(date?: Date): string {
    const d = date ?? new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `visits_${year}_${month}`;
  }

  /**
   * 读取分片索引列表。
   */
  private async getVisitShardIndex(): Promise<string[]> {
    return (await this.read<string[]>(KEYS.VISITS_INDEX)) ?? [];
  }

  /**
   * 注册一个新的分片键到索引中。
   */
  private async registerVisitShard(shardKey: string): Promise<void> {
    const index = await this.getVisitShardIndex();
    if (!index.includes(shardKey)) {
      index.unshift(shardKey); // 最新的在前
      await this.write(KEYS.VISITS_INDEX, index);
    }
  }

  // --- PageRecord ---

  async getPageRecords(query?: GetPagesQuery): Promise<PagesResult> {
    let records = (await this.read<PageRecord[]>(KEYS.PAGE_RECORDS)) ?? [];

    // 按 domain 过滤
    if (query?.domain) {
      records = records.filter((r) => r.domain === query.domain);
    }

    // 按关键词搜索（匹配 title 或 url，大小写不敏感）
    if (query?.query) {
      const q = query.query.toLowerCase();
      records = records.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.url.toLowerCase().includes(q)
      );
    }

    // 排序：按 lastSeenAt 倒序
    records.sort((a, b) => b.lastSeenAt - a.lastSeenAt);

    const total = records.length;

    // 分页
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

    // 读取所有分片（可以优化为只读取相关月份的分片）
    for (const shardKey of index) {
      const shard = (await this.read<VisitEntry[]>(shardKey)) ?? [];
      allVisits = allVisits.concat(shard);
    }

    // 按时间范围过滤
    if (filter.since != null) {
      allVisits = allVisits.filter((v) => v.visitedAt >= filter.since!);
    }
    if (filter.until != null) {
      allVisits = allVisits.filter((v) => v.visitedAt <= filter.until!);
    }

    // 按 domain 过滤
    if (filter.domain) {
      allVisits = allVisits.filter((v) => v.domain === filter.domain);
    }

    // 按时间倒序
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
 * 创建存储适配器实例。
 *
 * @param backend - 存储后端（chrome.storage.local / browser.storage.local / mock）
 *                  在扩展运行时中传入 `browser.storage.local`（from 'wxt/browser'）
 *                  在测试中传入 mock backend
 */
export function createStorage(backend: StorageBackend): StorageAdapter {
  return new ChromeStorageAdapter(backend);
}

