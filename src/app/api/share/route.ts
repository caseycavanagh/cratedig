import { kv } from "@/lib/kv";
import { cleanQuery, code, countKey, listKey, readList, readMine, sealMine, slugOf } from "@/lib/short";
import { ipKey, locked, seal } from "@/lib/lock";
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
    const [mine] = (await run([["GET", `list26:b:${by}`]])) as [string | null];
    const had = readMine(mine);
    if (had.slug && had.base === base) {
      if (locked()) await readList(run, had.slug); // a link from before LIST_SECRET moves to its locked key first
      await run([["SET", listKey(had.slug), seal(list)], ...(shared && !had.shared ? [["HINCRBY", DAYS, today(), 1]] : []), ...(mine !== null && (shared && !had.shared || !mine.startsWith("v1.")) ? [["SET", `list26:b:${by}`, sealMine({ ...had, shared: had.shared || shared })]] : [])]);
      return Response.json({ slug: had.slug });
    }
    // only a new name counts toward the limit: the maker asks after every change to the list, and keeping your own link up to date
    // never takes a name from anyone (it counted before 2026-12-02, and an hour of editing ran out, so the top right link never came)
    const limit = ipKey("list26:ip", ip);
    const [n] = (await run([["INCR", limit], ["EXPIRE", limit, 3600, "NX"]])) as [number];
    if (n > 120) return new Response("too many", { status: 429 });
    if (had.slug && !had.shared) await run([["DEL", listKey(had.slug)], ["DEL", `list26:s:${had.slug}`]]);
    // the next free name: casey, then casey-2, casey-3 … (SET NX, so two people pressing at once can't land on the same one)
    for (let tries = 0; tries < 8; tries++) {
      let slug = code();
      if (base && tries === 0) slug = base;
      else if (base) { const [k] = (await run([["INCR", countKey(base)]])) as [number]; slug = `${base}-${k + 1}`; }
      // free only if neither the locked key nor a plain one from before holds it
      if (locked() && (await readList(run, slug))) continue;
      const [ok] = (await run([["SET", listKey(slug), seal(list), "NX"]])) as [string | null];
      if (ok) {
        // a list shared for the first time counts toward that day on /stats (src/lib/stats.ts): a number, nothing else
        await run([["SET", `list26:b:${by}`, sealMine({ slug, base, shared })], ...(shared ? [["HINCRBY", DAYS, today(), 1]] : [])]);
        return Response.json({ slug });
      }
    }
    return new Response("no free name", { status: 409 });
  } catch {
    return new Response("couldn't save", { status: 502 });
  }
}
