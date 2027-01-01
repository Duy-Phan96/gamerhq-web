"use client";

import Link from "next/link";
import { useState } from "react";
import { channelLink, LIMITS } from "../lib/streamer-application";
import { joinAsStreamer, type SendResult } from "./send-request";

/** What a streamer does first. `url` leads to the setup channel in Discord. */
export function StreamerWelcome({ text, url }: { text: string; url?: string | null }) {
  return (
    <>
      <p className="flash"><strong>{text}</strong> Next, set up your streamer card, so that members can find you.</p>
      <div className="onward">
        <Link className="cta" href="/me/streamer" prefetch={false}>Set up your streamer card</Link>
        {url && <a className="ghost" href={url} target="_blank" rel="noreferrer">Do it in Discord</a>}
      </div>
    </>
  );
}

/** One link, and the bot gives the Streamer role (owner 2026-12-31: no application). */
export function StreamerJoin() {
  const [link, setLink] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);

  async function join() {
    setSending(true);
    setResult(null);
    setResult(await joinAsStreamer(channelLink(link)));
    setSending(false);
  }

  return (
    <div className="desk">
      {!result?.sent && (
        <form onSubmit={(event) => { event.preventDefault(); void join(); }}>
          <fieldset disabled={sending}>
            <div className="entry">
              <label htmlFor="channel">Link to your channel</label>
              <input id="channel" type="text" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} required
                maxLength={LIMITS.link} aria-describedby="channel-hint" value={link} onChange={(event) => setLink(event.target.value)} />
              <span id="channel-hint">Twitch, YouTube, Kick or TikTok. For example: twitch.tv/yourname</span>
            </div>
            <button className="cta">{sending ? "Joining …" : "Join as a streamer"}</button>
          </fieldset>
        </form>
      )}
      <div role="status">
        {result && (result.sent ? <StreamerWelcome text={result.text} url={result.url} /> : <p className="flash">{result.text}</p>)}
      </div>
    </div>
  );
}
