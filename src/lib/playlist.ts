// A 2026 top ten as a Spotify playlist (Casey, 2026-12-02): every track of every album, number one's album first.
// Spotify lets a development-mode app sign in only five hand-picked accounts (since 2026-03-09), so people can't sign in with their own.
// Instead one Crate Dig account makes every playlist and hands out its link; people press Save in Spotify to keep it.
//   That account signs in once at /api/spotify/connect (Casey only, through the crate's Google sign-in); its refresh token is kept in
//   Upstash under spotify:owner (sealed with LIST_SECRET when that's set). Spotify ends the sign-in six months after it was given,
//   so it's done again around then; until it is, the Spotify button answers 503 and the maker hides it.
// No names go on a playlist, and the account lets go of each one as soon as it's made, so its library never holds people's lists
// (privacy, 2026-11-30). The same ten in the same order get the same playlist back (pl26:<hash>).
import { createHash } from "node:crypto";
import type { Run } from "@/lib/crate";
import { open, seal } from "@/lib/lock";

export const OWNER = "spotify:owner";
export const SCOPES = "playlist-modify-public playlist-modify-private";
export const STATE = "sp_oauth";
const ID = /^[0-9A-Za-z]{22}$/;

export const app = () => {
  const id = process.env.SPOTIFY_CLIENT_ID?.trim(), secret = process.env.SPOTIFY_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret, basic: Buffer.from(`${id}:${secret}`).toString("base64") } : null;
};

// trade a code (sign-in) or the kept refresh token for an access token
export async function token(body: Record<string, string>) {
  const a = app();
  if (!a) return null;
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: `Basic ${a.basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
    cache: "no-store",
  }).catch(() => null);
  if (!res?.ok) return null;
  return (await res.json()) as { access_token: string; expires_in: number; refresh_token?: string };
}

let access: { value: string; expires: number } | null = null;
async function ownerToken(run: Run) {
  if (access && access.expires > Date.now() + 60_000) return access.value;
  const [kept] = (await run([["GET", OWNER]])) as [string | null];
  const refresh = open(kept);
  if (!refresh) return null;
  const t = await token({ grant_type: "refresh_token", refresh_token: refresh });
  if (!t) return null;
  // Spotify may hand back a new refresh token; keep it, or the next one stops working
  if (t.refresh_token && t.refresh_token !== refresh) await run([["SET", OWNER, seal(t.refresh_token)]]);
  access = { value: t.access_token, expires: Date.now() + t.expires_in * 1000 };
  return access.value;
}
export const ready = async (run: Run) => !!app() && !!(await run([["EXISTS", OWNER]]))[0];

async function api(auth: string, path: string, init: RequestInit = {}) {
  const go = () => fetch(`https://api.spotify.com/v1/${path}`, { ...init, headers: { Authorization: `Bearer ${auth}`, "Content-Type": "application/json", ...init.headers }, cache: "no-store", signal: AbortSignal.timeout(8000) }).catch(() => null);
  let res = await go();
  if (res?.status === 429) {
    const s = +(res.headers.get("Retry-After") ?? "1");
    if (s <= 2) { await new Promise((r) => setTimeout(r, s * 1000)); res = await go(); }
  }
  return res;
}

// an album's tracks as spotify:track URIs, in order (kept a month: albums don't change)
async function tracks(run: Run, auth: string, album: string): Promise<string[] | null> {
  const key = `sp:trk:${album}`;
  const [kept] = (await run([["GET", key]])) as [string | null];
  if (kept) return JSON.parse(kept);
  const uris: string[] = [];
  for (let offset = 0; offset < 200; offset += 50) {
    const res = await api(auth, `albums/${album}/tracks?limit=50&offset=${offset}&market=US`);
    if (!res?.ok) return null;
    const page = (await res.json()) as { items?: { uri: string }[]; next?: string | null };
    uris.push(...(page.items ?? []).map((t) => t.uri));
    if (!page.next) break;
  }
  await run([["SET", key, JSON.stringify(uris), "EX", 60 * 60 * 24 * 30]]);
  return uris;
}

export const cleanIds = (ids: unknown) => (Array.isArray(ids) ? [...new Set(ids.filter((id): id is string => typeof id === "string" && ID.test(id)))].slice(0, 10) : []);

export async function makePlaylist(run: Run, ids: string[], year: string): Promise<{ url: string } | { error: string; status: number }> {
  const key = `pl26:${createHash("sha256").update(`${year}:${ids.join(",")}`).digest("base64url").slice(0, 22)}`;
  const [made] = (await run([["GET", key]])) as [string | null];
  if (made) return { url: `https://open.spotify.com/playlist/${made}` };
  const auth = await ownerToken(run);
  if (!auth) return { error: "not connected", status: 503 };
  const all = await Promise.all(ids.map((id) => tracks(run, auth, id)));
  const uris = all.flatMap((t) => t ?? []);
  if (!uris.length) return { error: "no tracks", status: 502 };
  const res = await api(auth, "me/playlists", {
    method: "POST",
    body: JSON.stringify({ name: `Top 10 of ${year}`, public: true, description: `Ten albums, number one first. Made with Crate Dig, cratedig.me/${year}` }),
  });
  if (!res?.ok) return { error: "couldn't make it", status: 502 };
  const id = ((await res.json()) as { id: string }).id;
  for (let i = 0; i < uris.length; i += 100) {
    const add = await api(auth, `playlists/${id}/items`, { method: "POST", body: JSON.stringify({ uris: uris.slice(i, i + 100) }) });
    if (!add?.ok) return { error: "couldn't fill it", status: 502 };
  }
  // let go of it, so the account's library and profile never list people's picks; the playlist stays open to anyone with its link
  await api(auth, `me/library?uris=${encodeURIComponent(`spotify:playlist:${id}`)}`, { method: "DELETE" });
  await run([["SET", key, id, "EX", 60 * 60 * 24 * 400]]);
  return { url: `https://open.spotify.com/playlist/${id}` };
}
