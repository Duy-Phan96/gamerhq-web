import Link from "next/link";
import type { Dailies } from "../lib/member-dailies";
import { closestFirst, stepsOf, type Achievement, type Collection } from "../lib/member-achievements";
import { AchievementArt } from "./achievement-art";

const number = new Intl.NumberFormat("en-GB");
const SHOWN = 3;

/** The four Dailies as windows: a lit one is done. */
export function DailyWindows({ dailies: { tasks, bonus } }: { dailies: Dailies }) {
  const done = tasks.filter((task) => task.done).length;
  return (
    <section className="tile today">
      <h2>Today&apos;s Dailies</h2>
      <ul>
        {tasks.map(({ key, label, value, goal, unit, done: ready, xp }) => (
          <li key={key} className={ready ? "ready" : undefined}>
            <i aria-hidden="true" />
            <span>{label}</span>
            <b>{ready ? "Done" : goal > 1 ? `${number.format(value)} of ${number.format(goal)}${unit && ` ${unit}`}` : `+${xp} XP`}</b>
          </li>
        ))}
      </ul>
      {bonus && <p>{bonus.done ? "All done. You have the bonus for today." : `${tasks.length - done} left for the bonus of ${bonus.xp} XP.`}</p>}
    </section>
  );
}

const latest = (items: Achievement[]) =>
  items.filter((item) => item.unlocked).sort((a, b) => Date.parse(b.unlockedAt ?? "") - Date.parse(a.unlockedAt ?? "") || 0);

/** The last unlocked achievements and the ones that are nearly done. */
export function AchievementShelf({ collection: { total, earned, achievements } }: { collection: Collection }) {
  const unlocked = latest(achievements).slice(0, SHOWN);
  const near = closestFirst(achievements).filter((item) => !item.unlocked && item.progress && item.progress.current > 0).slice(0, SHOWN);
  return (
    <section className="tile shelf">
      <header>
        <h2>Your achievements</h2>
        <p>{number.format(earned)} of {number.format(total)} unlocked</p>
      </header>
      <div>
        {unlocked.length > 0 && (
          <section>
            <h3>Unlocked last</h3>
            <ul>{unlocked.map(({ name, description, category }) => (
              <li key={name}><AchievementArt name={name} category={category} /><div><h4>{name}</h4><p>{description}</p></div></li>
            ))}</ul>
          </section>
        )}
        {near.length > 0 && (
          <section>
            <h3>Almost there</h3>
            <ul>{near.map((item) => {
              const { current, target, unit } = stepsOf(item);
              return (
                <li key={item.name}>
                  <AchievementArt name={item.name} category={item.category} />
                  <div>
                    <h4>{item.name}</h4>
                    <progress value={current} max={target} aria-label={`Progress for ${item.name}`} />
                    <p>{number.format(current)} of {number.format(target)}{unit}</p>
                  </div>
                </li>
              );
            })}</ul>
          </section>
        )}
      </div>
      <Link className="textlink" href="/me/progress" prefetch={false}>See all achievements</Link>
    </section>
  );
}
