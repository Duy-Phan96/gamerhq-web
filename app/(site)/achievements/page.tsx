import Link from "next/link";
import { connection } from "next/server";
import { getDiscoveries, type Discovery } from "../../../lib/achievement-discoveries";
import { memberEditEnabled } from "../../../lib/public-site";

export const metadata = {
  title: "Hidden achievements",
  description: "The hidden achievements of GamerHQ: how many there are, which ones have been found, by whom and when.",
  alternates: { canonical: "/achievements" },
};

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
/** A day without a time, on one line. */
const show = (date: string) => day.format(new Date(date)).replaceAll(" ", "\u00a0");
const members = (count: number) => (count === 1 ? "1 member" : `${count} members`);

function Found({ item: { name, xp, members: found, finders: [first, ...others] } }: { item: Discovery }) {
  const unlisted = found - 1 - others.length;
  return (
    <li>
      <i aria-hidden="true" />
      <div>
        <h3>{name}</h3>
        <p>First found by <strong>{first.name ?? "Anonymous"}</strong> on {show(first.date)}</p>
        {others.length > 0 && (
          <details>
            <summary>{found === 2 ? "1 more member" : `${found - 1} more members`}</summary>
            <ol>
              {others.map((finder, index) => <li key={index}><span>{finder.name ?? "Anonymous"}</span><span>{show(finder.date)}</span></li>)}
              {unlisted > 0 && <li>And {unlisted} more</li>}
            </ol>
          </details>
        )}
      </div>
      <p className="worth">{xp} XP<span>{members(found)}</span></p>
    </li>
  );
}

export default async function AchievementsPage() {
  await connection();
  const data = await getDiscoveries();
  if (!data) {
    return (
      <section className="page">
        <h1>Hidden achievements</h1>
        <div className="empty">
          <h2>The list is taking a break</h2>
          <p>Your achievements are safe. Try again in a few minutes.</p>
        </div>
        <a className="cta after" href="/join">Join us on Discord</a>
      </section>
    );
  }
  const { total, hidden, discovered, discoveries } = data;
  const left = Math.max(hidden - discovered, 0);
  return (
    <section className="page">
      <div className="hunt">
        <div>
          <h1>Hidden achievements</h1>
          <p>GamerHQ has {total} achievements, and {hidden} of them are hidden. See which ones have been found, who found them first, and when.</p>
          <p>How to get them stays a secret.</p>
        </div>
        <div className="lights">
          <h2>{discovered} of {hidden} found</h2>
          <div aria-hidden="true">{Array.from({ length: hidden }, (_, index) => <i key={index} className={index < discovered ? "lit" : undefined} />)}</div>
          <p>A lit window is a hidden achievement that somebody has found.</p>
        </div>
      </div>

      <h2 className="how">Found so far</h2>
      <ul className="finds">
        {discoveries.map((item) => <Found key={item.name} item={item} />)}
        {left > 0 && (
          <li className="secret">
            <i aria-hidden="true" />
            <div>
              <h3>{left} {discovered ? "more " : ""}to find</h3>
              <p>{discovered ? `Nobody has found ${left === 1 ? "it" : "them"} yet.` : "Nobody has found one yet. Be the first."}</p>
            </div>
          </li>
        )}
      </ul>

      <h2 className="how">Whose names are shown?</h2>
      {memberEditEnabled(process.env)
        ? <p>Only members who chose it. Everyone else is listed as Anonymous. Members can switch their name on or off in <Link className="textlink" href="/me/progress" prefetch={false}>their progress</Link>, or in our Discord under My Achievements.</p>
        : <p>Only members who chose it. Everyone else is listed as Anonymous. Members can switch their name on or off in our Discord under My Achievements.</p>}
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
