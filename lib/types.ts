// === Data Entities ===

/**
 * A page visit record with URL as the unique key.
 * Multiple visits to the same URL are aggregated into one record.
 */
export interface PageRecord {
  /** Unique identifier, format: pr_<ts36>_<rand> */
  id: string;
  /** Page URL (indexed uniquely) */
  url: string;
  /** Page title (from the most recent visit's tab.title) */
  title: string;
  /** Website domain, e.g., "x.com". Redundant storage for site-based grouping queries */
  domain: string;
  /** First visit time (Unix timestamp in milliseconds) */
  firstSeenAt: number;
  /** Most recent visit time (Unix timestamp in milliseconds) */
  lastSeenAt: number;
  /** Total visit count */
  visitCount: number;
}

/**
 * A specific page visit entry.
 * Generated every time a page is loaded.
 */
export interface VisitEntry {
  /** Unique identifier, format: vl_<ts36>_<rand> */
  id: string;
  /** ID of the associated PageRecord */
  pageRecordId: string;
  /** Page URL (redundant storage for easy sharded queries) */
  url: string;
  /** Website domain */
  domain: string;
  /** Visit time (Unix timestamp in milliseconds) */
  visitedAt: number;
}

/**
 * A snapshot of a currently open tab.
 * In-memory only data, not persisted.
 */
export interface TabSnapshot {
  /** Chrome Tab ID (runtime identifier, invalid after tab closes) */
  tabId: number;
  /** Page URL */
  url: string;
  /** Page title */
  title: string;
  /** Website domain */
  domain: string;
  /** Time the tab was opened (Unix timestamp in milliseconds) */
  openedAt: number;
}

/**
 * Metadata index of a saved article.
 * Article content is stored directly in a local Markdown file.
 */
export interface SavedArticleMeta {
  /** Unique identifier, format: sa_<ts36>_<rand> */
  id: string;
  /** Original page URL */
  url: string;
  /** Page title (from document.title or Readability extraction) */
  title: string;
  /** Save time (Unix timestamp in milliseconds) */
  savedAt: number;
  /** Local filename on disk (relative to save root), e.g., "2026-02-28_some-title.md" */
  fileName: string;
}

/**
 * User configurable preferences.
 */
export interface UserSettings {
  /** Whether automatic history recording is enabled, default true */
  historyEnabled: boolean;
  /** List of domains to exclude from history recording */
  historyExcludedDomains: string[];
  /** Subdirectory name for saving files (under browser downloads), default "octokit" */
  saveDirectoryName: string;
}

// === Defaults ===

export const DEFAULT_USER_SETTINGS: UserSettings = {
  historyEnabled: true,
  historyExcludedDomains: [],
  saveDirectoryName: 'octokit',
};

// === Message Protocol ===

export type SaveResult =
  | { success: true; title: string; fileName: string }
  | { success: false; error: string };

export interface GetPagesQuery {
  limit: number;
  offset: number;
  query?: string;
  domain?: string;
}

export interface PagesResult {
  records: PageRecord[];
  total: number;
}

/** Raw data returned by Content Script after page extraction */
export interface ExtractedContent {
  /** Page URL */
  url: string;
  /** Article title */
  title: string;
  /** Article body (Markdown format) */
  content: string;
}

/**
 * All message types for cross-component communication.
 * All passed via browser.runtime.sendMessage / onMessage.
 */
export type Message =
  // Article saving flow
  | { type: 'SAVE_CURRENT_PAGE'; payload: null }
  | { type: 'SAVE_RESULT'; payload: SaveResult }
  | { type: 'EXTRACT_ARTICLE'; payload: null }
  | { type: 'ARTICLE_EXTRACTED'; payload: ExtractedContent }
  // Data queries
  | { type: 'GET_PAGES'; payload: GetPagesQuery }
  | { type: 'PAGES_RESULT'; payload: PagesResult }
  // Settings management
  | { type: 'GET_SETTINGS'; payload: null }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<UserSettings> }
  | { type: 'SETTINGS_RESULT'; payload: UserSettings };
