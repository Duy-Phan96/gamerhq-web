import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { keeper } from "../lib/keep";
import { BACK, DARK, FRONT, LIT } from "../lib/share-scene";
import { ROOF_EDGE, roof } from "./houses";

export const SHARE_SIZE = { width: 1200, height: 630 };

// The renderer reads neither WOFF2 nor variable fonts: two static cuts of the font of the website, Latin letters only.
const fontFile = (name: string) => readFile(join(process.cwd(), "app/fonts", name));
const logoFile = () => readFile(join(process.cwd(), "public/logo-192.png")).then((file) => `data:image/png;base64,${file.toString("base64")}`);
let files: Promise<[Buffer, Buffer, string]> | null = null;
/** The fonts and the logo, read once. */
export async function pictureParts() {
  files ??= Promise.all([fontFile("HankenGrotesk-Medium.ttf"), fontFile("HankenGrotesk-Bold.ttf"), logoFile()]);
  const [medium, bold, logo] = await files;
  return { logo, fonts: [{ name: "Hanken", data: medium, weight: 500 as const }, { name: "Hanken", data: bold, weight: 700 as const }] };
}

/** Without letters the font does not have. The renderer would ask other servers for emojis and foreign scripts. */
export const drawable = (text: string) => text.replace(/[^\u0020-\u007e\u00a0-\u017e\u2013\u2014\u2018\u2019\u201c\u201d\u2026]/gu, " ").replace(/\s+/g, " ").trim();

export const short = (text: string, most: number) => (text.length > most ? `${text.slice(0, most - 1).trimEnd()}…` : text);

/** Our houses in the evening, 1200 × 630, for the bottom of a picture. */
export function Scene({ top }: { top: number }) {
  return (
    <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top }}>
      <defs>
        <linearGradient id="roof-edge" x1="0" x2="1200" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          {ROOF_EDGE.map((color, i) => <stop key={color} offset={i / 2} stopColor={color} />)}
        </linearGradient>
      </defs>
      {BACK.map((d) => <path key={d} d={d} fill="#21406f" />)}
      {FRONT.map((d) => <path key={d} d={d} fill="#0b1d36" />)}
      {FRONT.map((d) => <path key={d} d={roof(d)} fill="none" stroke="url(#roof-edge)" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />)}
      {DARK.map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width={27} height={27} rx={6} fill="#28487f" />)}
      {LIT.map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width={28} height={28} rx={6} fill="#f7c544" />)}
    </svg>
  );
}

type Content = { title: string; lines: string[] };
const FIVE_MINUTES = 5 * 60_000;
const keep = keeper<ArrayBuffer>(FIVE_MINUTES, 60);

/**
 * The picture an app shows next to a shared link: our houses in the evening with a title and up to two lines.
 * Drawing takes a second or more on the server. The words are the key, so a changed event gets a new picture at once.
 */
export async function sharePicture(content: Content) {
  const picture = await keep(JSON.stringify(content), async () => (await draw(content)).arrayBuffer());
  // Short, because a time can change and a streamer can take the card back.
  return new Response(picture, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" } });
}

async function draw({ title, lines }: Content) {
  const { logo, fonts } = await pictureParts();
  const heading = short(drawable(title) || "GamerHQ", 60);
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: "40px 72px", color: "#ffffff", background: "#1a315a", fontFamily: "Hanken" }}>
        <Scene top={0} />
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 38, fontWeight: 700 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn into the picture, not a page */}
          <img src={logo} alt="" width={76} height={76} />
          GamerHQ
        </div>
        <div style={{ display: "flex", marginTop: 14, fontSize: heading.length > 26 ? 58 : 76, fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.02em" }}>{heading}</div>
        {lines.map(drawable).filter(Boolean).slice(0, 2).map((line, i) => (
          <div key={i} style={{ display: "flex", marginTop: i ? 4 : 16, fontSize: 34, color: i ? "#d6e3ff" : "#f7c544" }}>{short(line, 62)}</div>
        ))}
      </div>
    ),
    { ...SHARE_SIZE, fonts },
  );
}
