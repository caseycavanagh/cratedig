import { kv } from "@/lib/kv";
import { cleanQuery, code, slugOf } from "@/lib/short";
import { DAYS, today } from "@/lib/stats";

// POST /api/share { by, q, shared? } → { slug }: a short link for a 2026 list (src/lib/short.ts). The maker (public/top10.html) asks a moment
// after the list changes (so its address bar can show the link) and again when Copy link or Share is pressed (shared: true). The same browser gets the same link back, holding its latest list, as long as its name gives the same start;
// a new name, or a new browser, gets a new one: the name, else the name and the next free number; no name, a random code.
// A link that was never copied or shared is let go when the name changes, so typing a name doesn't use up "c", "ca", "cas" …
const ID = /^[a-z0-9]{8,40}$/;

export async function POST(req: Request) {
  const run = kv();
  if (!run) return new Response("not set up", { status: 503 });
  const body = (await req.json().catch(() => null)) as { by?: unknown; q?: unknown; shared?: unknown } | null;
  const by = typeof body?.by === "string" ? body.by : "", q = typeof body?.q === "string" && body.q.length <= 3000 ? cleanQuery(body.q) : null;
  if (!ID.test(by) || !q) return new Response("bad list", { status: 400 });
  const list = `?${q}`, base = slugOf(q.get("by") ?? ""), shared = body?.shared === true;
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  try {
    const [n, mine] = (await run([["INCR", `list26:ip:${ip}`], ["EXPIRE", `list26:ip:${ip}`, 3600, "NX"], ["GET", `list26:b:${by}`]]).then((r) => [r[0], r[2]])) as [number, string | null];
    if (n > 120) return new Response("too many", { status: 429 });
    let had: { slug?: string; base?: string; shared?: boolean } = {};
    try { had = mine ? JSON.parse(mine) : {}; } catch {}
    if (had.slug && had.base === base) {
      await run([["SET", `list26:s:${had.slug}`, list], ...(shared && !had.shared ? [["SET", `list26:b:${by}`, JSON.stringify({ ...had, shared: true })], ["HINCRBY", DAYS, today(), 1]] : [])]);
      return Response.json({ slug: had.slug });
    }
    if (had.slug && !had.shared) await run([["DEL", `list26:s:${had.slug}`]]);
    // the next free name: casey, then casey-2, casey-3 … (SET NX, so two people pressing at once can't land on the same one)
    for (let tries = 0; tries < 8; tries++) {
      let slug = code();
      if (base && tries === 0) slug = base;
      else if (base) { const [k] = (await run([["INCR", `list26:n:${base}`]])) as [number]; slug = `${base}-${k + 1}`; }
      const [ok] = (await run([["SET", `list26:s:${slug}`, list, "NX"]])) as [string | null];
      if (ok) {
        // a list shared for the first time counts toward that day on /stats (src/lib/stats.ts): a number, nothing else
        await run([["SET", `list26:b:${by}`, JSON.stringify({ slug, base, shared })], ...(shared ? [["HINCRBY", DAYS, today(), 1]] : [])]);
        return Response.json({ slug });
      }
    }
    return new Response("no free name", { status: 409 });
  } catch {
    return new Response("couldn't save", { status: 502 });
  }
}
