import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { EventCalendar } from "../../../../components/event-calendar";
import { GamePicture } from "../../../../components/game-picture";
import { Icon } from "../../../../components/icon";
import { ShareLink } from "../../../../components/share-link";
import { withPages } from "../../../../lib/event-pages";
import { noCover } from "../../../../lib/game-covers";
import { gameInfo } from "../../../../lib/game-info";
import { gameHref, gamesWithPage } from "../../../../lib/game-pages";
import { getEvents, getGames } from "../../../../lib/public-data";

type Props = { params: Promise<{ game: string }> };

const OPEN_EVENTS = 2;

async function find(params: Props["params"]) {
  const { game: slug } = await params;
  const library = await getGames();
  const games = gamesWithPage(library, true);
  return { library, game: games.find((item) => item.slug === slug) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await find(params);
  if (!game) return { title: "Page not found" };
  return {
    title: `Find people to play ${game.name} with`,
    description: `${game.players} GamerHQ members play ${game.name}. See the next events and meet them on Discord.`,
    alternates: { canonical: `/games/${game.slug}` },
  };
}

export default async function PublicGamePage({ params }: Props) {
  await connection();
  const now = new Date().getTime();
  const [{ library, game }, events] = await Promise.all([find(params), getEvents()]);
  if (!game) notFound();
  const pages = withPages(events ?? []);
  const own = pages.filter((event) => event.game === game.name);
  const open = pages.filter((event) => !event.game).slice(0, OPEN_EVENTS);
  const { kinds, coop, link } = gameInfo(game.name, game.tags);
  return (
    <section className="page">
      <p className="back"><Link className="textlink" href="/games">All games</Link></p>
      <div className="game-head">
        <GamePicture name={game.name} />
        <div>
          <h1>Find people to play {game.name} with</h1>
          <p>{[...kinds, coop && "Co-op"].filter(Boolean).join(" · ")}</p>
          {noCover(game.name) && <p className="no-cover">{noCover(game.name)}</p>}
        </div>
      </div>
      <p>{game.players} GamerHQ members play {game.name}. Meet them on our Discord, in chat or in voice.</p>
      <div className="buttons"><a className="cta" href="/join">Join us on Discord</a>
        {link && <a className="ghost" href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>}
        <ShareLink title={`${game.name} at GamerHQ`} />
      </div>

      <div className="stats">
        <section>
          <h2>Who plays {game.name} here</h2>
          <dl>
            <div><dt>Members</dt><dd>{game.players}</dd></div>
            {game.platforms.map(({ name, players }) => <div key={name}><dt>On {name}</dt><dd>{players}</dd></div>)}
          </dl>
        </section>
        {game.alsoPlay.length > 0 && (
          <section>
            <h2>They also play</h2>
            <ul>
              {game.alsoPlay.map(({ name, players }) => (
                <li key={name}><Link href={gameHref(name, library)}>{name}</Link><span>{players} of {game.players}</span></li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <h2 className="how">{own.length ? `Next ${game.name} events` : "Next events"}</h2>
      {own.length ? <EventCalendar events={own} now={now} /> : (
        <>
          <p>No {game.name} event is planned right now.{open.length > 0 && " These evenings are open to everyone, whatever you play."}</p>
          {open.length > 0 && <EventCalendar events={open} now={now} />}
        </>
      )}

      <h2 className="how">How you find a group</h2>
      <div className="ways after">
        <article><Icon name="games" /><h3>Pick {game.name}</h3><p>Its channel appears for you, with the patch notes of the game.</p></article>
        <article><Icon name="voice" /><h3>Ask who is around</h3><p>Ping the {game.name} role in #gaming-chat, then open your own voice room.</p></article>
        <article><Icon name="events" /><h3>Plan an evening</h3><p>Suggest a {game.name} event. Our Event Managers set it up with you.</p></article>
      </div>
    </section>
  );
}
