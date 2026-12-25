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
