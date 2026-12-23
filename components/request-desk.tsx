"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FORMS, statusText, type MemberRequests, type RequestKind } from "../lib/member-requests";

const PROBLEMS: Record<string, string> = {
  sign_in_required: "Your sign-in has ended. Copy your text, reload the page and sign in again.",
  not_a_member: "You are no longer in our Discord. Join again first.",
  rules_first: "Accept the server rules in Discord first, then send again.",
  timed_out: "You are timed out on the server. Try again when the timeout ends.",
  too_many: "That was quick. Wait a minute, then send again.",
  wait: "You can send one event idea per day and three per week. Try again later.",
  too_long: "One of your texts is too long.",
  invalid: "Please fill in every field.",
  game_exists: "Good news: we already have this game. Pick it in your profile.",
  closed: "This position is not open anymore. Reload the page to see the current ones.",
  not_ready: "The team has to finish the setup first. Please tell us in Discord.",
};
const UNCONFIRMED = "We could not confirm that your request arrived. Check the list below before you send it again.";
type Result = { text: string; url?: string | null };

export function RequestDesk({ requests }: { requests: MemberRequests }) {
  const router = useRouter();
  const [kind, setKind] = useState<RequestKind>("support");
  const [position, setPosition] = useState(requests.applications[0]?.position ?? "");
  // Texts stay when the member looks at another form.
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const kinds = (Object.keys(FORMS) as RequestKind[]).filter((item) =>
    item === "event" ? requests.eventRequests : item === "application" ? requests.applications.length > 0 : true);
  const form = FORMS[kind];
  const key = (name: string) => `${kind}.${name}`;
  const valueOf = (name: string, choices?: string[]) => texts[key(name)] ?? choices?.[0] ?? "";

  async function send() {
    setSending(true);
    setResult(null);
    const fields = Object.fromEntries(form.fields.map(({ name, choices }) => [name, valueOf(name, choices)]));
    let next: Result = { text: UNCONFIRMED };
    try {
      const response = await fetch("/api/me/requests", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, fields: kind === "application" ? { ...fields, position } : fields }),
      });
      const answer = await response.json();
      if (!response.ok) next = { text: PROBLEMS[answer.code] ?? UNCONFIRMED };
      else if (answer.existing) next = { text: "You already have an open chat for this, so your text was not sent. Continue there.", url: answer.url };
      else {
        next = answer.pending ? { text: UNCONFIRMED }
          : kind === "suggestion" || kind === "game" ? { text: "Thanks! Your suggestion is with the team." }
            : { text: "Sent. The team answers in your private chat in Discord.", url: answer.url };
        if (!answer.pending) setTexts((all) => Object.fromEntries(Object.entries(all).filter(([name]) => !name.startsWith(`${kind}.`))));
      }
    } catch {
      // Unknown outcome: the refreshed list shows what is true.
    }
    setSending(false);
    setResult(next);
    router.refresh();
  }

  return (
    <div className="desk">
      <fieldset className="picks" disabled={sending}>
        <legend>What is it about?</legend>
        {kinds.map((item) => (
          <label key={item}>
            <input type="radio" name="kind" checked={item === kind} onChange={() => { setKind(item); setResult(null); }} />
            {FORMS[item].title}
          </label>
        ))}
      </fieldset>
      <form onSubmit={(event) => { event.preventDefault(); void send(); }}>
        <h2>{form.title}</h2>
        <p>{form.intro}</p>
        <fieldset disabled={sending}>
          {kind === "application" && (
            <div className="entry">
              <label htmlFor="position">Position</label>
              <select id="position" value={position} onChange={(event) => setPosition(event.target.value)}>
                {requests.applications.map((item) => <option key={item.position} value={item.position}>{item.label}</option>)}
              </select>
            </div>
          )}
          {form.fields.map(({ name, label, limit, rows, hint, optional, choices }) => {
            const props = {
              id: name, value: valueOf(name, choices), required: !optional, maxLength: limit,
              "aria-describedby": hint || rows ? `${name}-hint` : undefined,
              onChange: (event: { target: { value: string } }) => setTexts({ ...texts, [key(name)]: event.target.value }),
            };
            return (
              <div className="entry" key={key(name)}>
                <label htmlFor={name}>{label || requests.applications.find((item) => item.position === position)?.question}</label>
                {choices ? (
                  <select id={name} value={props.value} onChange={props.onChange}>{choices.map((choice) => <option key={choice}>{choice}</option>)}</select>
                ) : rows ? <textarea rows={rows} {...props} /> : <input type="text" autoComplete="off" {...props} />}
                {(hint || rows) && <span id={`${name}-hint`}>{hint ?? `${limit - props.value.length} characters left`}</span>}
              </div>
            );
          })}
          <button className="cta">{sending ? "Sending …" : "Send"}</button>
        </fieldset>
      </form>
      <div role="status">
        {result && (
          <p className="flash">
            {result.text}{result.url && <> <a className="textlink" href={result.url} rel="noreferrer">Open the chat</a></>}
          </p>
        )}
      </div>
      <Own title="Your tickets" empty="You have no tickets." items={requests.tickets.map(({ type, subject, status, createdAt, url }) => (
        { title: subject, detail: subject === type ? "" : type, status, createdAt, url }))} />
      <Own title="Your suggestions" empty="You have not suggested anything yet." items={requests.suggestions} />
    </div>
  );
}

const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Europe/Berlin" });

function Own({ title, empty, items }: {
  title: string;
  empty: string;
  items: { title: string; detail?: string; status: string; createdAt: string; url?: string | null }[];
}) {
  return (
    <section>
      <h2>{title}</h2>
      {items.length ? (
        <ul className="own">
          {items.map((item) => (
            <li key={`${item.createdAt} ${item.title}`}>
              <div>
                <h3>{item.title}</h3>
                <p>{[item.detail, Number.isNaN(Date.parse(item.createdAt)) ? null : day.format(Date.parse(item.createdAt))].filter(Boolean).join(" · ")}</p>
              </div>
              <span>{statusText(item.status)}</span>
              {item.url && <a className="textlink" href={item.url} rel="noreferrer">Open the chat</a>}
            </li>
          ))}
        </ul>
      ) : <p>{empty}</p>}
    </section>
  );
}
