"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { groupByDay, timeOf } from "../lib/event-days";
import type { PublicEvent } from "../lib/public-data";

const never = () => () => {};

/** The next public events on the home page, or an example while there are none. */
export function NextEvents({ events, now }: { events: PublicEvent[]; now: number }) {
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
        <Link className="more" href="/calendar">See the event calendar</Link>
      </div>
    );
  }
  return (
    <div className="tonight">
      <h2>Next events</h2>
      <ol>
        {groupByDay(events, zone, now).flatMap((day) => day.events.map((event) => (
          <li key={`${event.startsAt} ${event.title}`}>
            <h3>{event.title}</h3>
            <p><time dateTime={event.startsAt}>{day.label}, {timeOf(event, zone)}</time></p>
            <span>{event.capacity ? `${event.players} of ${event.capacity} players` : `${event.players} joined`}</span>
          </li>
        )))}
      </ol>
      <Link className="more" href="/calendar">See all events</Link>
    </div>
  );
}
