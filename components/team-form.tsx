"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { MemberRequests } from "../lib/member-requests";
import { TEAM, TEAM_LIMIT } from "../lib/team-application";
import { sendRequest, type SendResult } from "./send-request";

const UNCONFIRMED = "We could not confirm that your application arrived. Reload the page before you send it again.";

export function TeamForm({ positions }: { positions: MemberRequests["applications"] }) {
  const router = useRouter();
  const [picked, setPicked] = useState("");
  const [texts, setTexts] = useState({ motivation: "", contribution: "" });
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);
  // After sending, that position is no longer in the list.
  const role = positions.find(({ position }) => position === picked) ?? positions[0];

  async function send() {
    setSending(true);
    setResult(null);
    const next = await sendRequest("application", {
      position: role.position, motivation: texts.motivation.trim(), contribution: texts.contribution.trim(),
    }, UNCONFIRMED);
    setSending(false);
    setResult(next);
    if (!next.sent) return;
    setTexts({ motivation: "", contribution: "" });
    router.refresh();
  }

  const fields = [["motivation", "Why would you like to join the team?"], ["contribution", role?.question]] as const;
  return (
    <div className="desk">
      {role && (
        <form onSubmit={(event) => { event.preventDefault(); void send(); }}>
          <fieldset className="picks" disabled={sending}>
            <legend>What would you like to do?</legend>
            {positions.map(({ position }) => (
              <label key={position}>
                <input type="radio" name="position" checked={position === role.position} onChange={() => { setPicked(position); setResult(null); }} />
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
