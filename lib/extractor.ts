import { Readability } from '@mozilla/readability';
import TurndownService from 'turndown';
import type { ExtractedContent } from './types';

/**
 * Extracts article content from a Document object.
 * 
 * Uses @mozilla/readability to parse the main content and 
 * turndown to convert it to Markdown.
 * 
 * @param doc - The DOM Document object to extract from
 * @param url - The URL of the page (required by Readability)
 * @returns ExtractedContent object or null if extraction fails
 */
export function extractArticle(doc: Document, url: string): ExtractedContent | null {
  try {
    // Readability modifies the DOM, so we should use a clone if we need the original DOM.
    // In our case, the Document passed might be the active document.
    const docClone = doc.cloneNode(true) as Document;
    const reader = new Readability(docClone);
    const article = reader.parse();

    if (!article || !article.content || !article.title) {
      return null;
    }

    const turndownService = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced',
      bulletListMarker: '-',
    });

    const markdown = turndownService.turndown(article.content);

    return {
      title: article.title as string,
      content: `# ${article.title}\n\n${markdown}`,
      url: url,
    };
  } catch (error) {
    console.error('[Extractor] Extraction failed:', error);
    return null;
  }
}
