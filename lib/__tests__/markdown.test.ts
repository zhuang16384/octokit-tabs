import { describe, test, expect } from 'vitest';
import { generateMarkdown } from '../markdown';
import type { ExtractedContent } from '../types';

describe('generateMarkdown', () => {
  const article: ExtractedContent = {
    url: 'https://example.com/article',
    title: '测试文章',
    content: '正文内容。',
  };

  test('包含 YAML front matter 分隔符', () => {
    const md = generateMarkdown(article);
    // 应以 --- 开头，中间有 ---，且有两个 ---
    expect(md.startsWith('---\n')).toBe(true);
    const parts = md.split('---');
    // parts[0] 是空字符串（--- 之前），parts[1] 是 front matter，parts[2] 是正文
    expect(parts.length).toBeGreaterThanOrEqual(3);
  });

  test('front matter 包含 title', () => {
    const md = generateMarkdown(article);
    expect(md).toContain('title: "测试文章"');
  });

  test('front matter 包含 url', () => {
    const md = generateMarkdown(article);
    expect(md).toContain('url: "https://example.com/article"');
  });

  test('front matter 包含 saved_at (UTC ISO 格式)', () => {
    const md = generateMarkdown(article, new Date('2026-03-14T08:30:00+13:00'));
    // Date.toISOString() 输出 UTC 时间
    expect(md).toContain('saved_at: "2026-03-13T19:30:00.000Z"');
  });

  test('正文在 front matter 之后，包含 # 标题和内容', () => {
    const md = generateMarkdown(article);
    const bodyStart = md.indexOf('---', 4); // 找到第二个 ---
    const body = md.slice(bodyStart + 3);
    expect(body).toContain('# 测试文章');
    expect(body).toContain('正文内容。');
  });

  test('title 中的双引号被转义', () => {
    const a: ExtractedContent = {
      ...article,
      title: '包含"引号"的标题',
    };
    const md = generateMarkdown(a);
    expect(md).toContain('title: "包含\\"引号\\"的标题"');
  });

  test('多段正文保持格式', () => {
    const a: ExtractedContent = {
      ...article,
      content: '第一段。\n\n第二段。\n\n第三段。',
    };
    const md = generateMarkdown(a);
    expect(md).toContain('第一段。');
    expect(md).toContain('第二段。');
    expect(md).toContain('第三段。');
  });

  test('URL 中的双引号被转义', () => {
    const a: ExtractedContent = {
      ...article,
      url: 'https://example.com/path?q="test"',
    };
    const md = generateMarkdown(a);
    expect(md).toContain('url: "https://example.com/path?q=\\"test\\""');
  });
});
