"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};
const FORMATS = {
  moment: { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" },
  event: { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZoneName: "short" },
  date: { weekday: "short", day: "numeric", month: "long" },
  stream: { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZoneName: "short" },
  day: { day: "numeric", month: "long", year: "numeric" },
  stamp: { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" },
  clock: { hour: "2-digit", minute: "2-digit" },
} as const;

/** A time in the visitor's zone. The server renders Berlin time. */
export function LocalTime({ at, format }: { at: string; format: keyof typeof FORMATS }) {
  const timeZone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "Europe/Berlin");
  return <time dateTime={at}>{new Intl.DateTimeFormat("en-GB", { timeZone, ...FORMATS[format] }).format(Date.parse(at))}</time>;
}
