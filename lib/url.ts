/**
 * 从 URL 提取域名。
 *
 * @param url - 完整 URL
 * @returns 域名字符串，如 "github.com"、"x.com"
 *          无法解析时返回 "unknown"
 */
export function extractDomain(url: string): string {
  if (!url) return 'unknown';

  try {
    // 处理 chrome://, about: 等非标准协议
    // URL constructor 对 chrome://extensions 会抛错或返回奇怪结果
    const colonIdx = url.indexOf(':');
    if (colonIdx === -1) return 'unknown';

    const protocol = url.slice(0, colonIdx);
    // 非 http/https 协议，返回协议名作为 "域名"
    if (protocol !== 'http' && protocol !== 'https') {
      return protocol;
    }

    const parsed = new URL(url);
    return parsed.hostname || 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * 将标题转为 URL-safe 的文件名 slug。
 *
 * 规则：
 * - 小写化
 * - 非字母数字和非中文字符替换为 "-"
 * - 连续连字符折叠为单个
 * - 去除首尾连字符
 * - 截断到 80 字符
 * - 空结果返回 "untitled"
 *
 * @param title - 页面标题
 * @returns slug 字符串，如 "some-article-title"
 */
export function slugify(title: string): string {
  let slug = title
    .toLowerCase()
    // 保留字母、数字、中文字符，其余替换为 -
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
    // 折叠连续连字符
    .replace(/-+/g, '-')
    // 去除首尾连字符
    .replace(/^-|-$/g, '');

  // 截断到 80 字符
  if (slug.length > 80) {
    slug = slug.slice(0, 80).replace(/-$/, '');
  }

  return slug || 'untitled';
}

/**
 * 生成文章落盘的文件名。
 * 格式：YYYY-MM-DD_<title-slug>.md
 *
 * @param title - 文章标题
 * @param date  - 保存时间（默认 new Date()）
 * @returns 文件名，如 "2026-03-14_some-article-title.md"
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
