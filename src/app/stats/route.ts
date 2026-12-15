import { connection } from "next/server";
import { kv } from "@/lib/kv";
import { signedIn } from "@/lib/auth";
import { missing } from "@/lib/page";
import { numbers, signups } from "@/lib/stats";

// /stats: Casey's private count of 2026 lists (src/lib/stats.ts). Only a device signed in with Google (src/lib/auth.ts) sees it;
// anyone else gets the same 404 as an address that doesn't exist, so the page doesn't say it's there. Counts, plus the coming soon signups
// (each address and the day it came in, newest first; Casey 2026-12-15). Never stored or cached.
const notFound = await missing("private, no-store");
const fmt = (n: number) => n.toLocaleString("en-US");
const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const when = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" });
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

export async function GET(req: Request) {
  await connection();
  const run = kv();
  if (!run || !(await signedIn(req, run).catch(() => false))) return notFound();
  let n: Awaited<ReturnType<typeof numbers>>, people: Awaited<ReturnType<typeof signups>>;
  try { [n, people] = await Promise.all([numbers(run), signups(run)]); } catch { return new Response("Couldn’t read the numbers. Try again in a moment.", { status: 502, headers: { "Cache-Control": "no-store" } }); }
  const earlier = n.shared - n.byDay.reduce((s, [, c]) => s + c, 0);
  const rows = [...n.byDay.map(([d, c]) => [day(d), c] as const), ...(earlier > 0 ? [["Earlier", earlier] as const] : [])];
  const tile = (v: number, label: string) => `<div class="t"><b>${fmt(v)}</b><span>${label}</span></div>`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#121212">
<meta name="robots" content="noindex, nofollow">
<title>Numbers · Crate Dig</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/vinyl/tokens.css">
<style>
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:400 var(--fs-3)/1.4 var(--sans);-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;
  padding:max(32px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(32px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}
main{max-width:560px;margin:0 auto;display:grid;gap:32px}
header{display:flex;align-items:center;gap:10px}
header img{width:24px;height:24px}
h1{margin:0;font-size:var(--fs-4);font-weight:var(--w-name)}
h2{margin:0 0 12px;font-size:var(--fs-2);font-weight:500;color:var(--m)}
.lead b{display:block;font-size:var(--fs-d);font-weight:500;line-height:1;letter-spacing:-.03em}
.lead span{display:block;margin-top:8px;font-size:var(--fs-4);color:var(--t1)}
.g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.t{background:var(--sheet);border-radius:var(--r-in);padding:14px 16px;display:grid;gap:2px;min-width:0}
.t b{font-size:var(--fs-5);font-weight:500;line-height:1.15}
.t span{font-size:var(--fs-2);color:var(--t2)}
ul{list-style:none;margin:0;padding:6px;background:var(--sheet);border-radius:var(--r-panel)}
li{display:flex;justify-content:space-between;gap:16px;padding:10px 12px;border-radius:var(--r-in)}
li+li{box-shadow:0 -1px 0 var(--line);border-radius:0}
li span{color:var(--t1)}
li .e{min-width:0;overflow-wrap:anywhere}
li time{flex:none;color:var(--t2)}
.none{color:var(--t3);margin:0}
footer{font-size:var(--fs-1);color:var(--t3)}
@media (max-width:700px){.lead b{font-size:var(--fs-d-ph)}}
</style>
</head>
<body>
<main>
<header><img src="/vinyl/records-logo.svg" alt=""><h1>Crate Dig</h1></header>
<section class="lead"><b>${fmt(n.shared)}</b><span>Top 10 lists shared</span></section>
<section><h2>Lists</h2><div class="g">${tile(n.named, "With a name")}${tile(n.unnamed, "Without a name")}${tile(n.started, "Started")}${tile(n.counted, "In the chart")}</div></section>
<section><h2>Shared by day</h2>${rows.length ? `<ul>${rows.map(([d, c]) => `<li><span>${d}</span><b>${fmt(c)}</b></li>`).join("")}</ul>` : `<p class="none">None yet</p>`}</section>
<section><h2>Also</h2><div class="g">${tile(n.albums, "Albums picked")}${tile(n.emails, "Email signups")}</div></section>
<section><h2>Email signups</h2>${people.length ? `<ul>${people.map((p) => `<li><span class="e">${esc(p.email)}</span><time>${when(p.at)}</time></li>`).join("")}</ul>` : `<p class="none">None yet</p>`}</section>
<footer>Days are New York time.</footer>
</main>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}
