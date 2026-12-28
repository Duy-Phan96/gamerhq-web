"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LIMITS, streamerFields } from "../lib/streamer-application";
import { ContactField, NO_CONTACT } from "./contact-field";
import { sendOpenApplication, sendRequest, type SendResult } from "./send-request";

const FIELDS = [
  { name: "channel", label: "Link to your channel", hint: "Twitch, YouTube, Kick or TikTok. For example: twitch.tv/yourname" },
  { name: "games", label: "What do you play, and when are you usually live?", hint: "For example: Rust and Valheim, Fridays from 8 PM Berlin time" },
  { name: "motivation", label: "Why would you like to stream with GamerHQ?", rows: 4 },
] as const;
const UNCONFIRMED = "We could not confirm that your application arrived. Reload the page before you send it again.";
const GUEST_UNCONFIRMED = "We could not confirm that your application arrived. Please try again in a few minutes.";

/** `guest`: somebody who is not in our Discord, who needs a contact instead of the private chat. */
export function StreamerForm({ guest }: { guest?: { signedIn: boolean } }) {
  const router = useRouter();
  const [texts, setTexts] = useState({ channel: "", games: "", motivation: "" });
  const [contact, setContact] = useState(NO_CONTACT);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);

  async function send() {
    setSending(true);
    setResult(null);
    const fields = streamerFields(texts.channel, texts.games, texts.motivation);
    const next = await (guest ? sendOpenApplication(fields, contact, GUEST_UNCONFIRMED) : sendRequest("application", fields, UNCONFIRMED));
    setSending(false);
    setResult(next);
    if (next.sent && !guest) router.refresh();
  }

  return (
    <div className="desk">
      {!result?.sent && (
        <form onSubmit={(event) => { event.preventDefault(); void send(); }}>
          <fieldset disabled={sending}>
            {FIELDS.map((field) => {
              const { name, label } = field;
              const props = {
                id: name, value: texts[name], required: true, maxLength: LIMITS[name], "aria-describedby": `${name}-hint`,
                onChange: (event: { target: { value: string } }) => setTexts({ ...texts, [name]: event.target.value }),
              };
              return (
                <div className="entry" key={name}>
                  <label htmlFor={name}>{label}</label>
                  {"rows" in field ? <textarea rows={field.rows} {...props} /> : <input type="text" autoComplete="off" {...props} />}
                  <span id={`${name}-hint`}>{"hint" in field ? field.hint : `${LIMITS[name] - texts[name].length} characters left`}</span>
                </div>
              );
            })}
            {guest && <ContactField signedIn={guest.signedIn} value={contact} onChange={setContact} />}
            <button className="cta">{sending ? "Sending …" : "Send application"}</button>
          </fieldset>
        </form>
      )}
      <div role="status">
        {result && <p className="flash">{result.text}{result.url && <> <a className="textlink" href={result.url} rel="noreferrer">Open the chat</a></>}</p>}
      </div>
    </div>
  );
}
