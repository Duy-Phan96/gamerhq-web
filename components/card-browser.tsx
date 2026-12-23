"use client";

import Link from "next/link";
import { useState } from "react";
import { choicesOf, filterCards, type CardList } from "../lib/member-cards";

const PAGE = 24;
const MAX_GAMES = 4;

export function CardBrowser({ list }: { list: CardList }) {
  const [filter, setFilter] = useState({ name: "", game: "", platform: "" });
  const [limit, setLimit] = useState(PAGE);
  const found = filterCards(list.cards, filter);
  const change = (part: Partial<typeof filter>) => {
    setFilter((current) => ({ ...current, ...part }));
    setLimit(PAGE);
  };
  return (
    <>
      <div className="filters">
        <div className="finder">
          <label htmlFor="member-search">Search members</label>
          <input id="member-search" type="search" autoComplete="off" value={filter.name} onChange={(event) => change({ name: event.target.value })} />
        </div>
        {(["games", "platforms"] as const).map((key) => {
          const field = key === "games" ? "game" : "platform";
          return (
            <div className="finder" key={key}>
              <label htmlFor={`member-${field}`}>{key === "games" ? "Plays" : "Platform"}</label>
              <select id={`member-${field}`} value={filter[field]} onChange={(event) => change({ [field]: event.target.value })}>
                <option value="">{key === "games" ? "Any game" : "Any platform"}</option>
                {choicesOf(list.cards, key).map((name) => <option key={name}>{name}</option>)}
              </select>
            </div>
          );
        })}
      </div>
      <p className="zone" aria-live="polite">{found.length} {found.length === 1 ? "member" : "members"}</p>
      <ul className="cards">
        {found.slice(0, limit).map((card) => (
          <li key={card.id}>
            <h2><Link href={`/me/members/${card.id}`} prefetch={false}>{card.name}</Link></h2>
            <p>{[card.rank, card.id === list.own && "This is you"].filter(Boolean).join(" · ") || "No rank yet"}</p>
            <dl>
              {card.lookingFor && <div><dt>Looking for</dt><dd>{card.lookingFor}</dd></div>}
              {card.games.length > 0 && (
                <div><dt>Games</dt><dd>{card.games.slice(0, MAX_GAMES).join(", ")}{card.games.length > MAX_GAMES && ` and ${card.games.length - MAX_GAMES} more`}</dd></div>
              )}
              {card.platforms.length > 0 && <div><dt>Platforms</dt><dd>{card.platforms.join(", ")}</dd></div>}
            </dl>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p>No member matches. Try another game or platform.</p>}
      {found.length > limit && <button type="button" className="ghost after" onClick={() => setLimit(limit + PAGE)}>Show more</button>}
    </>
  );
}

const PROBLEM = "We could not confirm this change. Reload the page to see the current state.";

export function CardVisibility({ visible: initial }: { visible: boolean }) {
  const [visible, setVisible] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "problem">("idle");
  async function toggle() {
    setState("saving");
    const response = await fetch("/api/me/card", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ visible: !visible }),
    }).catch(() => null);
    if (!response?.ok) return setState("problem");
    setVisible(!visible);
    setState("idle");
  }
  return (
    <div className="own-card">
      <p role="status">
        {state === "problem" ? PROBLEM
          : visible ? "Members who are signed in can see your card here, with your rank, level and achievements."
            : "Your card is hidden on the website. It stays in #membercards in our Discord."}
      </p>
      <button type="button" disabled={state === "saving"} onClick={toggle}>
        {state === "saving" ? "Saving…" : visible ? "Hide my card" : "Show my card"}
      </button>
    </div>
  );
}
