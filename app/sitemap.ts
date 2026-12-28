import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { gamesWithPage } from "../lib/game-pages";
import { getGames } from "../lib/public-data";

/** Public pages only. The member area and the legal pages ask search engines to stay out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // the games come from the bot
  const games = gamesWithPage(await getGames()).map(({ slug }) => `/games/${slug}`);
  return ["/", "/achievements", "/calendar", "/games", "/leaderboard", "/news", "/streamers", "/streamers/apply", "/team", "/vote", ...games]
    .map((path) => ({ url: new URL(path, "https://gamerhq.app").href }));
}
