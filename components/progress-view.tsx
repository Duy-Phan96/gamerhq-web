import Link from "next/link";
import type { Achievement, Collection } from "../lib/member-achievements";
import { anchorOf, closestFirst, rarityText, stepsOf } from "../lib/member-achievements";
import type { Progress } from "../lib/member-progress";
import { shareable } from "../lib/achievement-pictures";
import { AchievementArt } from "./achievement-art";
import { AchievementShare } from "./achievement-share";
import { rankOf } from "../lib/ranks";
import { GoToEntry } from "./go-to-entry";
import { LocalTime } from "./local-time";
import { RankBadge } from "./rank-badge";

const number = new Intl.NumberFormat("en-GB");

/** Rank, level and what is missing for the next step. */
export function Standing({ progress }: { progress: Progress }) {
  const { level, levelXp, levelXpNeeded, nextRank } = progress;
  const own = rankOf(progress.rank);
  return (
    <>
      <div className="standing">
        {own && <RankBadge name={own.rank.name} lit={own.lit} />}
        <p><strong>{progress.rank ?? "No rank yet"}</strong> Level {level}</p>
      </div>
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

/** With `entryOf`, every achievement leads to its entry in a list. */
export function AchievementNames({ achievements, entryOf }: { achievements: { name: string; times: number }[]; entryOf?: (name: string) => string }) {
  return (
    <ul className="earned">
      {achievements.map(({ name, times }, index) => (
        <li key={index}><AchievementArt name={name} />{entryOf ? <Link href={entryOf(name)} prefetch={false}>{name}</Link> : name}{times > 1 && ` ×${number.format(times)}`}</li>
      ))}
    </ul>
  );
}

/** Names only: for a bot version without the collection. */
export function EarnedList({ progress }: { progress: Progress }) {
  return (
    <section>
      <h2>Your achievements</h2>
      {progress.achievements.length ? (
        <AchievementNames achievements={progress.achievements} />
      ) : <p>None yet. Join an event or a voice channel to get started.</p>}
    </section>
  );
}

function State({ item }: { item: Achievement }) {
  const { current, target, unit } = stepsOf(item);
  const raw = item.progress ?? { current: 0, target: 1 };
  return (
    <>
      <progress value={item.unlocked ? raw.target : Math.min(raw.current, raw.target)} max={raw.target} aria-label={`Progress for ${item.name}`} />
      <p className="state">
        {item.unlocked ? <>Unlocked{item.unlockedAt && <> <LocalTime at={item.unlockedAt} format="stamp" /></>}{item.times > 1 && `, ×${number.format(item.times)}`}</> : `${number.format(current)} of ${number.format(target)}${unit}`}
      </p>
    </>
  );
}

export function Gallery({ collection, standing }: { collection: Collection; standing: string }) {
  const { total, earned, hidden, achievements } = collection;
  const found = achievements.filter((item) => item.secret && item.unlocked).length;
  const categories = [...new Set(achievements.map((item) => item.category))].sort();
  return (
    <div className="gallery">
      <GoToEntry />
      <h2>Achievements</h2>
      <p>You have {number.format(earned)} of {number.format(total)}.</p>
      {categories.map((category) => (
        <section key={category}>
          <h3>{category}</h3>
          <ul>
            {closestFirst(achievements.filter((item) => item.category === category)).map((item, index) => (
              <li key={index} id={anchorOf(item.name)} className={item.unlocked ? "unlocked" : undefined}>
                <AchievementArt name={item.name} category={item.category} />
                {item.secret && <p className="secret">Hidden achievement</p>}
                <h4>{item.name}</h4>
                {item.description && <p>{item.description}</p>}
                <State item={item} />
                {item.percent !== undefined && <p className="rarity">{rarityText(item.percent)}</p>}
                {shareable(item) && <AchievementShare name={item.name} picture={shareable(item)!} lines={[item.description, standing]} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {found + hidden > 0 && (
        <section className="lights">
          <h3>Hidden achievements</h3>
          <p>{hidden ? `You found ${number.format(found)} of ${number.format(found + hidden)}. ${number.format(hidden)} more to discover.` : `You found all ${number.format(found)}.`}</p>
          <div aria-hidden="true">{Array.from({ length: found + hidden }, (_, index) => <i key={index} className={index < found ? "lit" : undefined} />)}</div>
          <p>How to get them stays a secret. The ones you found are marked in the list above.</p>
        </section>
      )}
    </div>
  );
}
