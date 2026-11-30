import { kv } from "@/lib/kv";

// Short links for shared 2026 lists (Casey, 2026-11-30): cratedig.me/2026/casey, then casey-2, casey-3 for the next people named Casey.
// A list with no name gets a random code instead, like cratedig.me/2026/k3x9q.
// The long link (/2026?by=…&s=…) still works; a short one is just a name for it, kept in Upstash:
//   list26:s:<slug>  the list's address (the long link's query, "?by=…&s=…")
//   list26:b:<by>    the browser that made it: {"slug","base"}, so sharing again from there updates the same link
// `by` is the same random per-browser id the chart count uses (/api/picks).
export const KEEP = ["by", "d", "m", "c", "s", "o", "top", "t", "bg", "fg", "n"];
export const RESERVED = new Set(["edit", "og"]);

export const slugOf = (name: string) => {
  const s = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30).replace(/-+$/, "");
  return !s ? "" : RESERVED.has(s) ? `${s}-list` : s; // "" = no name: the list gets a short random code instead
};

// only the parts a list's address uses, and only if it holds records
export function cleanQuery(raw: string) {
  const q = new URLSearchParams(raw), out = new URLSearchParams();
  for (const k of KEEP) { const v = q.get(k); if (v != null && v.length <= 400) out.set(k, v); }
  return ["d", "m", "c", "s"].some((k) => out.get(k)) ? out : null;
}

export async function listFor(slug: string) {
  const run = kv();
  if (!run || !/^[a-z0-9-]{1,40}$/.test(slug)) return null;
  const [q] = (await run([["GET", `list26:s:${slug}`]])) as [string | null];
  return q ? new URLSearchParams(q) : null;
}

// five letters and digits, starting with a letter so it never reads as a number
export const code = () => {
  const a = "abcdefghjkmnpqrstuvwxyz", b = a + "23456789", pick = (s: string) => s[Math.floor(Math.random() * s.length)];
  return pick(a) + Array.from({ length: 4 }, () => pick(b)).join("");
};
