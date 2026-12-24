"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { groupByDay, timeOf } from "../lib/event-days";
import type { MemberSession } from "../lib/member-events";
import { Languages } from "./languages";

const never = () => () => {};

/** A short list of dates in the visitor's time zone. Joining happens on the events page. */
export function EventList({ sessions, now }: { sessions: MemberSession[]; now: number }) {
  const zone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "Europe/Berlin");
  return (
    <ol className="dates">
      {groupByDay(sessions, zone, now).flatMap((day) => day.events.map((session) => (
        <li key={`${session.event} ${session.start}`}>
          <Link href="/me/events" prefetch={false}>{session.title}</Link>
          <p><time dateTime={session.startsAt}>{day.label}, {timeOf(session, zone)}</time>
            {` · ${session.players} of ${session.capacity} players`}{session.joined && " · You are in"}</p>
          <Languages codes={session.languages} />
        </li>
      )))}
    </ol>
  );
}
