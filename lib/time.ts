import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

// Import common locales
import 'dayjs/locale/zh-cn';
import 'dayjs/locale/en';

dayjs.extend(relativeTime);

// Dynamic locale detection (only works in browser environments with navigator.language)
// For Vitest/Node, we might need a fallback or conditional setup
const browserLocale = (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en').toLowerCase();
dayjs.locale(browserLocale);

/**
 * Formats a Unix timestamp into a relative time string.
 * Used for display in the Popup list. Language follows the browser locale.
 *
 * @param timestamp - Unix millisecond timestamp
 * @returns Relative time string (e.g., "3 minutes ago")
 */
export function timeAgo(timestamp: number): string {
  return dayjs(timestamp).fromNow();
}

/**
 * Formats a Unix timestamp into a local time string.
 * Used for tooltips or detailed information display.
 *
 * @param timestamp - Unix millisecond timestamp
 * @param format   - dayjs format string, default 'YYYY-MM-DD HH:mm'
 * @returns "2026-03-14 08:30"
 */
export function formatTime(timestamp: number, format: string = 'YYYY-MM-DD HH:mm'): string {
  return dayjs(timestamp).format(format);
}
