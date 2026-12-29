"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import type { Profile } from "../lib/profile-changes";

/** What each choice means. An option that the bot adds later shows only its name. */
const MEANING: Record<string, string> = {
  "community-events": "Events that our team runs for everyone.",
  "public-events": "Open events that any member can join.",
  giveaways: "A new giveaway, and how to enter it.",
  "gaming-news": "News about games and updates.",
  "gaming-deals": "Discounts on games.",
};
const PROBLEMS: Record<string, string> = {
  sign_in_required: "Your sign-in has ended. Reload the page and sign in again.",
  not_a_member: "You are no longer in our Discord. Join again first.",
  rules_first: "Accept the server rules in Discord first.",
  timed_out: "You are timed out on the server. Try again when the timeout ends.",
  too_many: "Too many changes at once. Wait a minute.",
};
const UNCONFIRMED = "We could not confirm your change. Here is the current state.";

/** `reminders` is null while the bot does not offer events. The guide comes as `children`, so the message can stay below it. */
export function NotificationSettings({ groups, reminders, children }: { groups: Profile["groups"]; reminders: boolean | null; children: ReactNode }) {
  const router = useRouter();
  // What was switched here: shown at once, so the next switch does not have to wait for Discord.
  const [chosen, setChosen] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const pings = groups.filter(({ id }) => id === "notifications" || id === "content").flatMap(({ options }) => options);

  useEffect(() => {
    if (!message) return;
    const hide = setTimeout(() => setMessage(""), 10_000);
    return () => clearTimeout(hide);
  }, [message]);

  async function change(key: string, on: boolean, section: "options" | "reminders", body: object, done: string) {
    // Not `disabled`: that would take the keyboard focus away from the switch.
    if (saving.includes(key)) return;
    setSaving((current) => [...current, key]);
    setChosen((current) => ({ ...current, [key]: on }));
    let text = UNCONFIRMED;
    let saved = false;
    try {
      const response = await fetch(`/api/me/${section}`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      saved = response.ok;
      text = saved ? done : PROBLEMS[(await response.json()).code] ?? UNCONFIRMED;
    } catch {
      // Unknown outcome: the refresh below shows what is true.
    }
    if (!saved) setChosen((current) => Object.fromEntries(Object.entries(current).filter(([other]) => other !== key)));
    setSaving((current) => current.filter((other) => other !== key));
    setMessage(text);
    router.refresh();
  }

  const remind = chosen.reminders ?? reminders;
  return (
    <div aria-busy={saving.length > 0}>
      {remind !== null && (
        <section className="alerts">
          <h2>Private messages</h2>
          <p>Our bot writes to you in Discord.</p>
          <ul>
            <Switch
              id="reminders" label="Event reminders" on={remind}
              hint="Before an event you joined starts, with the time and a button to open it."
              onChange={() => change("reminders", !remind, "reminders", { on: !remind }, `Event reminders are ${remind ? "off" : "on"}.`)}
            />
          </ul>
        </section>
      )}
      {pings.length > 0 && (
        <section className="alerts">
          <h2>Pings</h2>
          <p>You are pinged in the channel only for what you pick.</p>
          <ul>
            {pings.map(({ key, label, selected }) => {
              const on = chosen[key] ?? selected;
              return (
                <Switch
                  key={key} id={key} label={label} hint={MEANING[key]} on={on}
                  onChange={() => change(key, !on, "options", { add: on ? [] : [key], remove: on ? [key] : [] }, `${label}: pings are ${on ? "off" : "on"}.`)}
                />
              );
            })}
          </ul>
        </section>
      )}
      {children}
      <p className="toast" role="status" data-open={message !== ""}>{message}</p>
    </div>
  );
}

function Switch({ id, label, hint, on, onChange }: { id: string; label: string; hint?: string; on: boolean; onChange: () => void }) {
  return (
    <li>
      <label htmlFor={id}>{label}</label>
      {hint && <p id={`${id}-hint`}>{hint}</p>}
      <input id={id} type="checkbox" role="switch" checked={on} aria-describedby={hint && `${id}-hint`} onChange={onChange} />
    </li>
  );
}
