"use client";

import Link from "next/link";
import { useState } from "react";

/** The member's own choice: a name or "Anonymous" in the public list of hidden achievements. */
export function NameVisibility({ visible: initial }: { visible: boolean }) {
  const [visible, setVisible] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "problem">("idle");
  async function toggle() {
    setState("saving");
    const response = await fetch("/api/me/achievement-name", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ visible: !visible }),
    }).catch(() => null);
    if (!response?.ok) return setState("problem");
    setVisible(!visible);
    setState("idle");
  }
  return (
    <div className="own-card name-card">
      <div>
        <h3>Your name on the website</h3>
        <p role="status">
          {state === "problem" ? "We could not confirm this change. Reload the page to see the current state."
            : visible ? "Your server name is shown next to the hidden achievements you found, with the date. Everyone on the internet can see it."
              : "The public list of hidden achievements shows you as Anonymous. If you switch your name on, everyone on the internet can see your server name next to the ones you found, with the date."}
        </p>
        <p><Link className="textlink" href="/achievements" prefetch={false}>See the public list</Link> A change takes a few minutes to appear there.</p>
      </div>
      <button type="button" disabled={state === "saving"} onClick={toggle}>
        {state === "saving" ? "Saving…" : visible ? "Hide my name" : "Show my name"}
      </button>
    </div>
  );
}
