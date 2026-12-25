"use client";

import { useEffect, useState } from "react";
import { changesBetween, draftOf, type Draft, type Profile, type Section, type TextName } from "../lib/profile-changes";

const GROUP_TEXT: Record<string, [title: string, hint: string]> = {
  platforms: ["Platforms", "Where do you usually play?"],
  hobbies: ["Hobbies", "They show up in your Discord profile."],
  notifications: ["Notifications", "We ping you only for what you pick."],
  content: ["News and deals", "Get pinged when something new is posted."],
  age: ["Age group", "Optional. Other members can see it as a role."],
  gender: ["Gender", "Optional. Other members can see it as a role."],
};
const TEXTS: [name: TextName, label: string][] = [
  ["about", "About me"],
  ["interests", "Hobbies and interests"],
  ["lookingFor", "What are you looking for on GamerHQ?"],
];
const PROBLEMS: Record<string, string> = {
  sign_in_required: "Your sign-in has ended. Sign in again to save.",
  not_a_member: "You are no longer in our Discord. Join again to save.",
  rules_first: "Accept the server rules in Discord first, then save again.",
  timed_out: "You are timed out on the server. You can save again when the timeout ends.",
  changed: "An option changed in the meantime. Reload the page and choose again.",
  too_long: "One of your texts is too long.",
  too_many: "Too many changes at once. Wait a minute, then save again.",
};
const UNCONFIRMED = "We could not confirm that everything was saved. Reload the page to see your current profile.";

const STEPS: Record<Section, string> = {
  games: "your games", options: "your options", texts: "your member card", leaderboard: "your leaderboard choice",
};

type Status = { kind: "idle" | "saved" } | { kind: "saving"; section: Section; step: number; steps: number } | { kind: "problem"; code: string };

export function ProfileEditor({ profile }: { profile: Profile }) {
  const [saved, setSaved] = useState<Draft>(() => draftOf(profile));
  const [draft, setDraft] = useState<Draft>(saved);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const { count } = changesBetween(saved, draft);
  const saving = status.kind === "saving";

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
  const toggle = (list: string[], item: string) =>
    list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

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
  }

  const group = (id: string) => profile.groups.find((item) => item.id === id && item.options.length > 0);
  const options = (id: string) => {
    const found = group(id);
    if (!found) return null;
    const [title, hint] = GROUP_TEXT[id];
    const keys = found.options.map((option) => option.key);
    const others = draft.options.filter((key) => !keys.includes(key));
    return (
      <fieldset key={id}>
        <legend>{title}</legend>
        <p>{hint}</p>
        <div className="picks">
          {found.single && (
            <label>
              <input type="radio" name={id} checked={others.length === draft.options.length} onChange={() => change({ options: others })} />
              Prefer not to say
            </label>
          )}
          {found.options.map(({ key, label }) => (
            <label key={key}>
              <input
                type={found.single ? "radio" : "checkbox"} name={id} checked={draft.options.includes(key)}
                onChange={() => change({ options: found.single ? [...others, key] : toggle(draft.options, key) })}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  };

  return (
    // The browser must not send this form itself: changes go through save().
    <form className="profile" onSubmit={(event) => { event.preventDefault(); void save(); }}>
      <fieldset className="parts" disabled={saving}>
        <GamePicker profile={profile} selected={draft.games} onToggle={(id) => change({ games: toggle(draft.games, id) })} />
        <section>
          <h2>Your member card</h2>
          <p>Every member can see this card in our Discord.</p>
          <div className="editing">
            <div>
              {TEXTS.map(([name, label]) => (
                <div className="entry" key={name}>
                  <label htmlFor={name}>{label}</label>
                  <textarea
                    id={name} rows={name === "about" ? 5 : 3} maxLength={profile.texts[name].limit} value={draft.texts[name]}
                    aria-describedby={`${name}-left`}
                    onChange={(event) => change({ texts: { ...draft.texts, [name]: event.target.value } })}
                  />
                  <span id={`${name}-left`}>{profile.texts[name].limit - draft.texts[name].length} characters left</span>
                </div>
              ))}
            </div>
            <CardPreview profile={profile} draft={draft} />
          </div>
        </section>
        <section className="groups">
          <h2>How you play</h2>
          {["platforms", "hobbies", "notifications", "content"].map(options)}
        </section>
        <section className="groups">
          <h2>Personal details</h2>
          {["age", "gender"].map(options)}
        </section>
        <section>
          <h2>Website leaderboard</h2>
          <div className="picks">
            <label>
              <input type="checkbox" checked={draft.leaderboard} onChange={() => change({ leaderboard: !draft.leaderboard })} />
              Show me on the public leaderboard
            </label>
          </div>
          <p>Everyone on the internet can then see your server name, rank and level. You can hide yourself here at any time. If you are under 16, a parent must agree first.</p>
        </section>
      </fieldset>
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
            <button type="button" className="undo" disabled={saving} onClick={() => { setDraft(saved); setStatus({ kind: "idle" }); }}>Undo</button>
            <button className="cta small" disabled={saving}>{saving ? "Saving…" : <>Save<span> changes</span></>}</button>
          </>
        )}
      </div>
    </form>
  );
}

function GamePicker({ profile, selected, onToggle }: { profile: Profile; selected: string[]; onToggle: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [mine, setMine] = useState(false);
  const needle = query.trim().toLowerCase();
  const tags = [...new Set(profile.games.flatMap((game) => game.tags))].sort((a, b) => a.localeCompare(b));
  const shown = profile.games.filter((game) => game.name.toLowerCase().includes(needle)
    && (!tag || game.tags.includes(tag)) && (!mine || selected.includes(game.id)));
  return (
    <section>
      <h2>Your games</h2>
      <p>You see the channels of the games you pick, and people find you for a match.</p>
      <div className="filters">
        <div className="finder">
          <label htmlFor="game-search">Search games</label>
          <input
            id="game-search" type="search" value={query} autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
            // Enter would save the whole form.
            onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
          />
        </div>
        {tags.length > 1 && (
          <div className="finder">
            <label htmlFor="game-tag">Type</label>
            <select id="game-tag" value={tag} onChange={(event) => setTag(event.target.value)}>
              <option value="">All types</option>
              {tags.map((name) => <option key={name}>{name}</option>)}
            </select>
          </div>
        )}
        <div className="picks">
          <label><input type="checkbox" checked={mine} onChange={() => setMine(!mine)} />Only my games ({selected.length})</label>
        </div>
      </div>
      <p className="zone" aria-live="polite">{shown.length} of {profile.games.length} games</p>
      {shown.length ? (
        <div className="picks games-list">
          {shown.map((game) => (
            <label key={game.id}>
              <input type="checkbox" checked={selected.includes(game.id)} onChange={() => onToggle(game.id)} />
              {game.name}
            </label>
          ))}
        </div>
      ) : <p>No game found. You can suggest it in our Discord.</p>}
    </section>
  );
}

function CardPreview({ profile, draft }: { profile: Profile; draft: Draft }) {
  const games = profile.games.filter((game) => draft.games.includes(game.id)).map((game) => game.name);
  const platforms = profile.groups.find((item) => item.id === "platforms")?.options
    .filter((option) => draft.options.includes(option.key)).map((option) => option.label) ?? [];
  const rows = [
    ["About Me", draft.texts.about], ["Games", games.join(", ")], ["Platforms", platforms.join(", ")],
    ["Interests", draft.texts.interests], ["Looking For", draft.texts.lookingFor],
  ].filter(([, value]) => value.trim());
  return (
    <aside className="membercard" aria-label="Preview of your member card">
      <h3>{profile.name}</h3>
      <p>GamerHQ Member Profile</p>
      {rows.length ? (
        <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      ) : <p>Your card is empty. Write a few words or pick a game.</p>}
    </aside>
  );
}
