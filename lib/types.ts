// === Data Entities ===

/**
 * 一条以 URL 为唯一键的页面访问记录。
 * 同一 URL 的多次访问被聚合到一条记录中。
 */
export interface PageRecord {
  /** 唯一标识符，格式：pr_<ts36>_<rand> */
  id: string;
  /** 页面 URL（建立唯一索引） */
  url: string;
  /** 页面标题（取最近一次访问时的 tab.title） */
  title: string;
  /** 网站域名，如 "x.com"。冗余存储，用于按站点分组查询 */
  domain: string;
  /** 首次访问时间（Unix 毫秒时间戳） */
  firstSeenAt: number;
  /** 最近一次访问时间（Unix 毫秒时间戳） */
  lastSeenAt: number;
  /** 累计访问次数 */
  visitCount: number;
}

/**
 * 一次具体的页面访问记录。
 * 每次页面加载完成都会生成一条。
 */
export interface VisitEntry {
  /** 唯一标识符，格式：vl_<ts36>_<rand> */
  id: string;
  /** 关联的 PageRecord ID */
  pageRecordId: string;
  /** 页面 URL（冗余存储，方便按月分片后独立查询） */
  url: string;
  /** 网站域名 */
  domain: string;
  /** 访问时间（Unix 毫秒时间戳） */
  visitedAt: number;
}

/**
 * 一个当前打开的标签页的快照。
 * 纯内存数据，不持久化。
 */
export interface TabSnapshot {
  /** Chrome Tab ID（运行时标识，Tab 关闭后失效） */
  tabId: number;
  /** 页面 URL */
  url: string;
  /** 页面标题 */
  title: string;
  /** 网站域名 */
  domain: string;
  /** 该 Tab 打开的时间（Unix 毫秒时间戳） */
  openedAt: number;
}

/**
 * 一篇已保存文章的索引元数据。
 * 正文内容不在此结构中——它直接存在本地 Markdown 文件里。
 */
export interface SavedArticleMeta {
  /** 唯一标识符，格式：sa_<ts36>_<rand> */
  id: string;
  /** 原始页面 URL */
  url: string;
  /** 页面标题（来自 document.title 或 Readability 提取） */
  title: string;
  /** 保存时间（Unix 毫秒时间戳） */
  savedAt: number;
  /** 落盘的本地文件名（相对于保存目录），如 "2026-02-28_some-title.md" */
  fileName: string;
}

/**
 * 用户可配置的偏好选项。
 */
export interface UserSettings {
  /** 是否启用自动历史采集，默认 true */
  historyEnabled: boolean;
  /** 需要排除的域名列表（不记录这些站点的历史）*/
  historyExcludedDomains: string[];
  /** 文件保存子目录名（在浏览器下载目录下），默认 "octokit" */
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

/** Content Script 提取页面后返回的原始数据 */
export interface ExtractedContent {
  /** 页面 URL */
  url: string;
  /** 文章标题 */
  title: string;
  /** 文章正文（Markdown 格式） */
  content: string;
}

/**
 * 所有跨组件通信的消息类型。
 * 全部通过 chrome.runtime.sendMessage / onMessage 传递。
 */
export type Message =
  // 文章保存流程
  | { type: 'SAVE_CURRENT_PAGE'; payload: null }
  | { type: 'SAVE_RESULT'; payload: SaveResult }
  | { type: 'EXTRACT_ARTICLE'; payload: null }
  | { type: 'ARTICLE_EXTRACTED'; payload: ExtractedContent }
  // 数据查询
  | { type: 'GET_PAGES'; payload: GetPagesQuery }
  | { type: 'PAGES_RESULT'; payload: PagesResult }
  // 设置管理
  | { type: 'GET_SETTINGS'; payload: null }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<UserSettings> }
  | { type: 'SETTINGS_RESULT'; payload: UserSettings };
