"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { MemberRequests } from "../lib/member-requests";
import { TEAM, TEAM_LIMIT } from "../lib/team-application";
import { ContactField, NO_CONTACT } from "./contact-field";
import { sendOpenApplication, sendRequest, type SendResult } from "./send-request";

const UNCONFIRMED = "We could not confirm that your answers arrived. Reload the page before you send it again.";
const GUEST_UNCONFIRMED = "We could not confirm that your answers arrived. Please try again in a few minutes.";

/** `chosen`: the role whose button was pressed. `guest`: somebody who is not in our Discord, who needs a contact instead of the private chat. */
export function TeamForm({ positions, chosen, guest }: { positions: MemberRequests["applications"]; chosen?: string; guest?: { signedIn: boolean } }) {
  const router = useRouter();
  const [picked, setPicked] = useState({ chosen, position: chosen });
  // The button of another role on this page changes the choice and keeps the texts.
  if (picked.chosen !== chosen) setPicked({ chosen, position: chosen });
  const [texts, setTexts] = useState({ motivation: "", contribution: "" });
  const [contact, setContact] = useState(NO_CONTACT);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);
  // After sending, that position is no longer in the list.
  const role = positions.find(({ position }) => position === picked.position) ?? positions[0];

  async function send() {
    setSending(true);
    setResult(null);
    const fields = { position: role.position, motivation: texts.motivation.trim(), contribution: texts.contribution.trim() };
    const next = await (guest ? sendOpenApplication(fields, contact, GUEST_UNCONFIRMED) : sendRequest("application", fields, UNCONFIRMED));
    setSending(false);
    setResult(next);
    if (!next.sent) return;
    setTexts({ motivation: "", contribution: "" });
    if (!guest) router.refresh();
  }

  const fields = [["motivation", "Why would you like to join our team?"], ["contribution", role?.question]] as const;
  return (
    <div className="desk">
      {role && (
        <form onSubmit={(event) => { event.preventDefault(); void send(); }}>
          <fieldset className="picks" disabled={sending}>
            <legend>What would you like to do?</legend>
            {positions.map(({ position }) => (
              <label key={position}>
                <input type="radio" name="position" checked={position === role.position} onChange={() => { setPicked({ chosen, position }); setResult(null); }} />
                {TEAM[position].title}
              </label>
            ))}
          </fieldset>
          <fieldset disabled={sending}>
            {fields.map(([name, label]) => (
              <div className="entry" key={name}>
                <label htmlFor={name}>{label}</label>
                <textarea
                  id={name} rows={4} required maxLength={TEAM_LIMIT} value={texts[name]} aria-describedby={`${name}-hint`}
                  onChange={(event) => setTexts({ ...texts, [name]: event.target.value })}
                />
                <span id={`${name}-hint`}>{TEAM_LIMIT - texts[name].length} characters left</span>
              </div>
            ))}
            {guest && <ContactField signedIn={guest.signedIn} value={contact} onChange={setContact} />}
            <button className="cta">{sending ? "Sending …" : "Send to the team"}</button>
          </fieldset>
        </form>
      )}
      <div role="status">
        {result && <p className="flash">{result.text}{result.url && <> <a className="textlink" href={result.url} rel="noreferrer">Open the chat</a></>}</p>}
      </div>
    </div>
  );
}
