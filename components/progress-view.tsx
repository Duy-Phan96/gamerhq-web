import type { Collection } from "../lib/member-achievements";
import { closestFirst } from "../lib/member-achievements";
import type { Progress } from "../lib/member-progress";

const number = new Intl.NumberFormat("en-GB");

/** Rank, level and what is missing for the next step. */
export function Standing({ progress }: { progress: Progress }) {
  const { level, levelXp, levelXpNeeded, nextRank } = progress;
  return (
    <>
      <p className="standing"><strong>{progress.rank ?? "No rank yet"}</strong> Level {level}</p>
      {levelXpNeeded ? (
        <>
          <progress value={Math.min(levelXp, levelXpNeeded)} max={levelXpNeeded} aria-label={`Progress to level ${level + 1}`} />
          <p>{number.format(levelXp)} of {number.format(levelXpNeeded)} XP to level {level + 1}.
            {nextRank && ` Next rank: ${nextRank.name} at level ${nextRank.level}.`}</p>
        </>
      ) : <p>You reached the maximum level.</p>}
    </>
  );
}

export function XpSources({ progress }: { progress: Progress }) {
  return (
    <section>
      <h2>Your XP</h2>
      <dl>
        <div><dt>Total</dt><dd>{number.format(progress.totalXp)}</dd></div>
        {progress.sources.map(({ label, xp }) => <div key={label}><dt>{label}</dt><dd>{number.format(xp)}</dd></div>)}
      </dl>
    </section>
  );
}

/** Names only: for a bot version without the collection. */
export function EarnedList({ progress }: { progress: Progress }) {
  return (
    <section>
      <h2>Your achievements</h2>
      {progress.achievements.length ? (
        <ul>{progress.achievements.map(({ name, times }, index) => <li key={index}>{name}{times > 1 && ` ×${times}`}</li>)}</ul>
      ) : <p>None yet. Join an event or a voice channel to get started.</p>}
    </section>
  );
}

export function Gallery({ collection }: { collection: Collection }) {
  const { total, earned, hidden, achievements } = collection;
  const categories = [...new Set(achievements.map((item) => item.category))].sort();
  return (
    <div className="gallery">
      <h2>Achievements</h2>
      <p>You have {number.format(earned)} of {number.format(total)}.
        {hidden > 0 && ` ${number.format(hidden)} hidden ${hidden === 1 ? "one is" : "ones are"} still undiscovered.`}</p>
      {categories.map((category) => (
        <section key={category}>
          <h3>{category}</h3>
          <ul>
            {closestFirst(achievements.filter((item) => item.category === category)).map((item, index) => (
              <li key={index} className={item.unlocked ? "unlocked" : undefined}>
                <h4>{item.name}</h4>
                {item.description && <p>{item.description}</p>}
                {item.unlocked ? <p className="state">Unlocked{item.times > 1 && ` ×${number.format(item.times)}`}</p>
                  : item.progress ? (
                    <>
                      <progress value={Math.min(item.progress.current, item.progress.target)} max={item.progress.target} aria-label={`Progress for ${item.name}`} />
                      <p className="state">{number.format(item.progress.current)} of {number.format(item.progress.target)}</p>
                    </>
                  ) : <p className="state">Not unlocked yet</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
