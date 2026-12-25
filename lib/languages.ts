/** The languages the bot knows (GamerHQ services/event_languages.py). Each has a picture in public/flags. */
export const LANGUAGES: Record<string, string> = {
  en: "English", de: "German", fr: "French", es: "Spanish", it: "Italian", pt: "Portuguese",
  nl: "Dutch", pl: "Polish", tr: "Turkish", vi: "Vietnamese", da: "Danish", sv: "Swedish",
  no: "Norwegian", fi: "Finnish", cs: "Czech", hu: "Hungarian", ro: "Romanian", el: "Greek",
  uk: "Ukrainian", ru: "Russian", ar: "Arabic", hi: "Hindi", ja: "Japanese", ko: "Korean",
};

/** Codes this website has a name and a flag for, main language first. A newer bot may know more. */
export function knownLanguages(codes: string[]): string[] {
  return codes.filter((code, i) => Object.hasOwn(LANGUAGES, code) && codes.indexOf(code) === i).slice(0, 2);
}

/** The languages an event counts for in the filter. English is GamerHQ's main language, so it stands in while none is set. */
function filterLanguages(event: { languages: string[] }): string[] {
  const known = knownLanguages(event.languages);
  return known.length ? known : ["en"];
}

/** The languages to choose from with their number of events: English first, then the most frequent. */
export function languageChoices(events: { languages: string[] }[]): { code: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const code of events.flatMap(filterLanguages)) counts.set(code, (counts.get(code) ?? 0) + 1);
  return [...counts].map(([code, count]) => ({ code, count })).sort((a, b) =>
    Number(b.code === "en") - Number(a.code === "en") || b.count - a.count || LANGUAGES[a.code].localeCompare(LANGUAGES[b.code]));
}

/** Events in this language, also as the second one. Without a language, or when no event has it any more, all of them. */
export function inLanguage<Event extends { languages: string[] }>(events: Event[], code: string | null): Event[] {
  const found = code ? events.filter((event) => filterLanguages(event).includes(code)) : [];
  return found.length ? found : events;
}
