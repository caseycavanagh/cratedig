import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { CACHE } from "./page";

// The 1200×630 card a shared link shows (Messages, Slack, Bluesky…): caseycavanagh.com's title card, turned dark like the crate.
// The crate's preview is /og (app/og/route.tsx), the make page's /og/make. The icons are scripts/icons.mjs.

const font = (f: string) => readFile(join(process.cwd(), "assets/fonts", f));
const [regular, medium] = await Promise.all([font("InstrumentSans-Regular.ttf"), font("InstrumentSans-Medium.ttf")]);

// Paper Mono ships as woff2, which ImageResponse can't read; take a .ttf from the same pinned commit on jsDelivr, else stay in Instrument Sans
const PAPER = "paper-design/paper-mono@e6eaeceaef02";
async function paperMono(): Promise<ArrayBuffer | null> {
  try {
    const list = await fetch(`https://data.jsdelivr.com/v1/packages/gh/${PAPER}?structure=flat`, { signal: AbortSignal.timeout(5000) });
    const files: { name: string }[] = (await list.json()).files ?? [];
    const ttf = files.map((f) => f.name).filter((n) => /\.ttf$/i.test(n));
    const pick = ttf.find((n) => /Regular\.ttf$/i.test(n)) ?? ttf.find((n) => !/italic/i.test(n));
    if (!pick) return null;
    const res = await fetch(`https://cdn.jsdelivr.net/gh/${PAPER}${pick}`, { signal: AbortSignal.timeout(5000) });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}
const mono = await paperMono();
const MONO = mono ? "Paper Mono" : "Instrument Sans";

// the record mark, public/vinyl/records-logo.svg
const MARK = [
  "M157.145 0.0252864C160.03 -0.268345 162.5 2.03448 162.5 4.94184V20.1458C162.5 22.7538 160.496 24.9183 157.911 25.2131C83.1157 33.7382 25.0003 97.5464 25 175C25 252.453 83.1156 316.262 157.911 324.787C160.496 325.082 162.5 327.245 162.5 329.853V345.057C162.5 347.965 160.03 350.268 157.145 349.975C68.8822 340.985 0 266.079 0 175C0.000299011 83.9203 68.8823 9.01514 157.145 0.0252864Z",
  "M187.5 4.94282C187.5 2.03527 189.97 -0.268454 192.855 0.0252864C281.118 9.01516 350 83.9211 350 175.001C350 266.08 281.118 340.985 192.855 349.975C189.97 350.269 187.5 347.966 187.5 345.058V329.853C187.5 327.245 189.504 325.082 192.089 324.787C266.884 316.262 325 252.454 325 175.001C325 97.5471 266.884 33.7373 192.089 25.2121C189.504 24.9174 187.5 22.7538 187.5 20.1458V4.94282Z",
  "M157.017 50.6613C159.943 50.2375 162.5 52.5624 162.5 55.5269V70.8483C162.5 73.3761 160.618 75.495 158.133 75.9195C110.937 83.9772 75.0003 125.27 75 175C75 224.729 110.936 266.022 158.133 274.079C160.618 274.504 162.5 276.623 162.5 279.151V294.473C162.5 297.438 159.943 299.763 157.017 299.34C96.5016 290.577 50 238.246 50 175C50.0003 111.753 96.5018 59.4244 157.017 50.6613Z",
  "M187.5 55.5279C187.5 52.5633 190.057 50.2374 192.983 50.6613C253.498 59.4244 300 111.754 300 175.001C300 238.247 253.498 290.576 192.983 299.339C190.057 299.763 187.5 297.438 187.5 294.473V279.151C187.5 276.623 189.381 274.504 191.867 274.079C239.063 266.022 275 224.73 275 175.001C275 125.271 239.064 83.9772 191.867 75.9195C189.381 75.4951 187.5 73.3762 187.5 70.8483V55.5279Z",
  "M156.713 101.879C159.712 101.123 162.5 103.489 162.5 106.59V122.448C162.5 124.733 160.947 126.705 158.79 127.447C139.132 134.215 125 152.948 125 175C125 197.051 139.132 215.785 158.79 222.553C160.947 223.295 162.5 225.266 162.5 227.552V243.409C162.5 246.51 159.712 248.877 156.713 248.121C124.13 239.916 100 210.29 100 175C100 139.709 124.13 110.084 156.713 101.879Z",
  "M187.5 106.59C187.5 103.489 190.287 101.123 193.286 101.878C225.869 110.083 250 139.709 250 175.001C250 210.291 225.869 239.917 193.286 248.122C190.287 248.877 187.5 246.51 187.5 243.41V227.551C187.5 225.266 189.053 223.294 191.21 222.552C210.868 215.784 225 197.052 225 175.001C225 152.949 210.868 134.215 191.21 127.447C189.053 126.705 187.5 124.734 187.5 122.448V106.59Z",
  "M174.622 150.689C188.429 150.689 199.622 161.91 199.622 175.751C199.622 189.593 188.429 200.814 174.622 200.814C160.815 200.814 149.622 189.593 149.622 175.751C149.622 161.91 160.815 150.689 174.622 150.689ZM174.622 170.739C171.861 170.739 169.622 172.983 169.622 175.751C169.622 178.52 171.861 180.764 174.622 180.764C177.383 180.764 179.622 178.52 179.622 175.751C179.622 172.983 177.383 170.739 174.622 170.739Z",
];

const fonts = () => [
  { name: "Instrument Sans", data: regular, weight: 400 as const, style: "normal" as const },
  { name: "Instrument Sans", data: medium, weight: 500 as const, style: "normal" as const },
  ...(mono ? [{ name: "Paper Mono", data: mono, weight: 400 as const, style: "normal" as const }] : []),
];

const mark = (size: number) => (
  <svg width={size} height={size} viewBox="0 0 350 350">
    {MARK.map((d, i) => <path key={i} fill="#ecebe8" fillRule="evenodd" d={d} />)}
  </svg>
);

// a shared record: the cover inset on the left with a little room around it and corners rounded like the crate's (--rec, about 1.1%), the mark top right,
// title, artist, then year and label settled at the bottom. A long title steps down a size and stops at three lines
export function recordCard({ title, artist, facts, cover }: { title: string; artist: string; facts: string; cover: string | null }) {
  const size = title.length > 44 ? 46 : title.length > 22 ? 54 : 66;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#121212", color: "#ecebe8", fontFamily: "Instrument Sans", padding: 56 }}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} width={518} height={518} alt="" style={{ borderRadius: 6, boxShadow: "0 30px 60px -20px #000" }} />
        ) : (
          <div style={{ width: 518, height: 518, borderRadius: 6, background: "#232325", display: "flex", alignItems: "center", justifyContent: "center" }}>{mark(120)}</div>
        )}
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", marginLeft: 66, paddingBottom: 4 }}>
          {mark(44)}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: size, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1.06, lineClamp: 3, display: "block" }}>{title}</div>
            <div style={{ fontSize: 34, color: "#8f8f93", marginTop: 12, lineClamp: 2, display: "block" }}>{artist}</div>
            {facts ? <div style={{ fontFamily: MONO, fontSize: 24, color: "#8f8f93", marginTop: 30 }}>{facts}</div> : null}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": CACHE }, fonts: fonts() },
  );
}

// pictures for apps that take an image and not a link (Instagram, Snapchat, TikTok): a square post and a story.
// A record: its cover big, with title and artist. The crate: a grid of its first covers.
type Pic = { title: string; sub: string; cover: string | null; covers?: string[]; blur?: string | null };
const R = 9; // corner radius on a 900px cover, like the crate's --rec (about 1.1%)

const coverOrGrid = (p: Pic, size: number) =>
  p.covers?.length ? (
    <div style={{ width: size, height: size, display: "flex", flexWrap: "wrap", gap: 12 }}>
      {p.covers.slice(0, 9).map((c, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={c} width={(size - 24) / 3} height={(size - 24) / 3} alt="" style={{ borderRadius: R * 0.6 }} />
      ))}
    </div>
  ) : p.cover ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={p.cover} width={size} height={size} alt="" style={{ borderRadius: R, boxShadow: "0 40px 80px -24px #000" }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: R, background: "#232325", display: "flex", alignItems: "center", justifyContent: "center" }}>{mark(160)}</div>
  );

export function postCard(p: Pic) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#121212", color: "#ecebe8", fontFamily: "Instrument Sans", padding: "100px 140px 0" }}>
        {coverOrGrid(p, 800)}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 44, gap: 24 }}>
          <div style={{ display: "flex", fontSize: 42, letterSpacing: "-0.02em", minWidth: 0, overflow: "hidden", whiteSpace: "nowrap" }}>
            <span style={{ fontWeight: 500 }}>{p.title}</span>
            <span style={{ color: "#8f8f93", marginLeft: 14 }}>{p.sub}</span>
          </div>
          {mark(40)}
        </div>
      </div>
    ),
    { width: 1080, height: 1080, headers: { "Cache-Control": CACHE }, fonts: fonts() },
  );
}

export function storyCard(p: Pic & { foot: string }) {
  const size = p.title.length > 40 ? 64 : p.title.length > 20 ? 76 : 88;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#121212", color: "#ecebe8", fontFamily: "Instrument Sans", padding: "120px 90px 0", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.blur ? <img src={p.blur} width={1080} height={1920} alt="" style={{ position: "absolute", left: 0, top: 0 }} /> : null}
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {mark(60)}
          <span style={{ fontSize: 40, fontWeight: 500 }}>Crate Dig</span>
        </div>
        <div style={{ display: "flex", marginTop: 256 }}>{coverOrGrid(p, 900)}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 80 }}>
          <div style={{ fontSize: size, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1.05, lineClamp: 2, display: "block" }}>{p.title}</div>
          <div style={{ fontSize: 52, color: "#c9c9cc", marginTop: 14, lineClamp: 1, display: "block" }}>{p.sub}</div>
          <div style={{ fontFamily: MONO, fontSize: 34, color: "#a5a5aa", marginTop: 40 }}>{p.foot}</div>
        </div>
      </div>
    ),
    { width: 1080, height: 1920, headers: { "Cache-Control": CACHE }, fonts: fonts() },
  );
}

// title big, sub under it in gray, a small mono line along the bottom with the domain the card was asked for
export function titleCard({ title, sub, foot, host }: { title: string; sub: string; foot: string; host: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 96, background: "#121212", color: "#ecebe8", fontFamily: "Instrument Sans" }}>
        <svg width="64" height="64" viewBox="0 0 350 350">
          {MARK.map((d, i) => <path key={i} fill="#ecebe8" fillRule="evenodd" d={d} />)}
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 100, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{title}</div>
          <div style={{ fontSize: 50, color: "#8f8f93", marginTop: 18, letterSpacing: "-0.01em" }}>{sub}</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 72, fontFamily: MONO, fontSize: 30, color: "#8f8f93" }}>
            <span>{foot}</span>
            <span>{host}</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": CACHE },
      fonts: [
        { name: "Instrument Sans", data: regular, weight: 400, style: "normal" },
        { name: "Instrument Sans", data: medium, weight: 500, style: "normal" },
        ...(mono ? [{ name: "Paper Mono", data: mono, weight: 400 as const, style: "normal" as const }] : []),
      ],
    },
  );
}

// the 2026 cards' band (pick B from the square sheet, 2026-11-30): mark and title centered, the title on two lines (split before " of "),
// the mark lined up with the title's top, so an app that crops the picture to its middle 630 px square still shows all of it
function band2026(title: string, fg: string) {
  const cut = title.lastIndexOf(" of ");
  const lines = cut > 0 ? [title.slice(0, cut), title.slice(cut + 1)] : [title];
  return (
    <div style={{ height: 200, display: "flex", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 24 }}>
        <svg width={52} height={52} viewBox="0 0 350 350" style={{ marginTop: MARK_TOP }}>
          {MARK.map((d, i) => <path key={i} fill={fg} fillRule="evenodd" d={d} />)}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 54, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1.04 }}>
          {lines.map((l, i) => <span key={i} style={{ whiteSpace: "nowrap" }}>{l}</span>)}
        </div>
      </div>
    </div>
  );
}
const MARK_TOP = 8;

// a shared top 10 (/og/2026): the title card in the list's own colors, its title over its ten covers.
// Without covers (an old link) the numbers stand alone. A missing cover is a soft square
export function top10Card({ title, bg, fg, n, covers = [] }: { title: string; bg: string; fg: string; n: string; covers?: (string | null)[] }) {
  const any = covers.some(Boolean);
  // a tenth of the text color over the background (satori has no color-mix)
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) || 0;
  const soft = `rgb(${[0, 1, 2].map((i) => Math.round(ch(fg, i) * 0.1 + ch(bg, i) * 0.9)).join(",")})`;
  const logo = (px: number) => (
    <svg width={px} height={px} viewBox="0 0 350 350">
      {MARK.map((d, i) => <path key={i} fill={fg} fillRule="evenodd" d={d} />)}
    </svg>
  );
  // with covers (Casey's pick H, 2026-11-24; B from the square sheet, 2026-11-30): apps that crop the picture to its middle 630 px square
  // (WhatsApp, Slack's small preview) still get the whole title (band2026). Then the ten covers, five across, 215 px each, centered, no numbers;
  // a missing cover is a soft square
  if (any) {
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", background: bg, color: fg, fontFamily: "Instrument Sans" }}>
          {band2026(title, fg)}
          <div style={{ display: "flex", flexWrap: "wrap", width: 1075 }}>
            {Array.from({ length: 10 }, (_, i) =>
              covers[i] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={covers[i] as string} width={215} height={215} alt="" style={{ objectFit: "cover" }} />
              ) : (
                <div key={i} style={{ width: 215, height: 215, background: soft }} />
              ),
            )}
          </div>
        </div>
      ),
      { width: 1200, height: 630, headers: { "Cache-Control": CACHE }, fonts: fonts() },
    );
  }
  // no covers to show (an empty list, or none could be fetched): the name big, the ten places as numbers
  const size = title.length > 34 ? 76 : title.length > 24 ? 88 : 100;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 96, background: bg, color: fg, fontFamily: "Instrument Sans" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {logo(48)}
          <span style={{ fontSize: 30, fontWeight: 500 }}>Crate Dig</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: size, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1.05, lineClamp: 2, display: "block" }}>{title}</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 64, fontSize: 40, fontWeight: 500, color: n }}>
            {Array.from({ length: 10 }, (_, i) => <span key={i}>{i + 1}</span>)}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": CACHE }, fonts: fonts() },
  );
}

// the maker itself, before anyone's list (/og/2026 with no records; Casey's pick C, 2026-11-30): a shared list's band and grid (H) in Night,
// with "Make your top 10 of 2026" and the year's records faded under the page color, so they read as the year and not as someone's picks.
// Without covers the ten places are soft squares with their numbers
export function blank2026Card({ title, covers = [] }: { title: string; covers?: (string | null)[] }) {
  const bg = "#121212", fg = "#ffffff", soft = "#2a2a2a";
  const any = covers.some(Boolean);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", background: bg, color: fg, fontFamily: "Instrument Sans" }}>
        {band2026(title, fg)}
        <div style={{ display: "flex", flexWrap: "wrap", width: 1075 }}>
          {Array.from({ length: 10 }, (_, i) =>
            any && covers[i] ? (
              <div key={i} style={{ position: "relative", width: 215, height: 215, display: "flex" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={covers[i] as string} width={215} height={215} alt="" style={{ objectFit: "cover" }} />
                <div style={{ position: "absolute", left: 0, top: 0, width: 215, height: 215, background: bg, opacity: 0.55 }} />
              </div>
            ) : (
              <div key={i} style={{ width: 215, height: 215, background: soft, border: `1px solid ${bg}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, color: "rgba(255,255,255,.45)" }}>
                {any ? "" : String(i + 1)}
              </div>
            ),
          )}
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": CACHE }, fonts: fonts() },
  );
}
