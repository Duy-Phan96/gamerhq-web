import { connection } from "next/server";
import { GameBrowser } from "../../../components/game-browser";
import { gameInfo, KINDS } from "../../../lib/game-info";
import { gamesWithPage } from "../../../lib/game-pages";
import { getGames } from "../../../lib/public-data";

export const metadata = {
  title: "Find people to play your games with",
  description: "Find people who play Minecraft, Valorant, League of Legends, Counter-Strike 2 and many more games. Search the GamerHQ library and meet them on Discord.",
  alternates: { canonical: "/games" },
};

export default async function GamesPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await connection();
  const { q } = await searchParams;
  const games = await getGames();
  const pages = new Map(gamesWithPage(games).map((page) => [page.name, page]));
  const listed = games.map(({ name, tags }) => {
    const page = pages.get(name);
    return { name, tags, ...gameInfo(name, tags), ...(page && { page: `/games/${page.slug}`, players: page.players }) };
  }).sort((a, b) => (b.players ?? 0) - (a.players ?? 0));
  const search = typeof q === "string" ? q.slice(0, 80) : "";
  return (
    <section className="page">
      <h1>Find your games</h1>
      <p>{games.length} games have their own place on our Discord. Pick yours there to see its channel and get pinged when someone is looking for players.</p>
      <GameBrowser key={search} games={listed} kinds={KINDS.filter((kind) => listed.some((game) => game.kinds.includes(kind)))} search={search} />
      <a className="cta after" href="/join">Join us on Discord</a>
      <p className="zone">Covers from <a className="textlink" href="https://www.igdb.com" target="_blank" rel="noopener noreferrer">IGDB</a>. They belong to the publishers of the games.</p>
    </section>
  );
}
