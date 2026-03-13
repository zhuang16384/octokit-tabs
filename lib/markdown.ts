import type { ExtractedContent } from './types';

/**
 * 转义 YAML front matter 中的双引号。
 */
function escapeYaml(value: string): string {
  return value.replace(/"/g, '\\"');
}

/**
 * 将提取的文章内容生成带 YAML front matter 的 Markdown 字符串。
 *
 * @param article - 提取的文章内容 { url, title, content }
 * @param savedAt - 保存时间（默认 new Date()）
 * @returns 完整的 Markdown 字符串（含 front matter）
 */
export function generateMarkdown(article: ExtractedContent, savedAt?: Date): string {
  const date = savedAt ?? new Date();
  const isoString = date.toISOString();

  const frontMatter = [
    '---',
    `title: "${escapeYaml(article.title)}"`,
    `url: "${escapeYaml(article.url)}"`,
    `saved_at: "${isoString}"`,
    '---',
  ].join('\n');

  const body = `\n\n# ${article.title}\n\n${article.content}\n`;

  return frontMatter + body;
}
