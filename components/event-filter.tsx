import { choicesOf, NO_FILTER, someFull, type EventFilter as Filter } from "../lib/event-filter";

const FIELDS = [
  { field: "game", label: "Game", any: "Any game" },
  { field: "language", label: "Language", any: "Any language" },
  { field: "host", label: "Host", any: "Any host" },
  { field: "player", label: "Player", any: "Any player" },
  { field: "kind", label: "Kind", any: "All events" },
] as const;

/** Narrows the list down. A field is left out while it would not change anything. */
export function EventFilter({ events, filter, onChange }: {
  events: Parameters<typeof choicesOf>[0];
  filter: Filter;
  onChange: (filter: Filter) => void;
}) {
  const fields = FIELDS.map((item) => ({ ...item, choices: choicesOf(events, item.field) })).filter(({ choices }) => choices.length);
  const free = someFull(events);
  if (!fields.length && !free) return null;
  return (
    <div className="filters event-filter" role="group" aria-label="Filter events">
      {fields.map(({ field, label, any, choices }) => (
        <div className="finder" key={field}>
          <label htmlFor={`event-${field}`}>{label}</label>
          <select id={`event-${field}`} value={filter[field]} onChange={(event) => onChange({ ...filter, [field]: event.target.value })}>
            <option value="">{any}</option>
            {choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
          </select>
        </div>
      ))}
      {free && (
        <div className="picks">
          <label><input type="checkbox" checked={filter.free} onChange={() => onChange({ ...filter, free: !filter.free })} />Free places</label>
        </div>
      )}
    </div>
  );
}

/** How many events are left, and the way back to all of them. */
export function FilterResult({ shown, total, onClear }: { shown: number; total: number; onClear: (filter: Filter) => void }) {
  return (
    <div className="filter-result">
      <p role="status">{shown ? `${shown} of ${total} events` : "No event matches your choice."}</p>
      <button type="button" className="plain" onClick={() => onClear(NO_FILTER)}>Show all events</button>
    </div>
  );
}
