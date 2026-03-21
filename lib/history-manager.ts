import type { browser } from 'wxt/browser';
import { TabTracker } from './tab-tracker';
import type { StorageAdapter, StorageBackend } from './storage';
import { extractDomain } from './url';
import type { Message, UserSettings } from './types';

/**
 * History Manager.
 * Encapsulates core business logic for history tracking, making it testable outside the background script.
 */
export class HistoryManager {
  private tracker: TabTracker;
  private storage: StorageAdapter;
  private settings: UserSettings | null = null;

  constructor(storage: StorageAdapter, tracker: TabTracker) {
    this.storage = storage;
    this.tracker = tracker;
  }

  /**
   * Initialize: Load settings and rebuild tracker state.
   */
  async init(tabs: any[] = []): Promise<void> {
    this.settings = await this.storage.getSettings();
    this.tracker.rebuild(tabs);
  }

  /**
   * Refresh local settings cache (called when settings are updated).
   */
  refreshSettings(newSettings: UserSettings): void {
    this.settings = newSettings;
  }

  /**
   * Check if the page should be recorded.
   */
  shouldRecord(url: string, tab: { incognito?: boolean }): boolean {
    if (!this.settings?.historyEnabled) return false;
    if (tab.incognito) return false;

    const protocols = ['chrome:', 'about:', 'chrome-extension:', 'moz-extension:', 'edge:', 'devtools:'];
    if (protocols.some(p => url.startsWith(p))) return false;

    const domain = extractDomain(url);
    if (this.settings.historyExcludedDomains.includes(domain)) return false;

    return true;
  }

  /**
   * Handle Tab update events.
   */
  async handleTabUpdate(
    tabId: number, 
    changeInfo: { status?: string }, 
    tab: { url?: string; title?: string; incognito?: boolean }
  ): Promise<void> {
    if (changeInfo.status !== 'complete') return;
    if (!tab.url || !tab.title) return;

    if (!this.shouldRecord(tab.url, tab)) return;

    const domain = extractDomain(tab.url);
    this.tracker.update(tabId, { url: tab.url, title: tab.title, domain });

    try {
      const pageRecord = await this.storage.upsertPageRecord(tab.url, tab.title, domain);
      await this.storage.addVisit({
        pageRecordId: pageRecord.id,
        url: tab.url,
        domain,
        visitedAt: Date.now(),
      });
    } catch (err) {
      console.error('[HistoryManager] Failed to record:', err);
    }
  }

  /**
   * Handle internal messages.
   */
  async handleMessage(message: Message): Promise<any> {
    switch (message.type) {
      case 'GET_PAGES':
        return await this.storage.getPageRecords(message.payload);
      case 'GET_SETTINGS':
        return await this.storage.getSettings();
      case 'UPDATE_SETTINGS':
        const updated = await this.storage.updateSettings(message.payload);
        this.refreshSettings(updated);
        return updated;
      default:
        return null;
    }
  }

  /** Returns tracker instance (for testing) */
  getTracker(): TabTracker {
    return this.tracker;
  }
}
