"use client";

import { useState, type CSSProperties } from "react";
import { rankOf, ranks, type RankName } from "../lib/ranks";
import { RankBadge } from "./rank-badge";

const number = new Intl.NumberFormat("en-GB");

/** All ranks as stairs. Choosing one shows its steps and what it brings. `own` marks the member's place.
 * `folded` shows the details only once a rank is chosen. */
export function RankLadder({ own, folded }: { own?: { rank: string | null; totalXp: number }; folded?: boolean }) {
  const place = rankOf(own?.rank);
  const [chosen, setChosen] = useState<RankName | null>(place?.rank.name ?? (folded ? null : "Bronze"));
  const shown = ranks.find(({ name }) => name === chosen);
  const missing = own && shown ? shown.xp - own.totalXp : 0;
  const mine = (name: string) => place !== null && name === own?.rank;
  return (
    <div className="ladder">
      <div className="stairs" role="radiogroup" aria-label="Ranks">
        {ranks.map(({ name, level, color }, i) => (
          <label key={name} style={{ "--c": color, "--n": i + 1 } as CSSProperties}>
            <input type="radio" name="rank" value={name} checked={name === chosen} onChange={() => setChosen(name)} />
            {place?.rank.name === name && <em>You</em>}
            <RankBadge name={name} />
            <span><strong>{name}</strong> Level {level}{name === "Legend" && "+"}</span>
          </label>
        ))}
      </div>
      <div aria-live="polite">{shown && (
      <section className="rank-details" style={{ "--c": shown.color } as CSSProperties}>
        <header>
          <RankBadge name={shown.name} lit={place?.rank === shown ? place.lit : 0} />
          <div>
            <h3>{shown.name}</h3>
            <p>{shown.lastLevel ? `Level ${shown.level} to ${shown.lastLevel}` : `Level ${shown.level} and up`}, {shown.xp ? `from ${number.format(shown.xp)} XP` : "where everyone starts"}</p>
            {own && <p className="reach">{place?.rank === shown ? "You are here." : missing > 0 ? `${number.format(missing)} XP to go.` : "You have been here."}</p>}
          </div>
        </header>
        <div>
          <h4>What you get</h4>
          <ul>{shown.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul>
        </div>
        {shown.steps.length > 0 ? (
          <div>
            <h4>Four steps</h4>
            <ol>
              {shown.steps.map((step) => (
                <li key={step.name} aria-current={mine(step.name) ? "step" : undefined}>
                  <RankBadge name={shown.name} lit={step.lit} />
                  <strong>{step.name}</strong>
                  <span>Level {step.level}</span>
                  <span>{number.format(step.xp)} XP</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div>
            <h4>One step</h4>
            <p>{shown.name} has no smaller steps.{shown.lastLevel ? "" : " Your level keeps rising after 100."}</p>
          </div>
        )}
      </section>
      )}</div>
    </div>
  );
}
