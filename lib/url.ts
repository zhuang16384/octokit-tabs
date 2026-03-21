/**
 * Extracts the domain from a URL.
 *
 * @param url - Full URL
 * @returns Domain string, e.g., "github.com", "x.com"
 *          Returns empty string if unparseable or protocol only
 */
export function extractDomain(url: string): string {
  if (!url) return '';

  try {
    // Handle non-standard protocols like chrome://, about:, etc.
    const colonIdx = url.indexOf(':');
    if (colonIdx === -1) return '';

    const protocol = url.slice(0, colonIdx);
    if (protocol !== 'http' && protocol !== 'https') {
      // Handle schemes with :// (chrome://extensions)
      if (url.includes('://')) {
        const parts = url.split('://');
        const path = parts[1].split('/')[0];
        return path || protocol;
      }
      // Handle schemes without :// (about:blank)
      const afterColon = url.slice(colonIdx + 1).split('/')[0];
      return afterColon || protocol;
    }

    const parsed = new URL(url);
    return parsed.hostname || '';
  } catch {
    return '';
  }
}

/**
 * Converts a title to a URL-safe filename slug.
 *
 * Rules:
 * - Lowercase
 * - Replace non-alphanumeric characters with "-"
 * - Collapse consecutive hyphens
 * - Trim leading/trailing hyphens
 * - Truncate to 80 characters
 * - Return fallback if empty
 *
 * @param title - Page title
 * @param fallback - Fallback string if slug is empty (default "untitled")
 * @returns slug string, e.g., "some-article-title"
 */
export function slugify(title: string, fallback: string = 'untitled'): string {
  let slug = title
    .toLowerCase()
    // Replace non-alphanumeric (English only) with -
    .replace(/[^a-z0-9]+/g, '-')
    // Fold consecutive hyphens
    .replace(/-+/g, '-')
    // Remove leading/trailing hyphens
    .replace(/^-|-$/g, '');

  // Truncate to 80 characters
  if (slug.length > 80) {
    slug = slug.slice(0, 80).replace(/-$/, '');
  }

  return slug || fallback;
}

/**
 * Generates the filename for saving an article.
 * Format: YYYY-MM-DD_<title-slug>.md
 *
 * @param title - Article title
 * @param date  - Save time (default new Date())
 * @returns Filename, e.g., "2026-03-14_some-article-title.md"
 */
export function generateFileName(title: string, date?: Date): string {
  const d = date ?? new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}-${mm}-${dd}`;
  const slug = slugify(title);
  return `${dateStr}_${slug}.md`;
}
