import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { slugOf } from "../lib/game-pages";
import { gameText } from "../lib/game-texts";
import { newsWithPage } from "../lib/news-pages";
import { kindPages } from "../lib/kind-pages";
import { getGames, getNews } from "../lib/public-data";

/** Public pages only. The member area and the legal pages ask search engines to stay out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // the games and the news come from the bot
  const all = await getGames();
  const kinds = kindPages(all).map(({ slug }) => `/games/kind/${slug}`);
  const games = all.filter(({ name }) => gameText(name)).map(({ name }) => `/games/${slugOf(name)}`);
  const news = newsWithPage(await getNews() ?? []).map(({ id }) => `/news/${id}`);
  return ["/", "/achievements", "/calendar", "/event-box", "/games", "/news", "/streamers", "/streamers/apply", "/team", "/vision", "/vote", "/week", ...kinds, ...games, ...news]
    .map((path) => ({ url: new URL(path, "https://gamerhq.app").href }));
}
