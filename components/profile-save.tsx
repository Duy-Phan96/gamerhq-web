"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { changesBetween, draftOf, type Draft, type Profile, type Section } from "../lib/profile-changes";

const PROBLEMS: Record<string, string> = {
  sign_in_required: "Your sign-in has ended. Sign in again to save.",
  not_a_member: "You are no longer in our Discord. Join again to save.",
  rules_first: "Accept the server rules in Discord first, then save again.",
  timed_out: "You are timed out on the server. You can save again when the timeout ends.",
  changed: "An option changed in the meantime. Reload the page and choose again.",
  too_long: "One of your texts is too long.",
  too_many: "Too many changes at once. Wait a minute, then save again.",
};
const UNCONFIRMED = "We could not confirm that everything was saved. Reload the page to see your current choices.";

const STEPS: Record<Section, string> = {
  games: "your games", options: "your options", texts: "your member card", leaderboard: "your leaderboard choice",
};

type Status = { kind: "idle" | "saved" } | { kind: "saving"; section: Section; step: number; steps: number } | { kind: "problem"; code: string };

export const toggled = (list: string[], item: string) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

/** What the member changed on this page and has not saved yet. */
export function useDraft(profile: Profile) {
  const router = useRouter();
  const [saved, setSaved] = useState<Draft>(() => draftOf(profile));
  const [draft, setDraft] = useState<Draft>(saved);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const { count } = changesBetween(saved, draft);

  useEffect(() => {
    if (!count) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [count]);

  const change = (part: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...part }));
    setStatus((current) => (current.kind === "saved" ? { kind: "idle" } : current));
  };

  async function save() {
    const { requests } = changesBetween(saved, draft);
    for (const [index, { section, body }] of requests.entries()) {
      setStatus({ kind: "saving", section, step: index + 1, steps: requests.length });
      let code: string | null = null;
      try {
        const response = await fetch(`/api/me/${section}`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
        });
        if (!response.ok) code = (await response.json().catch(() => ({}))).code ?? "unavailable";
      } catch {
        code = "unavailable";
      }
      if (code) return setStatus({ kind: "problem", code });
      setSaved((current) => ({ ...current, [section]: draft[section] }));
    }
    setStatus({ kind: "saved" });
    // The other pages show the new choices at once.
    router.refresh();
  }

  const undo = () => { setDraft(saved); setStatus({ kind: "idle" }); };
  return { draft, change, save, undo, count, status, saving: status.kind === "saving" };
}

/** Sticks to the bottom while something is not saved. Belongs into the form that saves. */
export function SaveBar({ count, status, saving, undo }: Pick<ReturnType<typeof useDraft>, "count" | "status" | "saving" | "undo">) {
  return (
    <div className="savebar" data-open={count > 0 || status.kind !== "idle"} data-saving={saving}>
      <p role="status">
        {status.kind === "problem" ? PROBLEMS[status.code] ?? UNCONFIRMED
          : status.kind === "saving" ? `Saving ${STEPS[status.section]}${status.steps > 1 ? ` (${status.step} of ${status.steps})` : ""}…`
            : count ? `${count} unsaved ${count === 1 ? "change" : "changes"}`
              : status.kind === "saved" ? "Saved. Your Discord profile is up to date." : ""}
      </p>
      {status.kind === "problem" && status.code === "sign_in_required" && <a className="ghost" href="/api/auth/discord/start">Sign in</a>}
      {count > 0 && (
        <>
          <button type="button" className="undo" disabled={saving} onClick={undo}>Undo</button>
          <button className="cta small" disabled={saving}>{saving ? "Saving…" : <>Save<span> changes</span></>}</button>
        </>
      )}
    </div>
  );
}
