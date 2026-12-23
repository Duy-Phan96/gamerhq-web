import { connection } from "next/server";
import { GameLibrary } from "../../../components/game-library";
import { getGames } from "../../../lib/public-data";

export const metadata = {
  title: "Games",
  description: "Search the GamerHQ game library and find people who play your games.",
  alternates: { canonical: "/games" },
};

export default async function GamesPage() {
  await connection();
  return (
    <section className="page">
      <h1>Find your games</h1>
      <p>Pick them in our Discord to see their channels and get pinged when someone is looking for players.</p>
      <GameLibrary games={await getGames()} />
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
