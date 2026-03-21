import { extractArticle } from '@/lib/extractor';
import type { Message } from '@/lib/types';
import { browser } from 'wxt/browser';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  registration: 'runtime',

  main() {
    browser.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
      if (message.type !== 'EXTRACT_ARTICLE') return;

      const result = extractArticle(document, window.location.href);

      if (result) {
        sendResponse({
          type: 'ARTICLE_EXTRACTED',
          payload: result,
        });
      } else {
        // Extraction failed
        sendResponse({
          type: 'ARTICLE_EXTRACTED',
          payload: null,
        });
      }
      return true; // Keep message channel open for async response
    });
  },
});
