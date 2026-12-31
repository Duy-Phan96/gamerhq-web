"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { GROUPS, type MessageSwitch } from "../lib/member-messages";

const PROBLEMS: Record<string, string> = {
  sign_in_required: "Your sign-in has ended. Reload the page and sign in again.",
  not_a_member: "You are no longer in our Discord. Join again first.",
  rules_first: "Accept the server rules in Discord first.",
  timed_out: "You are timed out on the server. Try again when the timeout ends.",
  too_many: "Too many changes at once. Wait a minute.",
};
const UNCONFIRMED = "We could not confirm your change. Here is the current state.";

/** Shows only the switches that the bot offers. The guide comes as `children`, so the message can stay below it. */
export function NotificationSettings({ switches, children }: { switches: MessageSwitch[]; children: ReactNode }) {
  const router = useRouter();
  // What was switched here: shown at once, so the next switch does not have to wait for Discord.
  const [chosen, setChosen] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const hide = setTimeout(() => setMessage(""), 10_000);
    return () => clearTimeout(hide);
  }, [message]);

  async function change(key: string, label: string, on: boolean) {
    // Not `disabled`: that would take the keyboard focus away from the switch.
    if (saving.includes(key)) return;
    setSaving((current) => [...current, key]);
    setChosen((current) => ({ ...current, [key]: on }));
    let text = UNCONFIRMED;
    let saved = false;
    try {
      const response = await fetch(key === "reminders" ? "/api/me/reminders" : "/api/me/messages", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(key === "reminders" ? { on } : { key, on }),
      });
      saved = response.ok;
      text = saved ? `${label}: ${on ? "on" : "off"}.` : PROBLEMS[(await response.json()).code] ?? UNCONFIRMED;
    } catch {
      // Unknown outcome: the refresh below shows what is true.
    }
    if (!saved) setChosen((current) => Object.fromEntries(Object.entries(current).filter(([other]) => other !== key)));
    setSaving((current) => current.filter((other) => other !== key));
    setMessage(text);
    router.refresh();
  }

  return (
    <div aria-busy={saving.length > 0}>
      {GROUPS.map(({ title, text, topics }) => {
        const offered = topics.flatMap((topic) => {
          const found = switches.find(({ key }) => key === topic.key);
          return found ? [{ ...topic, on: chosen[topic.key] ?? found.on }] : [];
        });
        return offered.length > 0 && (
          <section className="alerts" key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
            <ul>
              {offered.map(({ key, label, hint, on }) => (
                <li key={key}>
                  <label htmlFor={key}>{label}</label>
                  <p id={`${key}-hint`}>{hint}</p>
                  <input id={key} type="checkbox" role="switch" checked={on} aria-describedby={`${key}-hint`} onChange={() => change(key, label, !on)} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {children}
      <p className="toast" role="status" data-open={message !== ""}>{message}</p>
    </div>
  );
}
