// Back from Spotify (src/lib/playlist.ts): keep the Crate Dig account's refresh token, sealed, and say so in plain words.
import { connection } from "next/server";
import { kv } from "@/lib/kv";
import { cookie, setCookie, signedIn } from "@/lib/auth";
import { seal } from "@/lib/lock";
import { origin } from "@/lib/page";
import { OWNER, STATE, token } from "@/lib/playlist";

export async function GET(req: Request) {
  await connection();
  const run = kv(), q = new URL(req.url).searchParams, state = cookie(req, STATE);
  const headers = new Headers({ "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" });
  headers.append("Set-Cookie", setCookie(req, STATE, "", 0));
  const say = (text: string, status = 200) => new Response(text, { status, headers });
  if (!run || !(await signedIn(req, run))) return say("Sign in to edit the crate first.", 403);
  if (!state || q.get("state") !== state || !q.get("code")) return say("That sign-in didn’t go through. Try again.", 400);
  const t = await token({ grant_type: "authorization_code", code: q.get("code")!, redirect_uri: `${origin(req)}/api/spotify/callback` });
  if (!t?.refresh_token) return say("Spotify didn’t let that account in. Check it’s added under User Management.", 502);
  await run([["SET", OWNER, seal(t.refresh_token)]]);
  return say("Spotify is connected. Playlists will come from this account.");
}
