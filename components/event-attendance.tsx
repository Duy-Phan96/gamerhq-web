"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type EventEntry = { eventId: string; name: string };
type Invite = EventEntry & { revision: number };
type Row = { startAt: number; revision: number; status: string; attending: boolean; capacity: number;
  registered: number; participantNames?: string[] };
type Plan = { name: string; timezone: string; status: string; revision: number; canEdit: boolean; sessions: Row[] };
type Action = (operation: string, payload: Record<string, unknown>) =>
  Promise<{ data?: Record<string, unknown>; error?: string }>;

export function EventAttendance({ action, events, invitations }: {
  action: Action; events: unknown; invitations: unknown;
}) {
  const router = useRouter();
  const [selection, setSelection] = useState("");
  const [days, setDays] = useState(14);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [draft, setDraft] = useState<Record<number, boolean>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const eventRows = (Array.isArray(events) ? events : []) as EventEntry[];
  const inviteRows = (Array.isArray(invitations) ? invitations : []) as Invite[];

  async function load(eventId: string, window: number) {
    setSelection(eventId);
    setDays(window);
    setDraft({});
    setPlan(null);
    setMessage("");
    if (!eventId) return;
    setBusy(true);
    try {
      const result = await action("attendance-plan", { eventId, days: window });
      if (result.error) setMessage(result.error);
      else setPlan(result.data as Plan);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!plan) return;
    setBusy(true);
    try {
      const changes = plan.sessions.filter(row => row.startAt in draft)
        .map(row => ({ startAt: row.startAt, revision: row.revision, attending: draft[row.startAt] }));
      const result = await action("attendance-save", { eventId: selection, revision: plan.revision, changes });
      if (result.error) setMessage(result.error);
      else {
        await load(selection, days);
        setMessage("Attendance saved.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function respond(invite: Invite, accept: boolean) {
    setBusy(true);
    try {
      const result = await action("invite-response", { eventId: invite.eventId, revision: invite.revision, accept });
      setMessage(result.error ?? `Invitation ${result.data?.state ?? "updated"}.`);
      if (!result.error) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return <>
    <h2>Invitations</h2>
    {inviteRows.length ? inviteRows.map(invite => <div key={invite.eventId} className="card">
      <strong>{invite.name}</strong>
      <div className="actions">
        <button className="button" disabled={busy} onClick={() => respond(invite, true)}>Accept</button>
        <button className="button" disabled={busy} onClick={() => respond(invite, false)}>Decline</button>
      </div>
    </div>) : <p>No pending invitations.</p>}
    <h2>My Attendance</h2>
    <label>Event <select value={selection} disabled={busy || Object.keys(draft).length > 0}
      onChange={event => load(event.target.value, days)}>
      <option value="">Choose an event</option>
      {eventRows.map(row => <option key={row.eventId} value={row.eventId}>{row.name}</option>)}
    </select></label>
    <label>Window <select value={days} disabled={busy || Object.keys(draft).length > 0}
      onChange={event => load(selection, Number(event.target.value))}>
      <option value={14}>Two weeks</option><option value={28}>Four weeks</option>
    </select></label>
    {plan && <div className="section">
      <h3>{plan.name}</h3>
      {plan.sessions.length === 0 && <p>No sessions in this window.</p>}
      {plan.sessions.map(row => {
        const attending = draft[row.startAt] ?? row.attending;
        const full = !attending && row.registered >= row.capacity;
        const date = new Date(row.startAt * 1000);
        return <details key={row.startAt} className="card">
          <summary><time dateTime={date.toISOString()}>{date.toLocaleString(undefined, {
            timeZone: plan.timezone, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
          })}</time> · {row.status !== "scheduled" ? row.status : attending ? "Attending" : full ? "Full" : "Not attending"}
            {" · "}{row.registered}/{row.capacity} registered</summary>
          <p>{row.participantNames?.join(", ") || (row.registered ? "Server members" : "No registered players")}</p>
          {plan.canEdit && row.status === "scheduled" && <label>
            <input type="checkbox" checked={attending} disabled={busy || full && !row.attending || plan.status === "paused" && !row.attending}
              onChange={event => {
                const checked = event.target.checked;
                setDraft(previous => {
                  const next = { ...previous };
                  if (checked === row.attending) delete next[row.startAt];
                  else next[row.startAt] = checked;
                  return next;
                });
              }} /> Attend this session
          </label>}
        </details>;
      })}
      <div className="actions">
        <button className="button primary" disabled={busy || !Object.keys(draft).length} onClick={save}>Save Attendance</button>
        <button className="button" disabled={busy || !Object.keys(draft).length} onClick={() => setDraft({})}>Cancel</button>
      </div>
    </div>}
    {message && <p role="status">{message}</p>}
  </>;
}
