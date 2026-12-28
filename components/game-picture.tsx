import type { ReactNode } from "react";
import { coverOf } from "../lib/game-covers";
import { gameInfo, type Kind } from "../lib/game-info";

// Our own drawings, in the colours of the achievement pictures, for games without a cover: some publishers forbid
// covers without a licence (docs/WEBSITE.md). They also stand in while a cover loads or cannot be loaded.
const C = "#95cdf7", B = "#6f9fe0", V = "#e1aef7", Y = "#f2bc5c", W = "#ffffff";
const PINK = "#ffa496", GREEN = "#99d2c3", LEAF = "#5fae9c", ORANGE = "#ffa765";
const NIGHT = "#13294d", FOREST = "#173d3b", PLUM = "#38285a", EMBER = "#4b2a2b";

const line = (stroke: string, strokeWidth = 5) =>
  ({ fill: "none", stroke, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

function Cube({ x, y, top, left, right }: { x: number; y: number; top: string; left: string; right: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-16 18-7 0 2-18-7Z" fill={top} /><path d="M-18-7 0 2V22L-18 13Z" fill={left} /><path d="M18-7 0 2V22L18 13Z" fill={right} />
    </g>
  );
}
const Cubes = () => (
  <>
    <Cube x={30} y={56} top={GREEN} left={LEAF} right="#3f8577" />
    <Cube x={66} y={56} top={C} left={B} right="#4a78b8" />
    <Cube x={48} y={33} top={Y} left={ORANGE} right="#d98548" />
  </>
);
const Crosshair = ({ color }: { color: string }) => (
  <><circle cx={48} cy={48} r={24} {...line(color)} /><path d="M48 14v18M48 64v18M14 48h18M64 48h18" {...line(W)} /><circle cx={48} cy={48} r={4} fill={Y} /></>
);
const Tower = ({ x, y, color }: { x: number; y: number; color: string }) => (
  <path transform={`translate(${x} ${y})`} d="M-11-14h6v5h10v-5h6v11l-4 4v13H-7V1l-4-4Z" fill={color} />
);
const Flame = () => (
  <><path d="M48 18c4 12 18 18 18 34a18 18 0 0 1-36 0c0-8 5-11 7-18 4 2 6 5 7 9 4-7 6-15 4-25Z" fill={ORANGE} /><path d="M48 44c2 6 8 8 8 15a8 8 0 0 1-16 0c0-6 6-8 8-15Z" fill={Y} /></>
);

type Art = [background: string, drawing: ReactNode];

/** Drawn on 96 × 96. */
const BY_KIND: Record<Kind, Art> = {
  Action: [EMBER, <path key="a" d="M54 12 24 54h20l-4 30 32-44H52Z" fill={Y} />],
  Adventure: [FOREST, <g key="a"><circle cx={48} cy={48} r={31} fill={W} /><circle cx={48} cy={48} r={24} fill={FOREST} /><path d="m62 34-8 20-20 8 8-20Z" fill={GREEN} /><path d="m62 34-8 20-12-12Z" fill={ORANGE} /></g>],
  "Card & board": [PLUM, <g key="a"><rect x={22} y={24} width={32} height={46} rx={5} fill={V} transform="rotate(-12 38 47)" /><rect x={42} y={24} width={32} height={46} rx={5} fill={W} transform="rotate(10 58 47)" /><path d="m58 36 9 12-9 12-9-12Z" fill={PINK} transform="rotate(10 58 47)" /></g>],
  Fighting: [EMBER, <g key="a"><path d="m48 12 8 18 19-8-8 19 18 7-18 8 8 19-19-8-8 18-8-18-19 8 8-19-18-8 18-7-8-19 19 8Z" fill={ORANGE} /><path d="M36 44a5 5 0 0 1 9 0 5 5 0 0 1 9 0 5 5 0 0 1 8 2v10a10 10 0 0 1-10 9H42a8 8 0 0 1-8-8V46Z" fill={W} /></g>],
  Horror: [PLUM, <g key="a"><path d="M24 76V44a24 24 0 0 1 48 0v32l-8-7-8 7-8-7-8 7-8-7Z" fill={W} /><circle cx={40} cy={44} r={5} fill={PLUM} /><circle cx={57} cy={44} r={5} fill={PLUM} /><ellipse cx={48} cy={57} rx={5} ry={6} fill={PLUM} /></g>],
  MMO: [NIGHT, <g key="a"><path d="M18 78V36h8v7h8v-7h8v14h12V36h8v7h8v-7h8v42Z" fill={B} /><path d="M40 78V66a8 8 0 0 1 16 0v12Z" fill={Y} /><path d="M30 36V18l14 5-14 6M66 36V18l14 5-14 6" {...line(V, 3)} fill={V} /></g>],
  MOBA: [FOREST, <g key="a"><path d="M24 72V28a4 4 0 0 1 4-4h44M24 72h44a4 4 0 0 0 4-4V24M24 72l48-48" {...line(LEAF, 6)} /><Tower x={26} y={70} color={C} /><Tower x={70} y={26} color={PINK} /></g>],
  Party: [PLUM, <g key="a"><rect x={20} y={36} width={36} height={36} rx={8} fill={W} transform="rotate(-10 38 54)" /><g fill={PLUM} transform="rotate(-10 38 54)"><circle cx={30} cy={46} r={4} /><circle cx={38} cy={54} r={4} /><circle cx={46} cy={62} r={4} /></g><rect x={52} y={22} width={26} height={26} rx={6} fill={Y} transform="rotate(14 65 35)" /><g fill={PLUM}><circle cx={60} cy={31} r={3} /><circle cx={70} cy={39} r={3} /></g></g>],
  Racing: [EMBER, <g key="a"><path d="M26 16v66" {...line(W)} /><path d="M29 20h45v36H29Z" fill={W} /><path d="M29 20h15v12H29ZM59 20h15v12H59ZM44 32h15v12H44ZM29 44h15v12H29ZM59 44h15v12H59Z" fill={ORANGE} /></g>],
  RPG: [NIGHT, <g key="a" transform="rotate(45 48 48)"><path d="M48 6l7 11v41H41V17Z" fill={W} /><path d="M48 6l7 11v41h-7Z" fill={C} /><path d="M32 58h32v7H32Z" fill={Y} /><path d="M44 65h8v15h-8Z" fill={ORANGE} /><circle cx={48} cy={84} r={6} fill={Y} /></g>],
  Sandbox: [NIGHT, <Cubes key="a" />],
  Shooter: [NIGHT, <Crosshair key="a" color={C} />],
  Simulation: [FOREST, <g key="a"><path d="M12 34h40v32H12Z" fill={GREEN} /><path d="M55 42h15l14 13v11H55Z" fill={Y} /><path d="M61 47h7l8 8H61Z" fill={FOREST} /><g fill={W} stroke={FOREST} strokeWidth={4}><circle cx={27} cy={68} r={8} /><circle cx={69} cy={68} r={8} /></g></g>],
  Sports: [FOREST, <g key="a"><circle cx={48} cy={48} r={30} fill={W} /><path d="m48 35 13 9-5 15H40l-5-15Z" fill={FOREST} /><path d="M48 35V19M61 44l15-6M56 59l9 13M40 59l-9 13M35 44l-15-6" {...line(FOREST, 4)} /></g>],
  Strategy: [PLUM, <g key="a"><path d="M28 18h10v8h5v-8h10v8h5v-8h10v18l-8 7v18H36V43l-8-7Z" fill={V} /><path d="M30 63h36l6 15H24Z" fill={W} /></g>],
  Survival: [FOREST, <g key="a"><Flame /><path d="m24 82 48-12M24 70l48 12" {...line(GREEN, 6)} /></g>],
};

/** Games most members play have a picture of their own. */
const BY_NAME = new Map<string, Art>([
  ["minecraft", [FOREST, <g key="a"><g transform="translate(-6 10) scale(.92)"><Cubes /></g><g transform="rotate(38 66 34)"><path d="M66 14v46" {...line(ORANGE, 6)} /><path d="M46 24c10-13 30-13 40 0-13-6-27-6-40 0Z" {...line(W, 5)} fill={W} /></g></g>]],
  ["overwatch 2", [EMBER, <g key="a"><path d="M48 12 78 22v24c0 18-12 30-30 38-18-8-30-20-30-38V22Z" fill={ORANGE} /><path d="M48 12 78 22v24c0 18-12 30-30 38Z" fill={Y} /><path d="M52 26 34 52h12l-3 20 19-28H50Z" fill={W} /></g>]],
  ["league of legends", [NIGHT, <g key="a"><path d="M24 72V28a4 4 0 0 1 4-4h44M24 72h44a4 4 0 0 0 4-4V24M24 72l48-48" {...line(B, 6)} /><path d="M30 30 66 66" {...line(C, 4)} strokeDasharray="1 9" /><Tower x={26} y={70} color={Y} /><Tower x={70} y={26} color={V} /></g>]],
  ["fortnite", [PLUM, <g key="a"><path d="M14 44a34 30 0 0 1 68 0c-6-6-14-6-20 0-8-6-20-6-28 0-6-6-14-6-20 0Z" fill={V} /><path d="M34 44a14 30 0 0 1 28 0c-8-6-20-6-28 0Z" fill={C} /><path d="M15 45l25 19M81 45 56 64M35 45l8 19M61 45l-8 19" {...line(W, 2.5)} /><rect x={36} y={62} width={24} height={20} rx={3} fill={Y} /><path d="M36 72h24M48 62v20" {...line(PLUM, 3)} /></g>]],
  ["counter-strike 2", [NIGHT, <g key="a"><circle cx={48} cy={52} r={28} fill={W} /><circle cx={48} cy={52} r={21} fill={NIGHT} /><path d="M48 52V36M48 52l10 7" {...line(Y)} /><path d="M42 14h12M48 14v9M70 26l5 5" {...line(ORANGE, 6)} /><path d="M48 24v8M48 72v8M20 52h8M68 52h8" {...line(PINK, 4)} /></g>]],
]);

/** The house of the logo, for a game or an event without a kind. */
const HOUSE: Art = [NIGHT, <g key="a"><path d="M48 16 80 44v36H16V44Z" fill={B} /><path d="M30 48h13v13H30ZM53 48h13v13H53Z" fill={Y} /><path d="M41 80V68h14v12Z" fill={NIGHT} /></g>];

/** Decorative: the name of the game always stands next to it. As wide as its box. */
export function GamePicture({ name, tags }: { name?: string | null; tags?: string[] }) {
  const kind = name ? gameInfo(name, tags).kinds[0] : undefined;
  const [background, drawing] = BY_NAME.get(name?.toLowerCase() ?? "") ?? (kind ? BY_KIND[kind] : HOUSE);
  const cover = coverOf(name);
  return (
    <div className="game-picture" style={{ background }} aria-hidden="true">
      <svg viewBox="0 0 96 96">{drawing}</svg>
      {/* Next's image optimiser would only shrink pictures that already have the right size. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {cover && <img src={cover.big} srcSet={`${cover.small} 90w, ${cover.big} 264w`} sizes="auto, 132px" width={264} height={352} alt="" loading="lazy" decoding="async" />}
    </div>
  );
}
