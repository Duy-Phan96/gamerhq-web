/** Shared by server and browser: a streamer's own card, as in #streamer-cards. */
export type CardDraft = { link: string; games: string; when: string; about: string; languages: string[] };
export type StreamerCard = {
  visible: boolean;
  ready: boolean;
  card: (CardDraft & { url: string | null }) | null;
  limits: Record<"link" | "games" | "when" | "about" | "languages", number>;
  languages: { code: string; name: string }[];
};
const TEXTS = ["link", "games", "when", "about"] as const;
const text = (value: unknown): value is string => typeof value === "string";
const isCardLink = (value: unknown): value is string => text(value) && /^https:\/\/discord\.com\/channels\/\d{1,20}\/\d{1,20}\/\d{1,20}$/.test(value);
export const EMPTY: CardDraft = { link: "", games: "", when: "", about: "", languages: ["en"] };

/** "none" for members without the Streamer role, null for an unusable answer. */
export function parseStreamerCard(body: unknown): StreamerCard | "none" | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (data?.streamer === false) return "none";
  const { limits, card } = data ?? {};
  if (data?.streamer !== true || !Array.isArray(data.languages)
    || ![...TEXTS, "languages"].every((name) => Number.isSafeInteger(limits?.[name]) && limits[name] > 0)) return null;
  if (card && !(TEXTS.every((name) => text(card[name])) && Array.isArray(card.languages))) return null;
  return {
    visible: data.visible === true,
    ready: data.ready === true,
    card: card ? { link: card.link, games: card.games, when: card.when, about: card.about, languages: card.languages.filter(text), url: isCardLink(card.url) ? card.url : null } : null,
    limits: { link: limits.link, games: limits.games, when: limits.when, about: limits.about, languages: limits.languages },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
    languages: data.languages.filter((item: any) => text(item?.code) && text(item.name)).map(({ code, name }: { code: string; name: string }) => ({ code, name })),
  };
}

/** What the bot expects: all fields, trimmed, the main language first and none twice. */
export const cardBody = ({ link, games, when, about, languages }: CardDraft): CardDraft => ({
  link: link.trim(), games: games.trim(), when: when.trim(), about: about.trim(), languages: [...new Set(languages.filter(Boolean))],
});
