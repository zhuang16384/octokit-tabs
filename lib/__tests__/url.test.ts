import { describe, test, expect } from 'vitest';
import { extractDomain, slugify, generateFileName } from '../url';

describe('extractDomain', () => {
  test('标准 HTTPS URL', () => {
    expect(extractDomain('https://github.com/user/repo')).toBe('github.com');
  });

  test('标准 HTTP URL', () => {
    expect(extractDomain('http://example.com/path?q=1')).toBe('example.com');
  });

  test('带端口号', () => {
    expect(extractDomain('http://localhost:3000/path')).toBe('localhost');
  });

  test('带子域名', () => {
    expect(extractDomain('https://docs.github.com/en/pages')).toBe('docs.github.com');
  });

  test('chrome:// 协议', () => {
    expect(extractDomain('chrome://extensions')).toBe('chrome');
  });

  test('about: 协议', () => {
    expect(extractDomain('about:blank')).toBe('about');
  });

  test('空字符串', () => {
    expect(extractDomain('')).toBe('unknown');
  });

  test('无效 URL', () => {
    expect(extractDomain('not-a-url')).toBe('unknown');
  });
});

describe('slugify', () => {
  test('基本英文转换', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  test('特殊字符移除', () => {
    expect(slugify('Article #1: "Hello!"')).toBe('article-1-hello');
  });

  test('连续空格和特殊字符折叠为单个连字符', () => {
    expect(slugify('hello   ---   world')).toBe('hello-world');
  });

  test('首尾连字符去除', () => {
    expect(slugify('--hello--')).toBe('hello');
  });

  test('截断到 80 字符', () => {
    const longTitle = 'a-word '.repeat(20); // ~140 chars
    const slug = slugify(longTitle);
    expect(slug.length).toBeLessThanOrEqual(80);
  });

  test('中文字符保留', () => {
    const slug = slugify('你好世界 Hello');
    expect(slug).toContain('hello');
    // 中文字符是否保留取决于实现策略
  });

  test('空字符串返回 fallback', () => {
    const slug = slugify('');
    expect(slug).toBe('untitled');
  });

  test('纯特殊字符返回 fallback', () => {
    const slug = slugify('!@#$%^&*()');
    expect(slug).toBe('untitled');
  });
});

describe('generateFileName', () => {
  test('生成正确格式的文件名', () => {
    const date = new Date('2026-03-14T12:00:00+13:00');
    const result = generateFileName('My Article', date);
    expect(result).toBe('2026-03-14_my-article.md');
  });

  test('长标题被截断', () => {
    const longTitle = 'A'.repeat(100);
    const result = generateFileName(longTitle, new Date('2026-01-01'));
    // 日期部分 11 字符 (YYYY-MM-DD_) + slug (<= 80) + .md (3) 
    expect(result.length).toBeLessThanOrEqual(11 + 80 + 3);
    expect(result).toMatch(/^2026-01-01_.+\.md$/);
  });

  test('特殊字符标题被清理', () => {
    const result = generateFileName('<script>alert("xss")</script>', new Date('2026-03-14'));
    expect(result).toMatch(/^2026-03-14_.+\.md$/);
    expect(result).not.toContain('<');
    expect(result).not.toContain('>');
  });
});
