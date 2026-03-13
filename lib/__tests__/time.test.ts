import { describe, test, expect } from 'vitest';
import { timeAgo, formatTime } from '../time';

describe('time utilities', () => {
  test('returns relative time string (e.g., "a few seconds ago")', () => {
    const now = Date.now();
    const result = timeAgo(now - 5000);
    // Compatible with various locales, but should contain content
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
  });

  test('handles past dates', () => {
    const past = Date.now() - 24 * 60 * 60 * 1000; // 1 day ago
    const result = timeAgo(past);
    expect(result).toBeTruthy();
  });

  test('default format (YYYY-MM-DD HH:mm)', () => {
    const date = new Date('2026-03-14T08:30:00');
    const result = formatTime(date.getTime());
    // Expected format 2026-03-14 08:30 (based on local time)
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    expect(result).toContain('2026-03-14');
  });

  test('custom format', () => {
    const date = new Date('2026-03-14T08:30:00');
    const result = formatTime(date.getTime(), 'YYYY');
    expect(result).toBe('2026');
  });
});
