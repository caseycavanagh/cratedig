import { blank2026Card, top10Card } from "@/lib/og";
import { colors, covers, yearCovers } from "@/lib/top10";

// /og/2026: a shared top 10's link preview, in the colors it was made in, with its covers (d, m, c, o as in the list's own address). ?by=Sam&t=c, or t=x&bg=…&fg=… (src/lib/top10.ts)

// the picture says what the list is; whose it is rides in the link's own title under it (og:title, whose() in src/lib/top10.ts)
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  // no records in the address: a link to the maker itself (public/top10.html), which invites you to make one
  if (!["d", "m", "c", "s"].some((k) => q.get(k))) return blank2026Card({ title: "Make your top 10 of 2026", covers: await yearCovers() });
  return top10Card({ title: "My top 10 albums of 2026", ...colors(q), covers: await covers(q) });
}
