import type { Run } from "@/lib/crate";
import { locked, seal } from "@/lib/lock";
import { countKey, listKey, readMine, sealMine } from "@/lib/short";

// Casey's private numbers (/stats, Casey 2026-11-30): how many 2026 lists have been made, and nothing about who made them or what's on them.
// Every list number is a count; no name, link or album leaves Upstash. The one list of people is the coming soon signups (signups() below,
// Casey 2026-12-15), shown only on /stats. Read from what's already kept:
//   list26:b:<by>     one per browser that started a list (src/app/api/share); "shared" once it was copied or shared, "base" empty when it has no name.
//                     Encrypted when LIST_SECRET is set: read here on the server and only counted
//   list26:days       hash, day (New York time) → lists shared for the first time that day. Counted since 2026-11-30, so earlier ones show as "Earlier"
//   chart:2026:by     one per browser counted toward the chart (src/app/api/picks)
//   chart:2026:lists  albums on at least one list
//   notify:emails     coming soon signups, sorted set scored by first signup time in ms (src/app/api/notify)
export const DAYS = "list26:days";
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" }); // YYYY-MM-DD

// every key matching `match`, in pages of 1000, with its value; stops at 50 pages so the page can't hang
async function each(run: Run, match: string, fn: (keys: string[], vals: (string | null)[]) => Promise<void> | void) {
  let cursor = "0";
  for (let page = 0; page < 50; page++) {
    const [[next, keys]] = (await run([["SCAN", cursor, "MATCH", match, "COUNT", 1000]])) as [[string, string[]]];
    if (keys.length) await fn(keys, ((await run([["MGET", ...keys]])) as [(string | null)[]])[0]);
    cursor = String(next); // Upstash sends it as a string
    if (cursor === "0") break;
  }
}

// Once LIST_SECRET is set, opening /stats locks whatever is still in plain text from before (src/lib/lock.ts):
// lists move to their hashed keys, browsers' records are encrypted, name counts move to hashed keys. Afterwards there's nothing left to move.
async function lockAll(run: Run) {
  if (!locked()) return;
  await each(run, "list26:s:*", (keys, vals) =>
    run(keys.flatMap((k, i) => (vals[i] ? [["SET", listKey(k.slice(9)), seal(vals[i]!), "NX"], ["DEL", k]] : []))).then(() => {}));
  await each(run, "list26:b:*", (keys, vals) => {
    const plain = keys.map((k, i) => [k, vals[i]] as const).filter(([, v]) => v && !v.startsWith("v1."));
    if (plain.length) return run(plain.map(([k, v]) => ["SET", k, sealMine(readMine(v))])).then(() => {});
  });
  await each(run, "list26:n:*", (keys, vals) =>
    run(keys.flatMap((k, i) => [["INCRBY", countKey(k.slice(9)), Number(vals[i]) || 0], ["DEL", k]])).then(() => {}));
}

export async function numbers(run: Run) {
  await lockAll(run);
  let started = 0, shared = 0, named = 0;
  await each(run, "list26:b:*", (_, vals) => {
    for (const v of vals) {
      if (!v) continue;
      const b = readMine(v);
      if (!b.slug) continue;
      started++;
      if (b.shared) { shared++; if (b.base) named++; }
    }
  });
  const [days, counted, albums, emails] = (await run([["HGETALL", DAYS], ["HLEN", "chart:2026:by"], ["ZCOUNT", "chart:2026:lists", 1, "+inf"], ["ZCARD", "notify:emails"]])) as [string[], number, number, number];
  const byDay: [string, number][] = [];
  for (let i = 0; i < (days?.length ?? 0); i += 2) byDay.push([days[i], Number(days[i + 1]) || 0]); // Upstash sends a hash as [field, value, …]
  byDay.sort((a, b) => (a[0] < b[0] ? 1 : -1));
  return { started, shared, named, unnamed: shared - named, byDay, counted: Number(counted) || 0, albums: Number(albums) || 0, emails: Number(emails) || 0 };
}

// Coming soon signups, newest first: each address with when it first signed up (ms). Only /stats shows them.
export async function signups(run: Run) {
  const [flat] = (await run([["ZRANGE", "notify:emails", 0, -1, "WITHSCORES"]])) as [string[]];
  const out: { email: string; at: number }[] = [];
  for (let i = 0; i < (flat?.length ?? 0); i += 2) out.push({ email: flat[i], at: Number(flat[i + 1]) || 0 }); // [member, score, …]
  return out.sort((a, b) => b.at - a.at);
}
