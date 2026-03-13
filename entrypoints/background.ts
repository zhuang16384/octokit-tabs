import { browser } from 'wxt/browser';
import { HistoryManager } from '@/lib/history-manager';
import { storage } from '@/lib/storage';
import { TabTracker } from '@/lib/tab-tracker';
import type { Message } from '@/lib/types';

export default defineBackground(() => {
  const tracker = new TabTracker();
  const manager = new HistoryManager(storage, tracker);

  // --- Event Forwarding ---

  browser.tabs.onCreated.addListener((tab) => {
    if (tab.id !== undefined) {
      tracker.trackOpen(tab.id);
    }
  });

  browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    await manager.handleTabUpdate(tabId, changeInfo, tab);
  });

  browser.tabs.onRemoved.addListener((tabId) => {
    tracker.trackClose(tabId);
  });

  // --- Message Handling ---

  browser.runtime.onMessage.addListener((message: Message, sender, sendResponse) => {
    manager.handleMessage(message).then(sendResponse);
    return true; // Async response
  });

  // --- Initialization ---

  async function init() {
    const tabs = await browser.tabs.query({});
    await manager.init(tabs);
    console.log(`[Octokit] Background initialized with ${tabs.length} tabs.`);
  }

  init().catch((err) => {
    console.error('[Octokit] Initialization failed:', err);
  });
});



