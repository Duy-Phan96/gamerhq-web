"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { groupByDay, timeOf } from "../lib/event-days";
import { filterEvents, NO_FILTER, validFilter } from "../lib/event-filter";
import { eventHref, type EventWithPage } from "../lib/event-pages";
import { EventFilter, FilterResult } from "./event-filter";
import { GamePicture } from "./game-picture";
import { Languages } from "./languages";

const SERVER_ZONE = "Europe/Berlin";
const never = () => () => {};

export function EventCalendar({ events, now, filters = true }: { events: EventWithPage[]; now: number; filters?: boolean }) {
  // The server renders Berlin time; the browser switches to the visitor's zone.
  const zone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => SERVER_ZONE);
  const [choice, setChoice] = useState(NO_FILTER);
  const filter = validFilter(events, choice);
  const shown = filterEvents(events, filter);
  return (
    <>
      {filters && <EventFilter events={events} filter={filter} onChange={setChoice} />}
      {Object.values(filter).some(Boolean) && <FilterResult shown={shown.length} total={events.length} onClear={setChoice} />}
      <p className="zone">Times are shown in {zone.replaceAll("_", " ")} time.</p>
      <ol className="days">
        {groupByDay(shown, zone, now).map((day) => (
          <li key={day.key}>
            <h2>{day.label}</h2>
            <ul>
              {day.events.map((event) => (
                <li key={event.slug} className={event.streamer ? "streamer" : event.official ? "official" : ""}>
                  <time dateTime={event.startsAt}>{timeOf(event, zone)}</time>
                  <GamePicture name={event.game} />
                  <div>
                    <h3><Link href={eventHref(event)}>{event.title}</Link></h3>
                    <p>
                      {[event.game, event.streamer ? "Streamer event" : event.official ? "Official event" : null,
                        event.recurring ? "Repeats" : null].filter(Boolean).join(" · ")}
                    </p>
                    <Languages codes={event.languages} />
                  </div>
                  <span>{event.capacity ? `${event.players} of ${event.capacity} players` : `${event.players} joined`}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}
