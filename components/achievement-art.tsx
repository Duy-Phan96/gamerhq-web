import type { ReactNode } from "react";
import { designedPicture, pictureOf } from "../lib/achievement-pictures";
import type { Picture } from "../lib/achievement-pictures";

// Brand colours: light blues, rank colours, and amber for light. N is the night behind the picture.
const C = "#95cdf7", B = "#6f9fe0", V = "#e1aef7", Y = "#f2bc5c", W = "#ffffff", N = "#13294d";
const PINK = "#ffa496", GREEN = "#99d2c3", LEAF = "#5fae9c", ORANGE = "#ffa765";

const STAR = "M48 20l8.6 17.4 19.2 2.8-13.9 13.6 3.3 19.1L48 63.9 30.8 72.9l3.3-19.1-13.9-13.6 19.2-2.8Z";
const HEART = "M48 76 22 50a16 16 0 0 1 0-22 16 16 0 0 1 22 0l4 4 4-4a16 16 0 0 1 22 0 16 16 0 0 1 0 22Z";

const line = (stroke: string, strokeWidth = 5) =>
  ({ fill: "none", stroke, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" }) as const;
const at = (x: number, y: number, scale: number) => `translate(${x} ${y}) scale(${scale}) translate(-48 -48)`;

function Person({ x, y, scale = 1, color }: { x: number; y: number; scale?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color} stroke={N} strokeWidth={3}>
      <path d="M-19 36v-8a19 19 0 0 1 38 0v8Z" />
      <circle cy={-4} r={12} />
    </g>
  );
}

function Microphone({ color, waves = 0 }: { color: string; waves?: number }) {
  return (
    <>
      <path d="M30 44v4a18 18 0 0 0 36 0v-4M48 67v11M37 78h22" {...line(W)} />
      <rect x={37} y={18} width={22} height={40} rx={11} fill={color} />
      <path d="M43 30h10M43 38h10" {...line(N, 3)} />
      {waves > 0 && <path d="M20 34a24 24 0 0 0 0 24M76 34a24 24 0 0 1 0 24" {...line(C, 4)} />}
      {waves > 1 && <path d="M11 28a36 36 0 0 0 0 36M85 28a36 36 0 0 1 0 36" {...line(V, 4)} />}
    </>
  );
}

function Calendar({ color, children }: { color: string; children: ReactNode }) {
  return (
    <>
      <rect x={18} y={24} width={60} height={54} rx={8} fill={W} />
      <path d="M26 24h44a8 8 0 0 1 8 8v8H18v-8a8 8 0 0 1 8-8Z" fill={color} />
      <path d="M33 18v12M63 18v12" {...line(Y)} />
      {children}
    </>
  );
}

function Burst({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`} {...line(color, 4)}>
      {Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45})`} d={`M0 ${-size * 0.4}V${-size}`} />)}
    </g>
  );
}

/** Drawn on 96 × 96 in the colours of the site. */
const ART: Record<Picture, ReactNode> = {
  trophy: (
    <>
      <path d="M30 28H16c0 14 6 22 18 23M66 28h14c0 14-6 22-18 23" {...line(ORANGE)} />
      <path d="M28 20h40v18a20 20 0 0 1-40 0Z" fill={Y} />
      <path d="M44 56h8v12h12v8H32v-8h12Z" fill={ORANGE} />
      <path d="M36 27v12" {...line(W, 4)} />
    </>
  ),
  "server-booster": (
    <>
      <path d="M28 22h40l16 20-36 38L12 42Z" fill={C} />
      <path d="M12 42h22l14 38Z" fill={B} />
      <path d="M62 42h22L48 80Z" fill={V} />
      <path d="M34 42l14-20 14 20Z" fill={W} />
    </>
  ),
  "first-game": (
    <>
      <path d="M29 32h38a19 19 0 0 1 18 24l-3 13a9 9 0 0 1-16 3l-7-9H37l-7 9a9 9 0 0 1-16-3l-3-13a19 19 0 0 1 18-24Z" fill={V} />
      <path d="M31 41v14M24 48h14" {...line(W, 6)} />
      <circle cx={63} cy={52} r={4.5} fill={Y} /><circle cx={72} cy={44} r={4.5} fill={C} />
    </>
  ),
  collector: (
    <>
      <rect x={18} y={28} width={32} height={44} rx={5} fill={B} transform="rotate(-14 34 50)" />
      <rect x={46} y={28} width={32} height={44} rx={5} fill={V} transform="rotate(14 62 50)" />
      <rect x={31} y={22} width={34} height={50} rx={5} fill={C} stroke={N} strokeWidth={3} />
      <path d={STAR} transform={at(48, 45, 0.42)} fill={Y} />
      <path d="M38 64h20" {...line(N, 4)} />
    </>
  ),
  "first-mate": (
    <>
      <Person x={34} y={44} color={C} /><Person x={62} y={44} color={V} />
      <path d="M48 14v10M36 18l4 7M60 18l-4 7" {...line(Y, 4)} />
    </>
  ),
  "squad-goals": (
    <>
      <Person x={26} y={42} scale={0.85} color={C} /><Person x={70} y={42} scale={0.85} color={V} />
      <Person x={48} y={44} scale={1.05} color={Y} />
    </>
  ),
  "event-regular": <Calendar color={B}><path d="M34 58l10 10 19-20" {...line(B, 7)} /></Calendar>,
  "event-legend": <Calendar color={V}><path d={STAR} transform={at(48, 60, 0.55)} fill={ORANGE} /></Calendar>,
  "party-starter": (
    <>
      <path d="M16 80l16-44 28 28Z" fill={Y} />
      <path d="M27 50l19 19-10 4-14-14Z" fill={ORANGE} />
      <path d="M46 40c2-8 0-14-4-20M56 50c8-2 16 0 20 6M52 44l20-20" {...line(C, 4)} />
      <circle cx={58} cy={18} r={4} fill={PINK} /><circle cx={80} cy={40} r={4} fill={V} />
      <circle cx={30} cy={24} r={4} fill={GREEN} /><circle cx={70} cy={72} r={4} fill={PINK} />
    </>
  ),
  "community-host": (
    <>
      <path d="M50 38l12 12-34 32a7 7 0 0 1-10-10Z" fill={B} />
      <circle cx={62} cy={36} r={18} fill={C} />
      <path d="M52 30l16 16M60 23l15 15M72 26L52 46" {...line(N, 2.5)} />
      <path d="M26 22v12M20 28h12M76 66v10M71 71h10" {...line(Y, 4)} />
    </>
  ),
  "host-legend": (
    <>
      <path d="M14 34l18 14 16-28 16 28 18-14-8 34H22Z" fill={Y} />
      <rect x={22} y={70} width={52} height={8} rx={2} fill={ORANGE} />
      <circle cx={48} cy={57} r={6} fill={V} /><circle cx={32} cy={59} r={4} fill={C} /><circle cx={64} cy={59} r={4} fill={C} />
    </>
  ),
  "voice-rookie": <Microphone color={C} />,
  "voice-regular": <Microphone color={B} waves={1} />,
  "voice-veteran": <Microphone color={Y} waves={2} />,
  "voice-legend": (
    <>
      <path d="M22 56V48a26 26 0 0 1 52 0v8" {...line(C, 7)} />
      <rect x={14} y={50} width={17} height={28} rx={7} fill={V} /><rect x={65} y={50} width={17} height={28} rx={7} fill={V} />
      <path d={STAR} transform={at(48, 56, 0.5)} fill={Y} />
    </>
  ),
  chatterbox: (
    <>
      <path d="M40 36h36a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8v11L64 70H40a8 8 0 0 1-8-8V44a8 8 0 0 1 8-8Z" fill={V} />
      <path d="M20 18h38a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H34L22 66V54h-2a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z" fill={C} stroke={N} strokeWidth={3} />
      <circle cx={27} cy={36} r={4} fill={N} /><circle cx={39} cy={36} r={4} fill={N} /><circle cx={51} cy={36} r={4} fill={N} />
    </>
  ),
  "thank-you": (
    <>
      <rect x={14} y={30} width={68} height={46} rx={6} fill={C} />
      <path d="M16 74l24-22M80 74L56 52" {...line(B, 4)} />
      <path d="M16 33l32 26 32-26" fill={W} stroke={B} strokeWidth={4} strokeLinejoin="round" />
      <path d={HEART} transform={at(48, 34, 0.5)} fill={PINK} />
    </>
  ),
  "much-appreciated": (
    <>
      <path d={HEART} transform={at(48, 48, 1.08)} fill={PINK} />
      <path d="M25 42a10 10 0 0 1 8-11" {...line(W, 5)} />
    </>
  ),
  "community-favorite": (
    <>
      <path d={STAR} transform={at(48, 48, 1.22)} fill={Y} />
      <path d={HEART} transform={at(48, 50, 0.4)} fill={PINK} />
    </>
  ),
  "unsung-hero": (
    <>
      <circle cx={48} cy={30} r={20} fill={ORANGE} opacity={0.35} />
      <path d="M48 12c10 10 12 16 12 21a12 12 0 0 1-24 0c0-5 2-11 12-21Z" fill={ORANGE} />
      <path d="M48 24c5 5 6 8 6 11a6 6 0 0 1-12 0c0-3 1-6 6-11Z" fill={Y} />
      <path d="M36 50h24v24H36Z" fill={W} /><path d="M54 50h6v24h-6Z" fill={C} />
      <path d="M26 74h44l-5 8H31Z" fill={V} />
    </>
  ),
  "helping-hand": (
    <>
      <circle cx={48} cy={48} r={24} fill="none" stroke={W} strokeWidth={16} />
      <circle cx={48} cy={48} r={24} fill="none" stroke={PINK} strokeWidth={16} strokeDasharray="18.85 18.85" strokeDashoffset={9.4} />
      <circle cx={48} cy={48} r={32} {...line(C, 3)} />
    </>
  ),
  "community-hero": (
    <>
      <path d="M48 12l30 10v22c0 20-13 32-30 40-17-8-30-20-30-40V22Z" fill={B} />
      <path d="M48 12v72c-17-8-30-20-30-40V22Z" fill={C} />
      <path d={STAR} transform={at(48, 46, 0.72)} fill={Y} />
    </>
  ),
  "grateful-gamer": (
    <>
      <path d="M29 42h38a17 17 0 0 1 16 22l-3 11a8 8 0 0 1-15 2l-5-7H36l-5 7a8 8 0 0 1-15-2l-3-11a17 17 0 0 1 16-22Z" fill={B} />
      <path d="M31 49v12M25 55h12" {...line(W, 5)} />
      <circle cx={63} cy={59} r={4} fill={Y} /><circle cx={71} cy={52} r={4} fill={C} />
      <path d={HEART} transform={at(48, 24, 0.5)} fill={PINK} />
    </>
  ),
  "social-butterfly": (
    <>
      <path d="M46 44C38 20 16 16 14 28c-2 14 14 24 32 22ZM50 44c8-24 30-28 32-16 2 14-14 24-32 22Z" fill={V} />
      <path d="M46 50C30 50 20 60 24 70c5 10 19 2 22-16ZM50 50c16 0 26 10 22 20-5 10-19 2-22-16Z" fill={C} />
      <circle cx={27} cy={32} r={4} fill={Y} /><circle cx={69} cy={32} r={4} fill={Y} />
      <path d="M48 38v34M48 38l-7-12M48 38l7-12" {...line(W, 4)} />
    </>
  ),
  "night-owl": (
    <>
      <path d="M76 14a13 13 0 1 0 8 20 11 11 0 0 1-8-20Z" fill={Y} />
      <path d="M22 26l12 6h22l12-6v32a23 23 0 0 1-46 0Z" fill={V} />
      <path d="M33 58h24v8a12 12 0 0 1-24 0Z" fill={C} />
      <circle cx={35} cy={45} r={10} fill={W} /><circle cx={55} cy={45} r={10} fill={W} />
      <circle cx={36} cy={46} r={5} fill={N} /><circle cx={54} cy={46} r={5} fill={N} />
      <path d="M41 53h8l-4 7Z" fill={ORANGE} />
    </>
  ),
  "early-bird": (
    <>
      <path d="M48 12v9M21 23l6 6M75 23l-6 6M10 50h8M78 50h8" {...line(Y, 4)} />
      <path d="M24 56a24 24 0 0 1 48 0Z" fill={Y} />
      <path d="M28 50c6-10 24-12 30 0l12 2-10 6c-2 12-12 18-22 16L20 80l6-14c-2-6-1-11 2-16Z" fill={B} stroke={N} strokeWidth={2} />
      <circle cx={52} cy={52} r={3} fill={W} /><path d="M32 58c4 8 12 8 16 4" {...line(C, 4)} />
    </>
  ),
  "leet-timing": (
    <>
      <path d="M28 72v6M68 72v6" {...line(V, 6)} />
      <rect x={10} y={26} width={76} height={46} rx={8} fill={V} /><rect x={16} y={32} width={64} height={34} rx={4} fill={N} />
      <path d="M23 40v18M31 40h9v18h-9M33 49h7M55 40h9v18h-9M57 49h7M68 40h8v18" {...line(C, 3.5)} />
      <circle cx={47.5} cy={44} r={2} fill={Y} /><circle cx={47.5} cy={54} r={2} fill={Y} />
    </>
  ),
  "blaze-it": (
    <>
      <path d="M48 82V28" {...line(LEAF, 5)} />
      <path d="M48 34c-9-6-9-14 0-22 9 8 9 16 0 22Z" fill={GREEN} />
      <path d="M46 52c-6-14-17-18-28-16 2 13 13 20 28 16ZM46 72c-6-13-16-17-26-15 2 12 12 18 26 15Z" fill={LEAF} />
      <path d="M50 52c6-14 17-18 28-16-2 13-13 20-28 16ZM50 72c6-13 16-17 26-15-2 12-12 18-26 15Z" fill={GREEN} />
    </>
  ),
  marathon: (
    <>
      <path d="M40 12h16M48 12v12M72 24l6 6" {...line(V, 6)} />
      <circle cx={48} cy={52} r={29} fill={C} /><circle cx={48} cy={52} r={21} fill={N} />
      <path d="M52 34L38 54h10l-4 16 15-21H49Z" fill={Y} />
    </>
  ),
  "hello-anyone": (
    <>
      <path d="M30 56h12l4 20H34Z" fill={B} />
      <path d="M62 20v46L36 56H22a8 8 0 0 1-8-8V38a8 8 0 0 1 8-8h14Z" fill={Y} />
      <path d="M36 30v26" {...line(ORANGE, 4)} />
      <path d="M72 32a16 16 0 0 1 0 22M80 24a28 28 0 0 1 0 38" {...line(C, 4)} />
    </>
  ),
  "happy-new-year": (
    <>
      <Burst x={36} y={38} size={24} color={Y} /><Burst x={68} y={30} size={15} color={C} /><Burst x={66} y={62} size={18} color={PINK} />
      <path d="M36 66v14M48 72l-2 8" {...line(V, 4)} />
    </>
  ),
  "merry-christmas": (
    <>
      <rect x={42} y={70} width={12} height={12} fill={ORANGE} />
      <path d="M48 42L74 72H22Z" fill={LEAF} /><path d="M48 30L69 56H27Z" fill={GREEN} /><path d="M48 18L62 38H34Z" fill={LEAF} />
      <path d={STAR} transform={at(48, 17, 0.3)} fill={Y} />
      <circle cx={42} cy={48} r={3.5} fill={PINK} /><circle cx={56} cy={52} r={3.5} fill={Y} />
      <circle cx={36} cy={65} r={3.5} fill={C} /><circle cx={52} cy={66} r={3.5} fill={PINK} />
    </>
  ),
  "spooky-season": (
    <>
      <path d="M48 30c0-8 3-12 9-14" {...line(GREEN, 6)} />
      <ellipse cx={30} cy={54} rx={18} ry={23} fill={ORANGE} /><ellipse cx={66} cy={54} rx={18} ry={23} fill={ORANGE} />
      <ellipse cx={48} cy={54} rx={18} ry={25} fill="#f0ad73" />
      <path d="M28 50l8-12 7 12ZM53 50l7-12 8 12ZM26 60l8 4 5-3 5 5 4-5 4 5 5-5 5 3 8-4c-4 12-12 16-22 16s-18-4-22-16Z" fill={N} />
    </>
  ),
  "easter-egg": (
    <>
      <path d="M48 14c14 0 25 22 25 40a25 25 0 0 1-50 0c0-18 11-40 25-40Z" fill={C} />
      <path d="M25 44h46a50 50 0 0 1 2 12H23a50 50 0 0 1 2-12Z" fill={V} />
      <path d="M29 50l6-3 6 6 7-6 7 6 6-6 6 3" {...line(Y, 3)} />
      <circle cx={40} cy={32} r={4} fill={W} /><circle cx={55} cy={34} r={4} fill={PINK} />
      <circle cx={38} cy={66} r={4} fill={PINK} /><circle cx={56} cy={67} r={4} fill={W} />
    </>
  ),
  "gamerhq-legend": (
    <>
      <path d="M26 10h16l10 26-12 6ZM70 10H54L44 36l12 6Z" fill={V} />
      <circle cx={48} cy={56} r={27} fill={Y} /><circle cx={48} cy={56} r={21} fill={ORANGE} />
      <path d="M48 38l17 15h-5v16H36V53h-5Z" fill={N} />
      <path d="M43 54h4v4h-4ZM49 54h4v4h-4ZM43 60h4v4h-4ZM49 60h4v4h-4Z" fill={Y} />
    </>
  ),
  "human-calculator": (
    <>
      <rect x={26} y={16} width={44} height={64} rx={8} fill={B} />
      <rect x={33} y={23} width={30} height={14} rx={3} fill={W} />
      <path d="M38 47h.1M48 47h.1M38 58h.1M48 58h.1M38 69h.1M48 69h.1" {...line(W, 8)} />
      <path d="M59 47h.1" {...line(ORANGE, 8)} />
      <path d="M59 58v11" {...line(Y, 8)} />
    </>
  ),
  "monster-hunter": (
    <>
      <path d="M28 34 22 14l18 12M68 34l6-20-18 12" fill={W} />
      <path d="M20 78V48a28 28 0 0 1 56 0v30l-9-7-9 7-10-7-10 7-9-7Z" fill={LEAF} />
      <circle cx={38} cy={46} r={7} fill={W} /><circle cx={58} cy={46} r={7} fill={W} />
      <circle cx={39} cy={47} r={3} fill={N} /><circle cx={57} cy={47} r={3} fill={N} />
      <path d="M36 59h24l-4 7-4-7-4 7-4-7-4 7Z" fill={W} />
    </>
  ),
  "the-last-word": (
    <>
      <g transform="rotate(45 48 48)">
        <path d="M48 8l7 10v40H41V18Z" fill={C} />
        <path d="M48 8l7 10v40h-7Z" fill={W} />
        <path d="M33 58h30v7H33Z" fill={Y} />
        <path d="M44 65h8v14h-8Z" fill={ORANGE} />
        <circle cx={48} cy={82} r={5} fill={Y} />
      </g>
      <path d="M22 24l8 8M18 42h10M42 18v10" {...line(PINK)} />
    </>
  ),
};

/** Our drawing of an achievement, also used as a symbol for voice, games and events. */
export function AchievementDrawing({ name, category }: { name: string; category?: string }) {
  return <svg className="art" viewBox="0 0 96 96" aria-hidden="true">{ART[pictureOf(name, category)]}</svg>;
}

/** The designed picture, or our drawing until there is one. Decoration next to the name, so screen readers skip it. */
export function AchievementArt({ name, category }: { name: string; category?: string }) {
  const picture = designedPicture(name);
  // eslint-disable-next-line @next/next/no-img-element -- a small file in its final size
  return picture ? <img className="art designed" src={picture} alt="" width={96} height={96} loading="lazy" /> : <AchievementDrawing name={name} category={category} />;
}
