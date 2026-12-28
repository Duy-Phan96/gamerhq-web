/** Covers of games from IGDB, the game database of Twitch. Which games have one: docs/WEBSITE.md, "Pictures and links of games". */
import covers from "./game-covers.json" with { type: "json" };

const byName = new Map(Object.entries(covers as Record<string, string>).map(([name, id]) => [name.toLowerCase(), id]));

/** The pictures of all covers, by their number at IGDB. */
export const coverIds: ReadonlySet<string> = new Set(byName.values());

/** Addresses on this website: visitors never load anything from IGDB themselves. */
export function coverOf(name: string | null | undefined): { small: string; big: string } | null {
  const id = byName.get(name?.toLowerCase() ?? "");
  return id ? { small: `/covers/small/${id}`, big: `/covers/big/${id}` } : null;
}
