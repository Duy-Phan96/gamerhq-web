import Link from "next/link";
import { connection } from "next/server";
import { GameLibrary } from "../../../components/game-library";
import { gamesWithPage } from "../../../lib/game-pages";
import { getGames } from "../../../lib/public-data";

export const metadata = {
  title: "Find people to play your games with",
  description: "Find people who play Minecraft, Valorant, League of Legends, Counter-Strike 2 and many more games. Search the GamerHQ library and meet them on Discord.",
  alternates: { canonical: "/games" },
};

export default async function GamesPage() {
  await connection();
  const games = await getGames();
  const popular = gamesWithPage(games);
  return (
    <section className="page">
      <h1>Find your games</h1>
      <p>Pick them in our Discord to see their channels and get pinged when someone is looking for players.</p>
      {popular.length > 0 && (
        <div className="stats">
          <section>
            <h2>Most played at GamerHQ</h2>
            <ul>{popular.map(({ name, slug, players }) => <li key={slug}><Link href={`/games/${slug}`}>{name}</Link><span>{players} members</span></li>)}</ul>
          </section>
        </div>
      )}
      <GameLibrary games={games} />
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
