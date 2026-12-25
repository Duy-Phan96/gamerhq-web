"use client";

import { useSyncExternalStore } from "react";
import { groupByDay, timeOf } from "../lib/event-days";
import type { PublicEvent } from "../lib/public-data";
import { GamePicture } from "./game-picture";
import { Languages } from "./languages";

const SERVER_ZONE = "Europe/Berlin";
const never = () => () => {};

export function EventCalendar({ events, now }: { events: PublicEvent[]; now: number }) {
  // The server renders Berlin time; the browser switches to the visitor's zone.
  const zone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => SERVER_ZONE);
  return (
    <>
      <p className="zone">Times are shown in {zone.replaceAll("_", " ")} time.</p>
      <ol className="days">
        {groupByDay(events, zone, now).map((day) => (
          <li key={day.key}>
            <h2>{day.label}</h2>
            <ul>
              {day.events.map((event) => (
                <li key={`${event.startsAt} ${event.title}`} className={event.streamer ? "streamer" : event.official ? "official" : ""}>
                  <time dateTime={event.startsAt}>{timeOf(event, zone)}</time>
                  <GamePicture name={event.game} />
                  <div>
                    <h3>{event.title}</h3>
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
