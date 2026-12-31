"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cardBody, EMPTY, type CardDraft, type StreamerCard } from "../lib/member-streamer";

const FIELDS = [
  { name: "link", label: "Link to your channel", hint: "Twitch, YouTube, Kick or TikTok. For example: https://twitch.tv/yourname" },
  { name: "games", label: "What do you play?" },
  { name: "when", label: "When are you usually live?", hint: "For example: Wednesday and Friday, 8 PM Berlin time" },
  { name: "about", label: "About you", rows: 4 },
] as const;
const PROBLEMS: Record<string, string> = {
  sign_in_required: "Your sign-in has ended. Copy your text, reload the page and sign in again.",
  not_a_member: "You are no longer in our Discord. Join again first.",
  rules_first: "Accept the server rules in Discord first, then save again.",
  timed_out: "You are timed out on the server. Try again when the timeout ends.",
  too_many: "That was quick. Wait a minute, then save again.",
  too_long: "One of your texts is too long.",
  missing: "Please fill in every field.",
  invalid: "Please fill in every field.",
  link: "Use a link to your channel on Twitch, YouTube, Kick or TikTok.",
  not_streamer: "You do not have the Streamer role anymore. Please ask the team in Discord.",
  not_ready: "The team has to finish the setup first. Please tell us in Discord.",
};
const UNCONFIRMED = "We could not confirm the change. Reload the page before you try again.";
type Result = { ok: boolean; text: string };

async function put(section: string, body: unknown, done: string): Promise<Result> {
  try {
    const response = await fetch(`/api/me/${section}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const answer = await response.json();
    if (!response.ok) return { ok: false, text: PROBLEMS[answer.code] ?? UNCONFIRMED };
    return answer.pending ? { ok: false, text: UNCONFIRMED } : { ok: true, text: done };
  } catch {
    return { ok: false, text: UNCONFIRMED };
  }
}

export function StreamerCardEditor({ streamer }: { streamer: StreamerCard }) {
  const router = useRouter();
  const [draft, setDraft] = useState<CardDraft>(streamer.card ?? EMPTY);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<Result | null>(null);
  const [shown, setShown] = useState<Result | null>(null);
  const { limits, languages, visible, card } = streamer;

  async function run(action: () => Promise<Result>, tell: (result: Result | null) => void) {
    setBusy(true);
    setSaved(null);
    setShown(null);
    const result = await action();
    setBusy(false);
    tell(result);
    if (result.ok) router.refresh();
  }
  const pick = (index: number, code: string) => {
    const next = [draft.languages[0] ?? "", draft.languages[1] ?? ""];
    next[index] = code;
    setDraft({ ...draft, languages: next });
  };

  return (
    <div className="desk">
      <form onSubmit={(event) => { event.preventDefault(); void run(() => put("streamer-card", cardBody(draft), "Saved. Your card in Discord is up to date."), setSaved); }}>
        <fieldset disabled={busy}>
          {FIELDS.map((field) => {
            const { name, label } = field;
            const props = {
              id: name, value: draft[name], required: true, maxLength: limits[name], "aria-describedby": `${name}-hint`,
              onChange: (event: { target: { value: string } }) => setDraft({ ...draft, [name]: event.target.value }),
            };
            return (
              <div className="entry" key={name}>
                <label htmlFor={name}>{label}</label>
                {"rows" in field ? <textarea rows={field.rows} {...props} /> : <input type="text" autoComplete="off" {...props} />}
                <span id={`${name}-hint`}>{"hint" in field ? field.hint : `${limits[name] - draft[name].length} characters left`}</span>
              </div>
            );
          })}
          {["Main language of your stream", "Second language (optional)"].slice(0, limits.languages).map((label, index) => (
            <div className="entry" key={label}>
              <label htmlFor={`language-${index}`}>{label}</label>
              <select id={`language-${index}`} required={index === 0} value={draft.languages[index] ?? ""} onChange={(event) => pick(index, event.target.value)}>
                <option value="">{index ? "None" : "Please choose"}</option>
                {languages.filter(({ code }) => index === 0 || code !== draft.languages[0]).map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
              </select>
            </div>
          ))}
          <button className="cta">{busy ? "Saving …" : card ? "Save card" : "Create card"}</button>
        </fieldset>
      </form>
      <div role="status">{saved && <p className="flash">{saved.text}</p>}</div>
      <section>
        <h2>Your card on the website</h2>
        <p>
          {visible ? "Your card is on our public streamers page." : "Your card is only in our Discord."} Everyone on the internet can see a
          card on the website: your server name, stream link, links to your other channels, games, languages, usual times, planned streams and what you wrote about yourself.
          You add other channels and planned streams in Discord. Later changes appear there too. You can hide it here at any time.
        </p>
        <button
          type="button" className="ghost after" disabled={busy || (!visible && !card)}
          onClick={() => void run(() => put("streamer-card-visible", { visible: !visible }, visible ? "Your card disappears from the website within a few minutes." : "Your card appears on the website within a few minutes."), setShown)}
        >{visible ? "Hide my card on the website" : "Show my card on the website"}</button>
        {!visible && !card && <p>Create your card first.</p>}
        <div role="status">{shown && <p className="flash">{shown.text}</p>}</div>
      </section>
    </div>
  );
}
