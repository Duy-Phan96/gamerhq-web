"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { groupByDay, timeOf } from "../lib/event-days";
import { eventHref, type EventWithPage } from "../lib/event-pages";
import { GamePicture } from "./game-picture";
import { Languages } from "./languages";

const never = () => () => {};

const MOST_SEATS = 12;

/** The places of a small event as windows: a lit one is taken. The number stands next to it. */
function Seats({ taken, places }: { taken: number; places: number }) {
  if (places > MOST_SEATS) return null;
  return <div className="seats" aria-hidden="true">{Array.from({ length: places }, (_, i) => <i key={i} className={i < taken ? "taken" : undefined} />)}</div>;
}

/** The next public events on the home page, or an example while there are none. */
export function NextEvents({ events, now }: { events: EventWithPage[]; now: number }) {
  // The server renders Berlin time; the browser switches to the visitor's zone.
  const zone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "Europe/Berlin");
  if (!events.length) {
    return (
      <div className="tonight">
        <p>Example of an event</p>
        <h2>Friday Night Rocket League</h2>
        <dl>
          <div><dt>Game</dt><dd>Rocket League</dd></div>
          <div><dt>When</dt><dd>Friday, 20:00 in your time zone</dd></div>
          <div><dt>Players</dt><dd>5 of 8</dd></div>
        </dl>
        <Seats taken={5} places={8} />
        <Link className="more" href="/calendar">See the event calendar</Link>
      </div>
    );
  }
  return (
    <div className="tonight">
      <h2>Next events</h2>
      <ol>
        {groupByDay(events, zone, now).flatMap((day) => day.events.map((event) => (
          <li key={event.slug}>
            <GamePicture name={event.game} />
            <h3><Link href={eventHref(event)}>{event.title}</Link></h3>
            <p>{event.game && event.game !== "Other Games" && `${event.game} · `}<time dateTime={event.startsAt}>{day.label}, {timeOf(event, zone, true)}</time></p>
            <Languages codes={event.languages} />
            <span>{event.capacity ? `${event.players} of ${event.capacity} players` : `${event.players} joined`}</span>
            {event.capacity ? <Seats taken={event.players} places={event.capacity} /> : null}
          </li>
        )))}
      </ol>
      <Link className="more" href="/calendar">See all events</Link>
    </div>
  );
}
