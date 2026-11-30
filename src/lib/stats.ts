import type { Run } from "@/lib/crate";

// Casey's private numbers (/stats, Casey 2026-11-30): how many 2026 lists have been made, and nothing about who made them or what's on them.
// Every number is a count; no name, link or album leaves Upstash. Read from what's already kept:
//   list26:b:<by>     one per browser that started a list (src/app/api/share); "shared" once it was copied or shared, "base" empty when it has no name
//   list26:days       hash, day (New York time) → lists shared for the first time that day. Counted since 2026-11-30, so earlier ones show as "Earlier"
//   chart:2026:by     one per browser counted toward the chart (src/app/api/picks)
//   chart:2026:lists  albums on at least one list
//   notify:emails     coming soon signups
export const DAYS = "list26:days";
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" }); // YYYY-MM-DD

export async function numbers(run: Run) {
  let cursor = "0", started = 0, shared = 0, named = 0;
  // SCAN in pages of 1000; a few thousand lists is a handful of round trips. Stops at 50 pages so the page can't hang.
  for (let page = 0; page < 50; page++) {
    const [[next, keys]] = (await run([["SCAN", cursor, "MATCH", "list26:b:*", "COUNT", 1000]])) as [[string, string[]]];
    if (keys.length) {
      const [vals] = (await run([["MGET", ...keys]])) as [(string | null)[]];
      for (const v of vals) {
        if (!v) continue;
        let b: { base?: string; shared?: boolean } = {};
        try { b = JSON.parse(v); } catch { continue; }
        started++;
        if (b.shared) { shared++; if (b.base) named++; }
      }
    }
    cursor = String(next); // Upstash sends it as a string
    if (cursor === "0") break;
  }
  const [days, counted, albums, emails] = (await run([["HGETALL", DAYS], ["HLEN", "chart:2026:by"], ["ZCOUNT", "chart:2026:lists", 1, "+inf"], ["ZCARD", "notify:emails"]])) as [string[], number, number, number];
  const byDay: [string, number][] = [];
  for (let i = 0; i < (days?.length ?? 0); i += 2) byDay.push([days[i], Number(days[i + 1]) || 0]); // Upstash sends a hash as [field, value, …]
  byDay.sort((a, b) => (a[0] < b[0] ? 1 : -1));
  return { started, shared, named, unnamed: shared - named, byDay, counted: Number(counted) || 0, albums: Number(albums) || 0, emails: Number(emails) || 0 };
}
