import type { ReactNode } from "react";
import type { RankName } from "../lib/ranks";

// Fixed colours like the achievement pictures: a night-blue shield in the light of its rank.
const NIGHT = "#13294d", LIT = "#f2bc5c", DARK = "#2a4c83";
const COLORS: Record<RankName, [light: string, deep: string]> = {
  Bronze: ["#f0ad73", "#b8743c"], Silver: ["#dfe3ea", "#98a1ae"], Gold: ["#f9d36f", "#cf9a25"], Platinum: ["#99d2c3", "#4f9c8a"],
  Diamond: ["#95cdf7", "#4a8fca"], Master: ["#ffa765", "#d5712a"], Grandmaster: ["#ffa496", "#cf5c4c"], Legend: ["#e1aef7", "#a066c2"],
};
const SHIELD = "M48 6 82 17v31c0 21-14 35-34 43C28 83 14 69 14 48V17Z";

function emblem(name: RankName, light: string, deep: string): ReactNode {
  const stripe = { fill: "none", stroke: light, strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  switch (name) {
    case "Bronze": return <path d="M34 48l14-12 14 12" {...stripe} />;
    case "Silver": return <path d="M34 42l14-12 14 12M34 56l14-12 14 12" {...stripe} />;
    case "Gold": return <><path d="M48 23l6 12.4 13.6 1.9-9.9 9.5 2.4 13.5L48 53.9Z" fill={deep} /><path d="M48 23l-6 12.4-13.6 1.9 9.9 9.5-2.4 13.5L48 53.9Z" fill={light} /></>;
    case "Platinum": return <><path d="M48 22l17 10v20L48 62 31 52V32Z" fill={deep} /><path d="M48 22 31 32v20l17 10Z" fill={light} /><path d="M48 33l8 4.5v9L48 51l-8-4.5v-9Z" fill={NIGHT} /></>;
    case "Diamond": return <><path d="M36 26h24l9 12-21 25-21-25Z" fill={deep} /><path d="M36 26h24l9 12H27Z" fill={light} /><path d="M40 38h16l-8 25Z" fill="#fff" opacity=".55" /></>;
    case "Master": return <><path d="M49 19c2 10 17 16 17 30a18 18 0 0 1-36 0c0-8 5-12 7-19 3 2 5 4 6 8 4-5 6-11 6-19Z" fill={deep} /><path d="M49 40c1 6 8 8 8 15a9 9 0 0 1-18 0c0-6 8-8 10-15Z" fill={light} /></>;
    case "Grandmaster": return [-45, 45].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 48 46)`}>
        <path d="M48 16l5 7v28H43V23Z" fill={light} />
        <path d="M48 16l5 7v28h-5Z" fill={deep} />
        <path d="M37 51h22v5H37ZM45 56h6v11h-6Z" fill={angle < 0 ? light : deep} />
      </g>
    ));
    case "Legend": return <><path d="M28 32l10 9 10-17 10 17 10-9-4 24H32Z" fill={light} /><path d="M32 60h32" stroke={deep} strokeWidth={6} strokeLinecap="round" /><circle cx={48} cy={47} r={3.5} fill={NIGHT} /></>;
  }
}

/** The badge of a rank. `lit` windows of four show the step: one is IV, four is I. Decoration, the name stands next to it. */
export function RankBadge({ name, lit = 0 }: { name: RankName; lit?: number }) {
  const [light, deep] = COLORS[name];
  const wings = name === "Master" || name === "Grandmaster" || name === "Legend";
  return (
    <svg className="rank-badge" viewBox={wings ? "-8 0 112 96" : "8 0 80 96"} aria-hidden="true">
      {wings && <path d="M10 26-5 18c0 10 3 17 9 21l-6-1c2 9 6 14 12 17M86 26l15-8c0 10-3 17-9 21l6-1c-2 9-6 14-12 17" fill={deep} />}
      <path d={SHIELD} fill={NIGHT} stroke={deep} strokeWidth={6} strokeLinejoin="round" />
      <path d="M48 6 14 17v31c0 21 14 35 34 43" fill="none" stroke={light} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      <g transform={lit ? "translate(0 -3)" : "translate(0 3)"}>{emblem(name, light, deep)}</g>
      {lit > 0 && [0, 1, 2, 3].map((i) => <rect key={i} x={29.5 + i * 10} y={66} width={7} height={7} rx={1.5} fill={i < lit ? LIT : DARK} />)}
    </svg>
  );
}
