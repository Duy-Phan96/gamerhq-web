/** The brand picture: houses in the evening, someone is already home. Decoration only. */
const BACK = [
  "M-150 440V215L66 100 282 215V440Z", "M226 440V150L360 38 492 150V440Z", "M500 440V240L671 122 842 262V440Z",
  "M850 440V128L992 11 1134 128V440Z", "M1142 440V206L1303 72 1465 206V440Z", "M1473 440V226L1625 98 1777 226V440Z", "M1784 440V148L1917 38 2050 148V440Z",
];
const FRONT = [
  "M57 440V356L228 216 399 356V440Z", "M422 440V298L574 174 726 298V440Z", "M749 440V376L929 226 1110 376V440Z",
  "M1132 440V318L1284 194 1436 318V440Z", "M1460 440V356L1630 216 1801 356V440Z", "M1824 440V298L1976 174 2128 298V440Z",
];
/** x, y, size, lit */
const BACK_WINDOWS = [[289, 177, 42, 1], [388, 177, 42, 0], [916, 160, 45, 0], [1022, 160, 45, 1], [1847, 177, 42, 1]] as const;
const FRONT_WINDOWS = [
  [152, 350, 46, 1], [258, 350, 46, 1], [502, 316, 46, 0], [600, 316, 46, 1], [848, 352, 46, 1], [962, 352, 46, 0],
  [1212, 332, 46, 0], [1310, 332, 46, 1], [1554, 350, 46, 1], [1660, 350, 46, 1], [1900, 316, 46, 0],
] as const;

export function Houses() {
  const windows = (list: readonly (readonly [number, number, number, number])[]) => list.map(([x, y, size, lit]) => (
    <rect key={`${x} ${y}`} className={lit ? "lit" : undefined} x={x} y={y} width={size} height={size} rx={10} />
  ));
  return (
    <svg className="houses" viewBox="0 0 1920 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g className="far">{BACK.map((d) => <path key={d} d={d} />)}{windows(BACK_WINDOWS)}</g>
      <g className="near">{FRONT.map((d) => <path key={d} d={d} />)}{windows(FRONT_WINDOWS)}</g>
    </svg>
  );
}
