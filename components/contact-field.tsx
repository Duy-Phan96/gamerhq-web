"use client";

import { EMAIL_LIMIT } from "../lib/open-applications";

export type Contact = { email: string; trap: string };
export const NO_CONTACT: Contact = { email: "", trap: "" };

/** How the team reaches somebody who is not in our Discord. `signedIn`: the Discord account is already a contact. */
export function ContactField({ signedIn, value, onChange }: { signedIn: boolean; value: Contact; onChange: (value: Contact) => void }) {
  return (
    <div className="entry">
      <label htmlFor="email">{signedIn ? "Your email address (optional)" : "Your email address"}</label>
      <input
        id="email" type="email" autoComplete="email" required={!signedIn} maxLength={EMAIL_LIMIT} value={value.email} aria-describedby="email-hint"
        onChange={(event) => onChange({ ...value, email: event.target.value })}
      />
      <span id="email-hint">
        {signedIn ? "Discord may not let us write to you while you are not on our server. " : ""}
        Only our team sees it, and we use it only to answer you. <a className="textlink" href="/privacy#applications" target="_blank" rel="noopener">Privacy</a>
      </span>
      {/* People do not see this field. Programs that fill in every field give themselves away. */}
      <div hidden><input type="text" name="website" aria-label="Leave this empty" tabIndex={-1} autoComplete="off" value={value.trap} onChange={(event) => onChange({ ...value, trap: event.target.value })} /></div>
    </div>
  );
}
