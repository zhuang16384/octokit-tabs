import type { TabSnapshot } from './types';
import { extractDomain } from './url';

/**
 * Tab lifecycle tracker.
 * Maintains an in-memory Map<tabId, TabSnapshot>.
 */
export class TabTracker {
  private tabs = new Map<number, TabSnapshot>();

  /**
   * Registers a newly opened Tab.
   * Called within the onCreated callback.
   * @param openedAt - Opening time (default Date.now())
   */
  trackOpen(tabId: number, openedAt: number = Date.now()): void {
    this.tabs.set(tabId, {
      tabId,
      url: '',
      title: '',
      domain: '',
      openedAt,
    });
  }

  /**
   * Updates the URL, title, etc. of an opened Tab.
   * Called within the onUpdated (status=complete) callback.
   * @param info - Partial update fields
   */
  update(tabId: number, info: Partial<TabSnapshot>): void {
    const existing = this.tabs.get(tabId);
    if (!existing) return;

    const updated = { ...existing, ...info };
    if (info.url) {
      updated.domain = extractDomain(info.url);
    }
    this.tabs.set(tabId, updated);
  }

  /**
   * Removes a closed Tab and returns its snapshot (used to calculate duration).
   * Called within the onRemoved callback.
   * @returns The snapshot before the Tab closed, or undefined if not found.
   */
  trackClose(tabId: number): TabSnapshot | undefined {
    const snap = this.tabs.get(tabId);
    this.tabs.delete(tabId);
    return snap;
  }

  /**
   * Gets the current snapshot of a specific Tab.
   */
  get(tabId: number): TabSnapshot | undefined {
    return this.tabs.get(tabId);
  }

  /**
   * Gets all currently tracked Tabs.
   */
  getAll(): TabSnapshot[] {
    return Array.from(this.tabs.values());
  }

  /**
   * Rebuilds memory state using results from chrome.tabs.query.
   * Called when Service Worker restarts.
   * @param tabs - Result from chrome.tabs.query({})
   */
  rebuild(tabs: Array<{ id?: number; url?: string; title?: string }>): void {
    this.tabs.clear();
    for (const tab of tabs) {
      if (tab.id === undefined) continue;

      this.tabs.set(tab.id, {
        tabId: tab.id,
        url: tab.url || '',
        title: tab.title || '',
        domain: tab.url ? extractDomain(tab.url) : '',
        openedAt: Date.now(), // Exact open time unknown during rebuild, use current time
      });
    }
  }
}
