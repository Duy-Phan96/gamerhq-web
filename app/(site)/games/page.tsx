import Link from "next/link";
import { connection } from "next/server";
import { GameBrowser } from "../../../components/game-browser";
import { KindLinks } from "../../../components/kind-links";
import { gameInfo, KINDS } from "../../../lib/game-info";
import { slugOf } from "../../../lib/game-pages";
import { JOIN_PAGE } from "../../../lib/join-games";
import { kindPages } from "../../../lib/kind-pages";
import { getGames } from "../../../lib/public-data";
import { memberLoginEnabled } from "../../../lib/public-site";

export const metadata = {
  title: "Find people to play your games with",
  description: "Find people who play Minecraft, Valorant, League of Legends, Counter-Strike 2 and many more games. Search the GamerHQ library and meet them on Discord.",
  alternates: { canonical: "/games" },
};

export default async function GamesPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await connection();
  const { q } = await searchParams;
  const games = await getGames();
  const listed = [...games].sort((a, b) => (b.players ?? 0) - (a.players ?? 0))
    .map(({ name, tags }) => ({ name, ...gameInfo(name, tags), page: `/games/${slugOf(name)}` }));
  const search = typeof q === "string" ? q.slice(0, 80) : "";
  return (
    <section className="page">
      <h1>Find your games</h1>
      <p>{games.length} games have their own place on our Discord. Pick yours there to see its channel and get pinged when someone is looking for players.</p>
      <KindLinks title="Not sure yet? Start with what you like" pages={kindPages(games)} />
      <GameBrowser key={search} games={listed} kinds={KINDS.filter((kind) => listed.some((game) => game.kinds.includes(kind)))} search={search} />
      <div className="buttons after">
        <a className="cta" href="/join">Join us on Discord</a>
        {games.some((game) => game.id) && memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED) && (
          <Link className="ghost" href={JOIN_PAGE} prefetch={false}>Join with your games</Link>
        )}
      </div>
      <p className="zone">Covers from <a className="textlink" href="https://www.igdb.com" target="_blank" rel="noopener noreferrer">IGDB</a>. They belong to the publishers of the games.</p>
    </section>
  );
}
