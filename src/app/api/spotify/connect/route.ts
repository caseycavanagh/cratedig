// Off to Spotify to sign in the Crate Dig account that makes everyone's playlists (src/lib/playlist.ts). Casey only: the device must be
// signed in to edit the crate with Google first. Spotify asks which account; pick the Crate Dig one, not your own.
import { randomBytes } from "node:crypto";
import { connection } from "next/server";
import { kv } from "@/lib/kv";
import { setCookie, signedIn } from "@/lib/auth";
import { origin } from "@/lib/page";
import { SCOPES, STATE, app } from "@/lib/playlist";

export async function GET(req: Request) {
  await connection();
  const a = app(), run = kv();
  if (!a || !run) return Response.json({ error: "Spotify isn't set up" }, { status: 404 });
  if (!(await signedIn(req, run))) return Response.redirect(new URL("/api/auth/google?back=/api/spotify/connect", origin(req)), 302);
  const state = randomBytes(24).toString("base64url");
  const to = new URL("https://accounts.spotify.com/authorize");
  to.search = new URLSearchParams({
    client_id: a.id,
    response_type: "code",
    redirect_uri: `${origin(req)}/api/spotify/callback`,
    scope: SCOPES,
    state,
    show_dialog: "true",
  }).toString();
  const headers = new Headers({ Location: to.toString(), "Cache-Control": "no-store" });
  headers.append("Set-Cookie", setCookie(req, STATE, state, 600));
  return new Response(null, { status: 302, headers });
}
