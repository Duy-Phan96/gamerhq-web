import Link from "next/link";
import { connection } from "next/server";
import { getDiscoveries } from "../../../lib/achievement-discoveries";
import { shareText } from "../../../lib/member-achievements";
import { memberEditEnabled } from "../../../lib/public-site";

export const metadata = {
  title: "Hidden achievements",
  description: "The hidden achievements of GamerHQ: how many there are, which ones have been found, and how rare they are.",
  alternates: { canonical: "/achievements" },
};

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
          <p>GamerHQ has {total} achievements, and {hidden} of them are hidden. See which ones have been found, and how rare they are.</p>
          <p>How to get them stays a secret.</p>
        </div>
        <div className="lights">
          <h2>{discovered} of {hidden} found</h2>
          <div aria-hidden="true">{Array.from({ length: hidden }, (_, index) => <i key={index} className={index < discovered ? "lit" : undefined} />)}</div>
          <p>A lit window is a hidden achievement that somebody has found.</p>
        </div>
      </div>

      <h2 className="how">Found so far, the rarest first</h2>
      <ul className="finds">
        {discoveries.map(({ name, xp, percent }) => (
          <li key={name}>
            <i aria-hidden="true" />
            <div>
              <h3>{name}</h3>
              <p>{xp} XP</p>
            </div>
            <div className="share">
              <progress value={percent} max={100} aria-label={`Members who have ${name}`} />
              <p><strong>{shareText(percent)}</strong> of members</p>
            </div>
          </li>
        ))}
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
      {memberEditEnabled(process.env) && <p className="zone">You are a member? See yours in <Link className="textlink" href="/me/progress" prefetch={false}>your progress</Link>.</p>}
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
