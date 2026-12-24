import { knownLanguages, LANGUAGES } from "../lib/languages";

/** The spoken languages with their flags. Pictures, because Windows shows flag emojis as letters. */
export function Languages({ codes }: { codes: string[] }) {
  const known = knownLanguages(codes);
  if (!known.length) return null;
  return (
    <p className="langs">
      {known.map((code) => (
        <b key={code}>
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG, nothing to optimise */}
          <img src={`/flags/${code}.svg`} alt="" width={21} height={14} />
          {LANGUAGES[code]}
        </b>
      ))}
    </p>
  );
}
