/** Shared by server and browser: games from Steam that our own list does not have. */
export type SteamGame = { id: string; name: string; url: string };

/** Fewer characters find nothing. */
export const MIN_SEARCH = 3;
export const MAX_SEARCH = 80;
const PAGE = /^https:\/\/store\.steampowered\.com\/app\/\d{1,10}$/;

/** The page of a game on Steam, or null for any other address. */
export const steamPage = (url: unknown): string | null => (typeof url === "string" && PAGE.test(url) ? url : null);

/** What the member typed, as it goes to Steam, or null while it is too short. */
export function searchText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim().replace(/\s+/g, " ").slice(0, MAX_SEARCH);
  return text.length < MIN_SEARCH ? null : text;
}

export function parseSteamGames(body: unknown): SteamGame[] | null {
  const games = (body as { games?: unknown } | null)?.games;
  if (!Array.isArray(games)) return null;
  return games.filter((game) => /^steam:\d{1,10}$/.test(game?.id) && typeof game.name === "string" && steamPage(game.url))
    .map(({ id, name, url }) => ({ id, name, url }));
}
