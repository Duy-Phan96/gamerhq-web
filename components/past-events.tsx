import Link from "next/link";
import { eventHref } from "../lib/event-pages";
import type { PastEvent } from "../lib/past-events";
import { GamePicture } from "./game-picture";
import { LocalTime } from "./local-time";

/** The number is who signed up: the bot does not store who really came. */
export function PastEvents({ events }: { events: PastEvent[] }) {
  return (
    <section className="past" aria-labelledby="past-events">
      <h2 id="past-events">Past events</h2>
      <p>What we played together in the last weeks.</p>
      <ul className="dates">
        {events.map(({ title, game, startsAt, players, times, next }) => (
          <li key={title}>
            <GamePicture name={game} />
            <div>
              <h3>{title}</h3>
              <p>{game && `${game} · `}<LocalTime at={startsAt} format="date" />{times > 1 && ` · ${times} times lately`}</p>
              {next && <p><Link className="textlink" href={eventHref(next)}>Next: <LocalTime at={next.startsAt} format="moment" /></Link></p>}
            </div>
            <span>{players} signed up</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
