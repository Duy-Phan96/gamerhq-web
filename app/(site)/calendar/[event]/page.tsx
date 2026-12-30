import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { GamePicture } from "../../../../components/game-picture";
import { Languages } from "../../../../components/languages";
import { LocalTime } from "../../../../components/local-time";
import { ShareLink } from "../../../../components/share-link";
import { googleCalendarLink, isSeries } from "../../../../lib/event-file";
import { eventHref, findEvent, serverTime } from "../../../../lib/event-pages";
import { gameHref } from "../../../../lib/game-pages";
import { getEvents, getGames } from "../../../../lib/public-data";

type Props = { params: Promise<{ event: string }> };

// Each page lives for days and holds little text, so search engines get the calendar instead.
const robots = { index: false, follow: true };

async function find(params: Props["params"]) {
  await connection();
  const [{ event: slug }, events] = await Promise.all([params, getEvents()]);
  return { live: events !== null, found: findEvent(events ?? [], slug, Date.now()) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { found } = await find(params);
  if (!found) return { title: "Page not found" };
  if (!found.event) return { title: "Event", description: "See all events in the GamerHQ calendar.", robots };
  const { title, game, startsAt } = found.event;
  return {
    title,
    description: `${serverTime(startsAt)}${game ? `, ${game}` : ""}. Play with us on the GamerHQ Discord.`,
    robots,
  };
}

export default async function EventPage({ params }: Props) {
  const [{ live, found }, library] = await Promise.all([find(params), getGames()]);
  if (!found) notFound();
  const { event } = found;
  if (!event) {
    return (
      <section className="page">
        <p className="back"><Link className="textlink" href="/calendar">All events</Link></p>
        <h1>{!live ? "The live calendar is taking a break" : found.past ? "This event is over" : "This event is not in the calendar"}</h1>
        <p>{!live ? "You find all current dates in #event-calendar in our Discord."
          : found.past ? "It already took place, or it was cancelled." : "It was moved or cancelled, or it is more than two weeks away."}</p>
        {found.next && (
          <div className="empty">
            <h2>Next time: <Link className="textlink" href={eventHref(found.next)}>{found.next.title}</Link></h2>
            <p><LocalTime at={found.next.startsAt} format="event" /></p>
          </div>
        )}
        <div className="buttons">
          <Link className="cta" href="/calendar">See all events</Link>
          <a className="ghost" href="/join">Join us on Discord</a>
        </div>
      </section>
    );
  }
  const { title, game, languages, startsAt, players, capacity, recurring, official, streamer } = event;
  const google = googleCalendarLink(event);
  const kind = streamer ? "Streamer event" : official ? "Official event" : null;
  return (
    <section className="page">
      <p className="back"><Link className="textlink" href="/calendar">All events</Link></p>
      <div className="game-head">
        <GamePicture name={game} />
        <div>
          <h1>{title}</h1>
          <p>{[kind, recurring ? "Repeats" : null].filter(Boolean).join(" · ")}</p>
          <Languages codes={languages} />
        </div>
      </div>
      <div className="stats event-facts">
        <dl>
          <div><dt>When</dt><dd><LocalTime at={startsAt} format="event" /></dd></div>
          {game && <div><dt>Game</dt><dd><Link className="textlink" href={gameHref(game, library)}>{game}</Link></dd></div>}
          <div><dt>Players</dt><dd>{capacity ? `${players} of ${capacity}` : `${players} joined`}</dd></div>
        </dl>
      </div>
      <p className="after">Join our Discord and press Join on the event card. The bot reminds you before it starts.</p>
      <div className="buttons">
        <a className="cta" href="/join">Join us on Discord</a>
        <ShareLink title={title} />
      </div>
      {google && (
        <>
          <h2 className="how">Add it to your calendar</h2>
          <p>{isSeries(event) ? "Your calendar gets all its dates. " : ""}If we move the event, your calendar does not change by itself.</p>
          <div className="buttons">
            <a className="ghost" href={google} target="_blank" rel="noopener noreferrer">Google Calendar</a>
            <a className="ghost" href={`${eventHref(event)}/event.ics`}>Apple, Outlook and others</a>
          </div>
        </>
      )}
    </section>
  );
}
