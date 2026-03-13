import type { ExtractedContent } from './types';

/**
 * Escapes double quotes in YAML front matter.
 */
function escapeYamlString(str: string): string {
  return str.replace(/"/g, '\\"');
}

/**
 * Generates a Markdown string with YAML front matter from extracted article content.
 *
 * @param article - Extracted article content { url, title, content }
 * @param savedAt - Save time (default new Date())
 * @returns Complete Markdown string (with front matter)
 */
export function generateMarkdown(article: ExtractedContent, savedAt?: Date): string {
  const date = savedAt ?? new Date();

  const md = `---
title: "${escapeYamlString(article.title)}"
url: "${escapeYamlString(article.url)}"
saved_at: "${date.toISOString()}"
---

# ${article.title}

${article.content}
`;

  return md;
}
