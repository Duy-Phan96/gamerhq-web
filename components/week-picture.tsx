import { ImageResponse } from "next/og";
import type { WeekRow } from "../lib/event-week";
import { keeper } from "../lib/keep";
import { drawable, pictureParts, Scene, short } from "./share-picture";

/** Upright, as Instagram shows posts. */
export const WEEK_SIZE = { width: 1080, height: 1350 };

export type WeekContent = { label: string; rows: WeekRow[]; more: number };
const keep = keeper<ArrayBuffer>(5 * 60_000, 4);

/** The events of a week as one picture for social media. Titles, games and times only, never names of members or covers. */
export const weekPicture = (content: WeekContent) => keep(JSON.stringify(content), async () => (await draw(content)).arrayBuffer());

async function draw({ label, rows, more }: WeekContent) {
  const { logo, fonts } = await pictureParts();
  // A quiet week gets bigger rows, so that it can be read in a feed and the picture is not half empty.
  const big = rows.length <= 3;
  const [small, large] = big ? [34, 46] : [28, 36];
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: "56px 64px", color: "#ffffff", background: "#1a315a", fontFamily: "Hanken" }}>
        <Scene top={WEEK_SIZE.height - 630} />
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 40, fontWeight: 700 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn into the picture, not a page */}
          <img src={logo} alt="" width={76} height={76} />
          GamerHQ
          <div style={{ display: "flex", marginLeft: "auto", fontSize: 34, fontWeight: 500, color: "#d6e3ff" }}>gamerhq.app/week</div>
        </div>
        <div style={{ display: "flex", marginTop: 36, fontSize: 92, fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.02em" }}>This week</div>
        <div style={{ display: "flex", marginTop: 10, fontSize: 36, color: "#f7c544" }}>{`${label} · Berlin time`}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 34, gap: 14 }}>
          {rows.map(({ day, time, title, game }, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", height: big ? 172 : 98, padding: "0 28px", borderRadius: 22, background: "#0b1d36" }}>
              <div style={{ display: "flex", flexDirection: "column", width: big ? 236 : 190, flexShrink: 0 }}>
                <div style={{ display: "flex", fontSize: small, color: "#d6e3ff" }}>{day}</div>
                <div style={{ display: "flex", fontSize: large, fontWeight: 700, color: "#f7c544", lineHeight: 1.1 }}>{time}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, flexBasis: 0 }}>
                <div style={{ display: "flex", fontSize: large, fontWeight: 700, lineHeight: 1.15 }}>{short(drawable(title) || "Event", big ? 48 : 36)}</div>
                {game && drawable(game) && <div style={{ display: "flex", fontSize: small, color: "#d6e3ff" }}>{short(drawable(game), big ? 34 : 44)}</div>}
              </div>
            </div>
          ))}
          {more > 0 && <div style={{ display: "flex", padding: "0 28px", fontSize: 34, fontWeight: 700 }}>{`and ${more} more on gamerhq.app/week`}</div>}
        </div>
      </div>
    ),
    { ...WEEK_SIZE, fonts },
  );
}
