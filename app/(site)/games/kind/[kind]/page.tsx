import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { EventCalendar } from "../../../../../components/event-calendar";
import { GamePicture } from "../../../../../components/game-picture";
import { KindLinks } from "../../../../../components/kind-links";
import { ShareLink } from "../../../../../components/share-link";
import { withPages } from "../../../../../lib/event-pages";
import { noCover } from "../../../../../lib/game-covers";
import { gameInfo } from "../../../../../lib/game-info";
import { slugOf } from "../../../../../lib/game-pages";
import { gamesOfKind, kindPages } from "../../../../../lib/kind-pages";
import { getEvents, getGames } from "../../../../../lib/public-data";

type Props = { params: Promise<{ kind: string }> };

const EVENTS = 4;
const OPEN_EVENTS = 2;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params;
  const page = kindPages(await getGames()).find(({ slug }) => slug === kind);
  if (!page) return { title: "Page not found" };
  return {
    title: `Find people to play ${page.plural} with`,
    description: page.intro,
    alternates: { canonical: `/games/kind/${page.slug}` },
  };
}

/** For people who look for company and know what they like, but not yet which game. */
export default async function KindOfGamePage({ params }: Props) {
  await connection();
  const now = new Date().getTime();
  const [{ kind }, all, events] = await Promise.all([params, getGames(), getEvents()]);
  const pages = kindPages(all);
  const page = pages.find(({ slug }) => slug === kind);
  if (!page) notFound();
  const games = gamesOfKind(page, all).sort((a, b) => (b.players ?? 0) - (a.players ?? 0));
  const names = new Set(games.map(({ name }) => name));
  const first = page.first.filter(([name]) => names.has(name));
  const shared = withPages(events ?? []);
  const own = shared.filter((event) => event.game && names.has(event.game)).slice(0, EVENTS);
  const open = shared.filter((event) => !event.game).slice(0, OPEN_EVENTS);
  return (
    <section className="page">
      <p className="back"><Link className="textlink" href="/games">All games</Link></p>
      <h1>Find people to play {page.plural} with</h1>
      <p>{page.intro}</p>
      <div className="buttons"><a className="cta" href="/join">Join us on Discord</a><ShareLink title={`${page.kind} at GamerHQ`} /></div>

      <h2 className="how">Good for a first evening</h2>
      <ul className="shelf-games">
        {first.map(([name, why]) => (
          <li key={name}>
            <GamePicture name={name} />
            <div>
              <h3><Link href={`/games/${slugOf(name)}`} prefetch={false}>{name}</Link></h3>
              <p>{why}</p>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="how">How it becomes a good evening</h2>
      <div className="ways after">
        {page.tips.map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}
      </div>

      <h2 className="how">{own.length ? `Next events with ${page.plural}` : "Next events"}</h2>
      {own.length ? <EventCalendar events={own} now={now} /> : (
        <>
          <p>No event with {page.plural} is planned right now.{open.length > 0 && " These evenings are open to everyone, whatever you play."}</p>
          {open.length > 0 && <EventCalendar events={open} now={now} />}
        </>
      )}

      <h2 className="how">All {games.length} {page.plural} on our Discord</h2>
      <ul className="shelf-games">
        {games.map(({ name, tags }) => {
          const { kinds, coop } = gameInfo(name, tags);
          return (
            <li key={name}>
              <GamePicture name={name} />
              <div>
                <h3><Link href={`/games/${slugOf(name)}`} prefetch={false}>{name}</Link></h3>
                <p>{[...kinds, coop && "Co-op"].filter(Boolean).join(" · ")}</p>
                {noCover(name) && <p className="no-cover">{noCover(name)}</p>}
              </div>
            </li>
          );
        })}
      </ul>

      <KindLinks title="More kinds of games" pages={pages.filter(({ slug }) => slug !== page.slug)} />
      <p className="zone">Covers from <a className="textlink" href="https://www.igdb.com" target="_blank" rel="noopener noreferrer">IGDB</a>. They belong to the publishers of the games.</p>
    </section>
  );
}
