import { languageChoices, LANGUAGES } from "../lib/languages";

/** Chips to pick one spoken language. Left out while all events are in the same one. */
export function LanguageFilter({ events, chosen, onChoose }: {
  events: { languages: string[] }[];
  chosen: string | null;
  onChoose: (code: string | null) => void;
}) {
  const choices = languageChoices(events);
  if (choices.length < 2) return null;
  const current = choices.some(({ code }) => code === chosen) ? chosen : null;
  return (
    <fieldset className="picks by-language">
      <legend>Spoken language</legend>
      <label><input type="radio" name="event-language" checked={current === null} onChange={() => onChoose(null)} />All</label>
      {choices.map(({ code, count }) => (
        <label key={code}>
          <input type="radio" name="event-language" checked={current === code} onChange={() => onChoose(code)} />
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG, nothing to optimise */}
          <img src={`/flags/${code}.svg`} alt="" width={21} height={14} />
          {LANGUAGES[code]} ({count})
        </label>
      ))}
    </fieldset>
  );
}
