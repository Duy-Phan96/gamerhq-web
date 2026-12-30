"use client";

import Link from "next/link";
import type { Draft, Profile, TextName } from "../lib/profile-changes";
import { SaveBar, toggled, useDraft } from "./profile-save";

const GROUP_TEXT: Record<string, [title: string, hint: string]> = {
  platforms: ["Platforms", "Where do you usually play?"],
  hobbies: ["Hobbies", "They show up in your Discord profile."],
  notifications: ["Notifications", "We ping you only for what you pick."],
  content: ["News and deals", "Get pinged when something new is posted."],
  age: ["Age group", "Optional. Other members can see it as a role."],
  gender: ["Gender", "Optional. Other members can see it as a role."],
};
const TEXTS: Record<TextName, [label: string, hint: string]> = {
  about: ["About me", "What should others know about you?"],
  interests: ["Interests", "Your hobbies and what you like besides games."],
  lookingFor: ["Looking for", "What are you looking for on GamerHQ?"],
};

/** The member card first, with its parts in the order of the card in Discord; then everything that is not on it. */
export function ProfileEditor({ profile }: { profile: Profile }) {
  const form = useDraft(profile);
  const { draft, change } = form;

  const options = (id: string) => {
    const found = profile.groups.find((item) => item.id === id && item.options.length > 0);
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
                onChange={() => change({ options: found.single ? [...others, key] : toggled(draft.options, key) })}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  };

  const text = (name: TextName) => {
    const [label, hint] = TEXTS[name];
    const { limit } = profile.texts[name];
    return (
      <div className="entry">
        <label htmlFor={name}>{label}</label>
        <p id={`${name}-hint`}>{hint}</p>
        <textarea
          id={name} rows={name === "about" ? 5 : 3} maxLength={limit} value={draft.texts[name]}
          aria-describedby={`${name}-hint ${name}-left`}
          onChange={(event) => change({ texts: { ...draft.texts, [name]: event.target.value } })}
        />
        <span id={`${name}-left`}>{limit - draft.texts[name].length} characters left</span>
      </div>
    );
  };

  return (
    // The browser must not send this form itself: changes go through save().
    <form className="profile" onSubmit={(event) => { event.preventDefault(); void form.save(); }}>
      <fieldset className="parts" disabled={form.saving}>
        <section>
          <h2>Your member card</h2>
          <p>Every member can see this card in our Discord.</p>
          <div className="editing">
            <div className="groups">
              {text("about")}
              <div className="entry">
                <h3>Games</h3>
                <p>{draft.games.length === 1 ? "You picked 1 game." : `You picked ${draft.games.length} games.`} <Link className="textlink" href="/me/games" prefetch={false}>Change your games</Link></p>
              </div>
              {options("platforms")}
              {text("interests")}
              {text("lookingFor")}
            </div>
            <CardPreview profile={profile} draft={draft} />
          </div>
        </section>
        <section className="groups">
          <h2>Your roles in Discord</h2>
          <p>These are not on your member card.</p>
          {["hobbies", "notifications", "content", "age", "gender"].map(options)}
        </section>
        {/* The leaderboard is off the website for now. Who agreed to it can still withdraw. */}
        {profile.leaderboard && <section>
          <h2>Website leaderboard</h2>
          <div className="picks">
            <label>
              <input type="checkbox" checked={draft.leaderboard} onChange={() => change({ leaderboard: !draft.leaderboard })} />
              Show me on the public leaderboard
            </label>
          </div>
          <p>The leaderboard is off the website for now, so nobody sees your entry. Switch this off if you no longer want to be listed.</p>
        </section>}
      </fieldset>
      <SaveBar {...form} />
    </form>
  );
}

function CardPreview({ profile, draft }: { profile: Profile; draft: Draft }) {
  const games = profile.games.filter((game) => draft.games.includes(game.id)).map((game) => game.name);
  const platforms = profile.groups.find((item) => item.id === "platforms")?.options
    .filter((option) => draft.options.includes(option.key)).map((option) => option.label) ?? [];
  const rows = [
    ["About me", draft.texts.about], ["Games", games.join(", ")], ["Platforms", platforms.join(", ")],
    ["Interests", draft.texts.interests], ["Looking for", draft.texts.lookingFor],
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
