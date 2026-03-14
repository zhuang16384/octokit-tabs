import { describe, test, expect } from 'vitest';
import { extractDomain, slugify, generateFileName } from '../url';

describe('extractDomain', () => {
  test('standard HTTPS URL', () => {
    expect(extractDomain('https://github.com/WXTDev/wxt')).toBe('github.com');
  });

  test('standard HTTP URL', () => {
    expect(extractDomain('http://example.com/page')).toBe('example.com');
  });

  test('with port number', () => {
    expect(extractDomain('http://localhost:3000/api')).toBe('localhost');
  });

  test('with subdomain', () => {
    expect(extractDomain('https://sub.example.co.uk/test')).toBe('sub.example.co.uk');
  });

  test('chrome:// protocol', () => {
    expect(extractDomain('chrome://extensions/')).toBe('extensions');
  });

  test('about: protocol', () => {
    expect(extractDomain('about:blank')).toBe('blank');
  });

  test('empty string', () => {
    expect(extractDomain('')).toBe('');
  });

  test('invalid URL', () => {
    expect(extractDomain('not-a-url')).toBe('');
  });
});

describe('slugify', () => {
  test('basic English conversion', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  test('special character removal', () => {
    expect(slugify('Hello @World!!!')).toBe('hello-world');
  });

  test('consecutive spaces and special characters fold to single hyphen', () => {
    expect(slugify('Hello   --- World')).toBe('hello-world');
  });

  test('leading and trailing hyphen removal', () => {
    expect(slugify('---Hello World---')).toBe('hello-world');
  });

  test('truncated to 80 characters', () => {
    const longTitle = 'a'.repeat(100);
    expect(slugify(longTitle)).toHaveLength(80);
  });

  test('handle non-ascii characters', () => {
    const slug = slugify('Hello Nihao World');
    expect(slug).toBe('hello-nihao-world');
  });

  test('empty string returns fallback', () => {
    expect(slugify('', 'fallback')).toBe('fallback');
  });

  test('pure special characters return fallback', () => {
    expect(slugify('!!!', 'fallback')).toBe('fallback');
  });
});

describe('generateFileName', () => {
  test('generates correctly formatted filename', () => {
    const date = new Date('2026-03-14');
    const filename = generateFileName('Test Article', date);
    // Format: YYYY-MM-DD_slug.md
    expect(filename).toBe('2026-03-14_test-article.md');
  });

  test('long title is truncated', () => {
    const longTitle = 'a'.repeat(200);
    const filename = generateFileName(longTitle);
    // Date part 11 chars (YYYY-MM-DD_) + slug (<= 80) + .md (3)
    expect(filename.length).toBeLessThanOrEqual(11 + 80 + 3);
  });

  test('special character title is cleaned', () => {
    const filename = generateFileName('Hello / World?');
    expect(filename).toMatch(/^\d{4}-\d{2}-\d{2}_hello-world\.md$/);
  });
});
