import { knownLanguages, LANGUAGES } from "./languages.ts";

type Filterable = {
  game: string | null; languages: string[]; official: boolean; streamer: boolean; players: number; capacity: number | null;
  /** Names, only for signed-in members. The public calendar has none. */
  hosts?: string[]; playerNames?: string[];
};
export type Field = "game" | "language" | "host" | "player" | "kind";
export type EventFilter = Record<Field, string> & { free: boolean };
export type Choice = { value: string; label: string };

export const NO_FILTER: EventFilter = { game: "", language: "", host: "", player: "", kind: "", free: false };
const FIELDS: Field[] = ["game", "language", "host", "player", "kind"];
const KINDS: Choice[] = [
  { value: "official", label: "Official events" }, { value: "streamer", label: "Streamer events" }, { value: "community", label: "Community events" },
];

/** Hosts type the game themselves, so "minecraft" and "Minecraft" are the same one. */
const gameKey = (event: Filterable) => event.game?.trim().toLowerCase() ?? "";

/** The values an event has. English is GamerHQ's main language, so it stands in while none is set. */
function valuesOf(event: Filterable, field: Field): string[] {
  if (field === "game") return [gameKey(event)];
  if (field === "kind") return [event.streamer ? "streamer" : event.official ? "official" : "community"];
  if (field !== "language") {
    const names = (field === "host" ? event.hosts : event.playerNames) ?? [];
    return names.length ? names : [""];
  }
  const known = knownLanguages(event.languages);
  return known.length ? known : ["en"];
}

const isFree = (event: Filterable) => event.capacity === null || event.players < event.capacity;

/** What visitors can choose from. Empty when a choice would not change the list. */
export function choicesOf(events: Filterable[], field: Field): Choice[] {
  const values = events.map((event) => valuesOf(event, field));
  const found = new Set(values.flat());
  if ([...found].every((value) => values.every((own) => own.includes(value)))) return [];
  if (field === "kind") return KINDS.filter(({ value }) => found.has(value));
  if (field === "language") {
    return [...found].map((value) => ({ value, label: LANGUAGES[value] }))
      .sort((a, b) => Number(b.value === "en") - Number(a.value === "en") || a.label.localeCompare(b.label));
  }
  if (field !== "game") {
    return [...found].filter(Boolean).map((value) => ({ value, label: value })).sort((a, b) => a.label.localeCompare(b.label));
  }
  const names = new Map(events.map((event) => [gameKey(event), event.game?.trim() ?? ""]));
  return [...names].filter(([value]) => value).map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label));
}

/** Whether some events are full and others are not. */
export const someFull = (events: Filterable[]) => events.some(isFree) && !events.every(isFree);

/** Drops choices that the current events no longer offer, for example after the last event of a game. */
export function validFilter(events: Filterable[], filter: EventFilter): EventFilter {
  const valid = { ...filter, free: filter.free && someFull(events) };
  for (const field of FIELDS) if (!choicesOf(events, field).some(({ value }) => value === filter[field])) valid[field] = "";
  return valid;
}

export function filterEvents<Event extends Filterable>(events: Event[], filter: EventFilter): Event[] {
  return events.filter((event) =>
    FIELDS.every((field) => !filter[field] || valuesOf(event, field).includes(filter[field])) && (!filter.free || isFree(event)));
}
