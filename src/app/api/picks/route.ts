import { kv } from "@/lib/kv";
import { ipKey } from "@/lib/lock";

// POST /api/picks { by, picks: [{ artist, title }] } → 204: counts a 2026 list toward the Crate Dig chart of 2026 (revealed Jan 2).
// The 2026 maker (public/top10.html) sends it each time someone copies or shares their list. Nothing about the person is kept:
// `by` is a random id the browser made, so one browser counts once and its latest list replaces its earlier one.
// An album is counted by its artist and title, folded (case, accents, "(Deluxe)" and the like), so the same album found
// through Spotify, Discogs or MusicBrainz counts as one.
//   chart:2026        sorted set, album → points (number one gets 10, number ten gets 1)
//   chart:2026:lists  sorted set, album → how many lists it's on
//   chart:2026:names  hash, album → "Artist — Title" as first sent, for showing
//   chart:2026:by     hash, browser id → the albums it last counted, in order (JSON)
// Read the chart with ZREVRANGE chart:2026 0 49 WITHSCORES in Upstash.
const ID = /^[a-z0-9]{8,40}$/;
const fold = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/\s*[([][^)\]]*[)\]]/g, "").replace(/\s+-\s+(single|ep|deluxe.*|remaster.*)$/, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export async function POST(req: Request) {
  const run = kv();
  if (!run) return new Response("not set up", { status: 503 });
  const body = (await req.json().catch(() => null)) as { by?: unknown; picks?: unknown } | null;
  const by = typeof body?.by === "string" ? body.by : "";
  if (!ID.test(by) || !Array.isArray(body?.picks) || body.picks.length > 10) return new Response("bad list", { status: 400 });
  const albums: { k: string; show: string }[] = [];
  for (const p of body.picks as { artist?: unknown; title?: unknown }[]) {
    const artist = typeof p?.artist === "string" ? p.artist.slice(0, 200) : "", title = typeof p?.title === "string" ? p.title.slice(0, 200) : "";
    const k = `${fold(artist)}|${fold(title)}`;
    if (!artist || !title || k.length < 3 || albums.some((a) => a.k === k)) continue;
    albums.push({ k, show: `${artist.trim()} — ${title.trim()}` });
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const limit = ipKey("chart:ip", ip);
  try {
    const [n, before] = (await run([["INCR", limit], ["EXPIRE", limit, 3600, "NX"], ["HGET", "chart:2026:by", by]]).then((r) => [r[0], r[2]])) as [number, string | null];
    if (n > 60) return new Response("too many", { status: 429 });
    let was: string[] = [];
    try { was = before ? (JSON.parse(before) as string[]) : []; } catch {}
    const now = albums.map((a) => a.k);
    if (JSON.stringify(was) === JSON.stringify(now)) return new Response(null, { status: 204 });
    const cmds: (string | number)[][] = [];
    was.forEach((k, i) => cmds.push(["ZINCRBY", "chart:2026", -(10 - i), k], ["ZINCRBY", "chart:2026:lists", -1, k]));
    albums.forEach((a, i) => cmds.push(["ZINCRBY", "chart:2026", 10 - i, a.k], ["ZINCRBY", "chart:2026:lists", 1, a.k], ["HSETNX", "chart:2026:names", a.k, a.show]));
    cmds.push(["HSET", "chart:2026:by", by, JSON.stringify(now)]);
    await run(cmds);
  } catch {
    return new Response("couldn't save", { status: 502 });
  }
  return new Response(null, { status: 204 });
}
