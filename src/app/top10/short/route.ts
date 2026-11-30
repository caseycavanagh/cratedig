import { missing, og, page } from "@/lib/page";
import { listFor } from "@/lib/short";
import { cardQuery, whose } from "@/lib/top10";

// "/2026/<name>" (a short link, src/lib/short.ts) is rewritten here (next.config.ts): the list it names, shown as at /2026?…
// The page reads its list from window.LISTQ instead of its address, so the address stays short. A name nobody has gets the 404.
// Kept only briefly: sharing again from the same browser changes the list behind the name.
const notFound = await missing();
// a rewritten request still carries the address it was asked for (/2026/casey), so the name is read from the path, else from ?slug=
const slugIn = (req: Request) => { const u = new URL(req.url); return u.pathname.match(/^\/2026\/([a-z0-9-]{1,40})\/?$/)?.[1] ?? u.searchParams.get("slug") ?? ""; };
const show = await page("index.html", async (html, req) => {
  const slug = slugIn(req), q = await listFor(slug).catch(() => null);
  if (!q) return null;
  const title = whose(q.get("by"));
  const tagged = og(html, {
    "og:title": title,
    "og:description": "Ten records of 2026, in order. Make yours on Crate Dig.",
    "og:url": `/2026/${slug}`,
    "og:image": `/og/2026?${cardQuery(q)}`,
    "og:image:alt": title,
  });
  return tagged.replace("<head>", `<head>\n<script>window.LISTQ=${JSON.stringify(`?${q}`).replace(/</g, "\\u003c")}</script>`);
}, "public, max-age=0, s-maxage=10, stale-while-revalidate=60");

export async function GET(req: Request) {
  const q = await listFor(slugIn(req)).catch(() => null);
  return q ? show(req) : notFound();
}
