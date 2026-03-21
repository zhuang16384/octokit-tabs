/**
 * Generates a unique ID with a type prefix and time-sortable timestamp.
 * Format: `{prefix}_{timestamp_base36}_{random6}`
 * Example: "pr_m1a2b3c4_x7k2df"
 *
 * - prefix: Identifies the entity type (pr = PageRecord, vl = VisitLog, sa = SavedArticle)
 * - timestamp_base36: Base36 encoding of Date.now() (8-9 chars), ensures time sorting
 * - random6: 6-character random base36 string to prevent collisions within the same millisecond
 *
 * @param prefix - Entity type prefix ("pr" | "vl" | "sa")
 * @returns Format: "{prefix}_{timestamp_base36}_{random6}"
 */
export function generateId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${ts}_${rand}`;
}
