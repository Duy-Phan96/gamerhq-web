import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const SHARE_SIZE = { width: 1200, height: 630 };

// The renderer reads neither WOFF2 nor variable fonts: two static cuts of the font of the website, Latin letters only.
const fontFile = (name: string) => readFile(join(process.cwd(), "app/fonts", name));
let fonts: Promise<[Buffer, Buffer]> | null = null;

const BACK = ["M-60 630V430L40 380 120 440V630Z", "M120 630V408L190 350 259 408V630Z", "M600 630V440L686 368 771 440V630Z", "M775 630V450L855 394 935 450V630Z", "M939 630V408L1009 350 1079 408V630Z", "M1085 630V460L1172 394 1260 460V630Z", "M262 630V470L352 394 443 470V630Z", "M447 630V396L522 336 597 396V630Z"];
const FRONT = ["M30 630V518L120 444 210 518V630Z", "M222 630V488L302 422 382 488V630Z", "M394 630V528L489 449 584 528V630Z", "M596 630V498L676 432 756 498V630Z", "M768 630V518L858 444 948 518V630Z", "M960 630V488L1040 422 1120 488V630Z", "M1132 630V528L1227 449V630Z"];
const LIT = [[72, 537], [140, 537], [319, 505], [438, 548], [633, 560], [810, 537], [878, 537], [1057, 505], [1176, 548]];
const DARK = [[259, 505], [259, 550], [319, 550], [510, 548], [633, 515], [693, 515], [693, 560], [997, 505], [997, 550], [1057, 550]];

/** Without letters the font does not have. The renderer would ask other servers for emojis and foreign scripts. */
export const drawable = (text: string) => text.replace(/[^\u0020-\u007e\u00a0-\u017e\u2013\u2014\u2018\u2019\u201c\u201d\u2026]/gu, " ").replace(/\s+/g, " ").trim();

const short = (text: string, most: number) => (text.length > most ? `${text.slice(0, most - 1).trimEnd()}…` : text);

/** The picture an app shows next to a shared link: our houses in the evening with a title and up to two lines. */
export async function sharePicture({ title, lines }: { title: string; lines: string[] }) {
  fonts ??= Promise.all([fontFile("HankenGrotesk-Medium.ttf"), fontFile("HankenGrotesk-Bold.ttf")]);
  const [medium, bold] = await fonts;
  const heading = short(drawable(title) || "GamerHQ", 60);
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: "52px 72px", color: "#ffffff", background: "#1a315a", fontFamily: "Hanken" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          {BACK.map((d) => <path key={d} d={d} fill="#21406f" />)}
          {FRONT.map((d) => <path key={d} d={d} fill="#0b1d36" />)}
          {DARK.map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width={27} height={27} rx={6} fill="#28487f" />)}
          {LIT.map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width={28} height={28} rx={6} fill="#f2bc5c" />)}
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 38, fontWeight: 700 }}>
          <svg width="48" height="42" viewBox="7 9 82 74">
            <path d="M19 50V44.5Q19 40.5 22 37.8L42.6 19.4Q48 14.6 53.4 19.4L74 37.8Q77 40.5 77 44.5V50" fill="none" stroke="#ffffff" strokeWidth={9} />
            <rect x={7} y={47} width={23} height={35} rx={9} fill="#ffffff" />
            <rect x={66} y={47} width={23} height={35} rx={9} fill="#ffffff" />
            <rect x={38} y={47} width={20} height={20} rx={4.5} fill="#f2bc5c" />
          </svg>
          GamerHQ
        </div>
        <div style={{ display: "flex", marginTop: 26, fontSize: heading.length > 26 ? 58 : 76, fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.02em" }}>{heading}</div>
        {lines.map(drawable).filter(Boolean).slice(0, 2).map((line, i) => (
          <div key={i} style={{ display: "flex", marginTop: i ? 4 : 16, fontSize: 34, color: i ? "#d6e3ff" : "#f2bc5c" }}>{short(line, 62)}</div>
        ))}
      </div>
    ),
    {
      ...SHARE_SIZE,
      fonts: [{ name: "Hanken", data: medium, weight: 500 }, { name: "Hanken", data: bold, weight: 700 }],
      // Short, because a time can change and a streamer can take the card back.
      headers: { "Cache-Control": "public, max-age=300" },
    },
  );
}
