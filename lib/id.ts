/**
 * 生成一个带类型前缀、时间可排序的唯一 ID。
 *
 * 格式: `{prefix}_{timestamp_base36}_{random6}`
 * 示例: "pr_m1a2b3c4_x7k2df"
 *
 * - prefix: 标识实体类型（pr = PageRecord, vl = VisitLog, sa = SavedArticle）
 * - timestamp_base36: Date.now() 的 base36 编码（8-9 字符），保证时间排序
 * - random6: 6 位随机 base36 字符，防止同毫秒碰撞
 *
 * @param prefix - 实体类型前缀 ("pr" | "vl" | "sa")
 * @returns 格式: "{prefix}_{timestamp_base36}_{random6}"
 */
export function generateId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${ts}_${rand}`;
}
