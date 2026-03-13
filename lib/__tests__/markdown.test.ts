import { describe, test, expect } from 'vitest';
import { generateMarkdown } from '../markdown';
import type { ExtractedContent } from '../types';

describe('generateMarkdown', () => {
  const mockArticle: ExtractedContent = {
    url: 'https://example.com/test',
    title: 'Test Article',
    content: 'Body content.',
  };

  test('includes YAML front matter delimiters', () => {
    const md = generateMarkdown(mockArticle);
    const parts = md.split('---');
    // Should start with ---, have another --- in middle, so at least two ---
    // parts[0] is empty (before first ---), parts[1] is front matter, parts[2] is body
    expect(parts.length).toBeGreaterThanOrEqual(3);
  });

  test('front matter contains title', () => {
    const md = generateMarkdown(mockArticle);
    expect(md).toContain('title: "Test Article"');
  });

  test('front matter contains url', () => {
    const md = generateMarkdown(mockArticle);
    expect(md).toContain('url: "https://example.com/test"');
  });

  test('front matter contains saved_at (UTC ISO format)', () => {
    const date = new Date('2026-03-14T08:00:00Z');
    const md = generateMarkdown(mockArticle, date);
    // Date.toISOString() outputs UTC time
    expect(md).toContain('saved_at: "2026-03-14T08:00:00.000Z"');
  });

  test('body content follows front matter, includes # title and content', () => {
    const md = generateMarkdown(mockArticle);
    const bodyStart = md.indexOf('---', 4); // Find the second ---
    const body = md.slice(bodyStart + 3).trim();
    
    expect(body).toContain('# Test Article');
    expect(body).toContain('Body content.');
  });

  test('double quotes in title are escaped', () => {
    const articleWithQuotes: ExtractedContent = {
      ...mockArticle,
      title: 'Title with "quotes"',
    };
    const md = generateMarkdown(articleWithQuotes);
    expect(md).toContain('title: "Title with \\"quotes\\""');
  });

  test('multiple paragraphs maintain formatting', () => {
    const articleMultiPara: ExtractedContent = {
      ...mockArticle,
      content: 'Para 1.\n\nPara 2.\n\nPara 3.',
    };
    const md = generateMarkdown(articleMultiPara);
    expect(md).toContain('Para 1.');
    expect(md).toContain('Para 2.');
    expect(md).toContain('Para 3.');
  });

  test('double quotes in URL are escaped', () => {
    const articleUrlWithQuotes: ExtractedContent = {
      ...mockArticle,
      url: 'https://example.com/path?q="test"',
    };
    const md = generateMarkdown(articleUrlWithQuotes);
    expect(md).toContain('url: "https://example.com/path?q=\\"test\\""');
  });
});
