import { connection } from "next/server";
import { GameLibrary } from "../../../components/game-library";
import { getGames } from "../../../lib/public-data";

export const metadata = {
  title: "Find people to play your games with",
  description: "Find people who play Minecraft, Valorant, League of Legends, Counter-Strike 2 and many more games. Search the GamerHQ library and meet them on Discord.",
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
