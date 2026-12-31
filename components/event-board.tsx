"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { groupByDay, timeOf } from "../lib/event-days";
import { filterEvents, NO_FILTER, validFilter } from "../lib/event-filter";
import { choicesFor, type MemberEvents, type MemberSession } from "../lib/member-events";
import { EventFilter, FilterResult } from "./event-filter";
import { Languages } from "./languages";

const SERVER_ZONE = "Europe/Berlin";
const never = () => () => {};
const HOSTS = new Intl.ListFormat("en-GB");
const PROBLEMS: Record<string, string> = {
  sign_in_required: "Your sign-in has ended. Reload the page and sign in again.",
  not_a_member: "You are no longer in our Discord. Join again first.",
  rules_first: "Accept the server rules in Discord first.",
  timed_out: "You are timed out on the server. Try again when the timeout ends.",
  too_many: "Too many changes at once. Wait a minute.",
  full: "Someone was faster. This event is full.",
  paused: "The host paused this event.",
  application: "This event needs an application. Apply on its card in Discord.",
  host: "You host this event. Manage it in Discord.",
  events_off: "Events are not available right now.",
  changed: "This event changed in the meantime. Here is the current state.",
};
const UNCONFIRMED = "We could not confirm your change. Here is the current state.";

export function EventBoard({ events, now }: { events: MemberEvents; now: number }) {
  const router = useRouter();
  const zone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => SERVER_ZONE);
  const [mine, setMine] = useState(false);
  const [choice, setChoice] = useState(NO_FILTER);
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [message, setMessage] = useState("");
  const busy = sending || refreshing;

  useEffect(() => {
    if (!message || busy) return;
    const hide = setTimeout(() => setMessage(""), 10_000);
    return () => clearTimeout(hide);
  }, [message, busy]);

  async function send(change: "events" | "invitations" | "reminders", body: object, done: string) {
    setSending(true);
    setMessage("One moment …");
    let text = UNCONFIRMED;
    try {
      const response = await fetch(`/api/me/${change}`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const answer = await response.json();
      // `pending` only means that Discord follows within seconds. The choice itself is saved.
      text = response.ok ? done : PROBLEMS[answer.code] ?? UNCONFIRMED;
    } catch {
      // Unknown outcome: the refresh below shows what is true.
    }
    setSending(false);
    setMessage(text);
    startRefresh(() => router.refresh());
  }

  const attend = (session: MemberSession, action: "join" | "leave" | "leave-event", done: string) =>
    send("events", { event: session.event, start: session.start, action }, done);
  const own = events.sessions.filter((session) => session.joined || session.member || session.host);
  const listed = mine ? own : events.sessions;
  const filter = validFilter(listed, choice);
  const shown = filterEvents(listed, filter);

  return (
    <div className="board-events" aria-busy={busy}>
      {events.invitations.length > 0 && (
        <section className="invitations">
          <h2>Invitations</h2>
          <ul>
            {events.invitations.map(({ event, revision, title, needsApplication }) => (
              <li key={event}>
                <h3>{title}</h3>
                <div className="acts">
                  {needsApplication ? <span>Apply in Discord</span> : (
                    <button className="cta small" disabled={busy} onClick={() => send("invitations", { event, revision, accept: true }, `You joined ${title}.`)}>Accept</button>
                  )}
                  <button className="plain" disabled={busy} onClick={() => send("invitations", { event, revision, accept: false }, "Invitation declined.")}>Decline</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="picks">
        <label><input type="checkbox" checked={mine} onChange={() => setMine(!mine)} />Only my events</label>
        <label>
          <input
            type="checkbox" checked={events.reminders} disabled={busy}
            onChange={() => send("reminders", { on: !events.reminders }, events.reminders ? "Reminder messages are off." : "You get a Discord message before your events.")}
          />
          Remind me by Discord message
        </label>
      </div>
      <p><Link className="textlink" href="/me/notifications" prefetch={false}>All notification settings</Link></p>
      <EventFilter events={listed} filter={filter} onChange={setChoice} />
      {Object.values(filter).some(Boolean) && <FilterResult shown={shown.length} total={listed.length} onClear={setChoice} />}
      <p className="zone">Times are shown in {zone.replaceAll("_", " ")} time.</p>
      {shown.length ? (
        <ol className="days">
          {groupByDay(shown, zone, now).map((day) => (
            <li key={day.key}>
              <h2>{day.label}</h2>
              <ul>
                {day.events.map((session) => (
                  <Session key={`${session.event} ${session.start}`} session={session} zone={zone} busy={busy} attend={attend} />
                ))}
              </ul>
            </li>
          ))}
        </ol>
      ) : listed.length === 0 && (
        <div className="empty">
          <h2>{mine ? "You have not joined an event yet" : "No events planned right now"}</h2>
          <p>{mine ? "Show all events and pick one." : "New ones are added all the time. Have an idea? Suggest an event in the server."}</p>
        </div>
      )}
      <p className="toast" role="status" data-open={message !== ""}>{message}</p>
    </div>
  );
}

function Session({ session, zone, busy, attend }: {
  session: MemberSession;
  zone: string;
  busy: boolean;
  attend: (session: MemberSession, action: "join" | "leave" | "leave-event", done: string) => void;
}) {
  const { join, leave, quit, note } = choicesFor(session);
  const { title, game, recurring, streamer, official, joined } = session;
  // The bot registers for every session, unless this member only skipped one.
  const all = recurring && !session.member;
  return (
    <li className={streamer ? "streamer" : official ? "official" : ""}>
      <time dateTime={session.startsAt}>{timeOf(session, zone)}</time>
      <div>
        <h3>{title}</h3>
        <p>
          {[game, streamer ? "Streamer event" : official ? "Official event" : null, recurring ? "Repeats" : null,
            session.public ? null : "Private", `${session.players} of ${session.capacity} players`].filter(Boolean).join(" · ")}
        </p>
        {session.hosts.length > 0 && <p>Hosted by {HOSTS.format(session.hosts)}</p>}
        <Languages codes={session.languages} />
        {session.description && <details><summary>About this event</summary><p>{session.description}</p></details>}
      </div>
      <div className="acts">
        {joined && <span className="in">You are in</span>}
        {note && <span>{note}</span>}
        {join && (
          <button
            className="cta small" disabled={busy} aria-label={`Join ${all ? "all sessions of " : ""}${title}`}
            onClick={() => attend(session, "join", `You joined ${all ? "all sessions of " : ""}${title}.`)}
          >{all ? "Join all" : "Join"}</button>
        )}
        {leave && (
          <button
            className="plain" disabled={busy} aria-label={`${recurring ? "Skip this one:" : "Leave"} ${title}`}
            onClick={() => attend(session, "leave", recurring ? "You skip this session." : `You left ${title}.`)}
          >{recurring ? "Skip this one" : "Leave"}</button>
        )}
        {session.url && <a className="textlink" href={session.url} target="_blank" rel="noopener" aria-label={`Open in Discord: ${title}`}>Open in Discord</a>}
        {quit && <Quit title={title} busy={busy} onQuit={() => attend(session, "leave-event", `You left ${title}.`)} />}
      </div>
    </li>
  );
}

/** Leaving a repeating event cancels all its sessions for this member, so it takes a second click. */
function Quit({ title, busy, onQuit }: { title: string; busy: boolean; onQuit: () => void }) {
  const [asked, setAsked] = useState(false);
  return (
    <button
      className="plain" disabled={busy} aria-label={asked ? `Really leave all sessions of ${title}` : `Leave all sessions of ${title}`}
      onBlur={() => setAsked(false)}
      onClick={() => { if (asked) onQuit(); setAsked(!asked); }}
    >{asked ? "Really leave all?" : "Leave all"}</button>
  );
}
