import Link from "next/link";
import type { Dailies, XpHistory } from "../lib/member-dailies";
import { LocalTime } from "./local-time";

const number = new Intl.NumberFormat("en-GB");

export function DailyTasks({ dailies: { tasks, bonus, resetAt } }: { dailies: Dailies }) {
  return (
    <section className="dailies">
      <h2>Today&apos;s Dailies</h2>
      <ul>
        {tasks.map(({ key, label, value, goal, unit, done, xp }) => (
          <li key={key}>
            <div>
              <h3>{label}</h3>
              {!done && goal > 1 && (
                <>
                  <progress value={Math.min(value, goal)} max={goal} aria-label={`Progress for ${label}`} />
                  <p>{number.format(value)} of {number.format(goal)}{unit && ` ${unit}`}</p>
                </>
              )}
            </div>
            <span className={done ? "done" : undefined}>{done ? "Done" : `+${xp} XP`}</span>
          </li>
        ))}
        {bonus && <li><div><h3>Bonus for finishing all</h3></div><span className={bonus.done ? "done" : undefined}>{bonus.done ? "Done" : `+${bonus.xp} XP`}</span></li>}
      </ul>
      <p className="zone">New ones at <LocalTime at={resetAt} format="clock" />.</p>
    </section>
  );
}

export function RecentXp({ history: { page, more, entries } }: { history: XpHistory }) {
  return (
    <section className="history" id="recent-xp">
      <h2>Recent XP</h2>
      {entries.length ? (
        <ul>
          {entries.map(({ at, source, xp }, index) => (
            <li key={index}><div><h3>{source}</h3><p><LocalTime at={at} format="moment" /></p></div><span>+{number.format(xp)} XP</span></li>
          ))}
        </ul>
      ) : <p>{page ? "There are no older entries." : "Nothing yet. Join a voice channel or an event to get started."}</p>}
      {(page > 0 || more) && (
        <p className="pager">
          {page > 0 && <Link className="textlink" href={`/me/progress?page=${page - 1}#recent-xp`} prefetch={false}>Newer</Link>}
          {more && <Link className="textlink" href={`/me/progress?page=${page + 1}#recent-xp`} prefetch={false}>Older</Link>}
        </p>
      )}
    </section>
  );
}
