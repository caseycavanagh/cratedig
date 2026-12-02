// POST /api/playlist { ids, year } → { url }: a 2026 top ten as a Spotify playlist, every track, number one's album first (src/lib/playlist.ts).
// ids are Spotify album ids in ranked order (the s= of a list's address). GET answers { ready } so the maker shows the button only when it works.
import { connection } from "next/server";
import { kv } from "@/lib/kv";
import { ipKey } from "@/lib/lock";
import { cleanIds, makePlaylist, ready } from "@/lib/playlist";

export async function GET() {
  await connection();
  const run = kv();
  return Response.json({ ready: !!run && (await ready(run).catch(() => false)) }, { headers: { "Cache-Control": "public, s-maxage=60" } });
}

export async function POST(req: Request) {
  const run = kv();
  if (!run) return new Response("not set up", { status: 503 });
  const body = (await req.json().catch(() => null)) as { ids?: unknown; year?: unknown } | null;
  const ids = cleanIds(body?.ids), year = /^20\d\d$/.test(String(body?.year ?? "")) ? String(body!.year) : "2026";
  if (!ids.length) return new Response("no albums", { status: 400 });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  try {
    const limit = ipKey("pl26:ip", ip);
    const [n] = (await run([["INCR", limit], ["EXPIRE", limit, 3600, "NX"]])) as [number];
    if (n > 20) return new Response("too many", { status: 429 });
    const made = await makePlaylist(run, ids, year);
    return "url" in made ? Response.json(made) : new Response(made.error, { status: made.status });
  } catch {
    return new Response("couldn't make it", { status: 502 });
  }
}
