import { browser } from 'wxt/browser';
import { TabTracker } from './tab-tracker';
import type { StorageAdapter } from './storage';
import { extractDomain, generateFileName } from './url';
import { generateMarkdown } from './markdown';
import { downloadFile } from './download';
import { canInjectContentScript } from './injection';
import type { Message, UserSettings, ExtractedContent, SaveResult } from './types';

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
    const isExcluded = this.settings.historyExcludedDomains.some(excluded => 
      domain === excluded || domain.endsWith('.' + excluded)
    );
    if (isExcluded) return false;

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
      case 'SAVE_CURRENT_PAGE':
        return await this.handleSaveCurrentPage();
      default:
        return null;
    }
  }

  /**
   * Coordinates the "Save Current Page" flow.
   * Flow: active tab -> inject content script -> extract -> markdown -> download -> record meta.
   */
  private async handleSaveCurrentPage(): Promise<SaveResult> {
    try {
      // Step 1: Get active tab
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id || !tab.url) {
        return { success: false, error: 'No active tab found' };
      }

      // Step 1.5: Verify if we can inject into this page
      if (!canInjectContentScript(tab.url)) {
        return { 
          success: false, 
          error: 'Content extraction is not supported on this type of page (system, restricted, or extension pages).' 
        };
      }

      // Step 2: Inject content script
      // WXT compiles content scripts and stores them in /content-scripts/
      await (browser.scripting as any).executeScript({
        target: { tabId: tab.id },
        files: ['/content-scripts/content.js'],
      });

      // Step 3: Send extraction message
      const response = await browser.tabs.sendMessage(tab.id, {
        type: 'EXTRACT_ARTICLE',
        payload: null,
      });

      if (!response || response.type !== 'ARTICLE_EXTRACTED' || !response.payload) {
        return { success: false, error: 'Failed to extract article content' };
      }

      const article: ExtractedContent = response.payload;

      // Step 4: Generate Markdown and Filename
      const markdown = generateMarkdown(article);
      const fileName = generateFileName(article.title);

      // Step 5: Download
      const settings = this.settings || (await this.storage.getSettings());
      const filePath = `${settings.saveDirectoryName}/articles/${fileName}`;
      await downloadFile(markdown, filePath);

      // Step 6: Record metadata in storage
      await this.storage.addSavedArticle({
        url: article.url,
        title: article.title,
        savedAt: Date.now(),
        fileName: fileName,
      });

      return { success: true, title: article.title, fileName };
    } catch (error: any) {
      console.error('[HistoryManager] Save failed:', error);
      return { success: false, error: error.message || 'Unknown error' };
    }
  }

  /** Returns tracker instance (for testing) */
  getTracker(): TabTracker {
    return this.tracker;
  }
}
