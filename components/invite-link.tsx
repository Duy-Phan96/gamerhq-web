"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const PROBLEMS: Record<string, string> = {
  sign_in_required: "Your sign-in has ended. Reload the page and sign in again.",
  not_a_member: "You are no longer in our Discord. Join again first.",
  rules_first: "Accept the server rules in Discord first.",
  timed_out: "You are timed out on the server. Try again when the timeout ends.",
  too_many: "Too many changes at once. Wait a minute.",
  not_open: "Invite links are switched off right now.",
  links_full: "There is no room for another link right now. Try again in a few days.",
};
const UNCONFIRMED = "We could not create your link. Try again in a few minutes.";

/** Creates the link on a press, then shows it for copying or for the share menu of a phone. */
export function InviteLink({ url }: { url: string | null }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function create() {
    if (saving) return;
    setSaving(true);
    setMessage("Creating your link…");
    let text = UNCONFIRMED;
    try {
      const response = await fetch("/api/me/invite", { method: "PUT", headers: { "Content-Type": "application/json" }, body: "{}" });
      text = response.ok ? "Your link is ready." : PROBLEMS[(await response.json()).code] ?? UNCONFIRMED;
    } catch {
      // Unknown outcome: the refresh below shows what is true.
    }
    setMessage(text);
    setSaving(false);
    router.refresh();
  }

  async function share() {
    if (!url) return;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title: "Play with me at GamerHQ", url });
      await navigator.clipboard.writeText(url);
      setMessage("Link copied");
    } catch (error) {
      if ((error as Error).name !== "AbortError") setMessage("Select the link and copy it.");
    }
  }

  return (
    <div className="invite-link">
      {url && (
        <div className="entry">
          <label htmlFor="invite-link">Your link</label>
          <input id="invite-link" readOnly value={url} onFocus={(event) => event.target.select()} />
        </div>
      )}
      <div className="buttons">
        {url
          ? <button type="button" className="cta" onClick={share}>Share link</button>
          : <button type="button" className="cta" onClick={create} aria-disabled={saving}>Create my link</button>}
        <span className="shared" role="status">{message}</span>
      </div>
    </div>
  );
}
