/** The brand picture: houses in the evening, someone is already home. Decoration only. */
const BACK = [
  "M-150 440V215L66 100 282 215V440Z", "M226 440V150L360 38 492 150V440Z", "M500 440V240L671 122 842 262V440Z",
  "M850 440V128L992 11 1134 128V440Z", "M1142 440V206L1303 72 1465 206V440Z", "M1473 440V226L1625 98 1777 226V440Z", "M1784 440V148L1917 38 2050 148V440Z",
];
const FRONT = [
  "M57 440V356L228 216 399 356V440Z", "M422 440V298L574 174 726 298V440Z", "M749 440V376L929 226 1110 376V440Z",
  "M1132 440V318L1284 194 1436 318V440Z", "M1460 440V356L1630 216 1801 356V440Z", "M1824 440V298L1976 174 2128 298V440Z",
];
/** Only the roof of a front house, without its walls. */
export const roof = (house: string) => house.replace(/^M(\S+) \S+V(\S+)L(.+)V\S+$/, "M$1 $2L$3");
/** The only colours of the logo outside the logo, from left to right along the front roofs. */
export const ROOF_EDGE = ["#5cc3f5", "#7e95f5", "#a884ee"];
/** x, y, size, lit */
const BACK_WINDOWS = [
  [289, 177, 42, 1], [388, 177, 42, 0], [916, 160, 45, 0], [1022, 160, 45, 1], [1847, 177, 42, 1], [651, 176, 40, 0],
  [1236, 176, 42, 0], [1330, 176, 42, 1], [1580, 196, 40, 0], [1650, 196, 40, 0], [916, 86, 45, 0], [1022, 86, 45, 0], [339, 104, 42, 0],
] as const;
const FRONT_WINDOWS = [
  [152, 350, 46, 1], [258, 350, 46, 1], [502, 316, 46, 0], [600, 316, 46, 1], [848, 352, 46, 1], [962, 352, 46, 0],
  [1212, 332, 46, 0], [1310, 332, 46, 1], [1554, 350, 46, 1], [1660, 350, 46, 1], [1900, 316, 46, 0],
  [551, 238, 46, 0], [905, 280, 46, 0], [1261, 254, 46, 0], [1607, 274, 46, 0], [205, 276, 46, 0],
] as const;
/** The windows in the order in which they light up. The middle comes first, a phone shows only that. */
const ORDER = [...BACK_WINDOWS, ...FRONT_WINDOWS].map(([x, y, , lit]) => ({ key: `${x} ${y}`, rank: (lit ? 0 : 2_000) + Math.abs(x - 960) }))
  .sort((a, b) => a.rank - b.rank).map(({ key }) => key);

/** The more people are online, the more windows are lit. Without a number it is the picture of the brand. */
export function Houses({ online }: { online?: number | null }) {
  const count = online ? Math.min(Math.max(online, 6), ORDER.length) : 9;
  const on = new Set(ORDER.slice(0, count));
  const windows = (list: readonly (readonly [number, number, number, number])[]) => list.map(([x, y, size]) => (
    <rect key={`${x} ${y}`} className={on.has(`${x} ${y}`) ? "lit" : undefined} x={x} y={y} width={size} height={size} rx={10} />
  ));
  return (
    <svg className="houses" viewBox="0 0 1920 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <linearGradient id="roof-edge" x1="0" x2="1920" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        {ROOF_EDGE.map((color, i) => <stop key={color} offset={i / 2} stopColor={color} />)}
      </linearGradient>
      <g className="far">{BACK.map((d) => <path key={d} d={d} />)}{windows(BACK_WINDOWS)}</g>
      <g className="near">{FRONT.map((d) => <path key={d} d={d} />)}{FRONT.map((d) => <path key={d} className="edge" d={roof(d)} />)}{windows(FRONT_WINDOWS)}</g>
    </svg>
  );
}
