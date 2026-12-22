import { notFound } from "next/navigation";
import { getSession } from "../../../lib/auth/session";
import { getProgress, type Progress } from "../../../lib/member-progress";
import { memberLoginEnabled } from "../../../lib/public-site";

export const metadata = { title: "My progress", robots: { index: false } };

const number = new Intl.NumberFormat("en-GB");

function SignIn({ message }: { message?: string }) {
  return (
    <section className="page">
      <h1>My progress</h1>
      {message && <p className="notice" role="status">{message}</p>}
      <p>Sign in with Discord to see your level, rank, XP and achievements. Only you can see this page.</p>
      {/* A plain link: this leaves the site for Discord. */}
      <a className="cta after" href="/api/auth/discord/start">Sign in with Discord</a>
      <p className="zone">We ask Discord only who you are. Your sign-in stays in an encrypted cookie in your browser.</p>
    </section>
  );
}

function Stats({ name, progress }: { name: string; progress: Progress }) {
  const { level, levelXp, levelXpNeeded, nextRank, sources, achievements } = progress;
  return (
    <>
      <h1>{name}</h1>
      <p className="standing"><strong>{progress.rank ?? "No rank yet"}</strong> Level {level}</p>
      {levelXpNeeded ? (
        <>
          <progress value={Math.min(levelXp, levelXpNeeded)} max={levelXpNeeded} aria-label={`Progress to level ${level + 1}`} />
          <p>{number.format(levelXp)} of {number.format(levelXpNeeded)} XP to level {level + 1}.
            {nextRank && ` Next rank: ${nextRank.name} at level ${nextRank.level}.`}</p>
        </>
      ) : <p>You reached the maximum level.</p>}
      <div className="stats">
        <section>
          <h2>Your XP</h2>
          <dl>
            <div><dt>Total</dt><dd>{number.format(progress.totalXp)}</dd></div>
            {sources.map(({ label, xp }) => <div key={label}><dt>{label}</dt><dd>{number.format(xp)}</dd></div>)}
          </dl>
        </section>
        <section>
          <h2>Your achievements</h2>
          {achievements.length ? (
            <ul>{achievements.map(({ name: title, times }, index) => <li key={index}>{title}{times > 1 && ` ×${times}`}</li>)}</ul>
          ) : <p>None yet. Join an event or a voice channel to get started.</p>}
        </section>
      </div>
    </>
  );
}

export default async function MePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED)) notFound();
  const session = await getSession();
  if (!session) {
    return <SignIn message={(await searchParams).error ? "The sign-in did not work. Please try again." : undefined} />;
  }
  const result = await getProgress(session.discord.accessToken);
  if (result.state === "signed-out") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  return (
    <section className="page">
      {result.state === "ok" && <Stats name={session.user.globalName ?? session.user.username} progress={result.progress} />}
      {result.state === "not-a-member" && (
        <>
          <h1>You are not in GamerHQ yet</h1>
          <p>Join our Discord with this account. Your progress starts there.</p>
          <a className="cta after" href="/join">Join us on Discord</a>
        </>
      )}
      {result.state === "unavailable" && (
        <>
          <h1>Your progress is not available right now</h1>
          <p>Your XP is safe. Try again in a few minutes, or open My Progression in our Discord.</p>
        </>
      )}
      <form action="/api/auth/logout" method="post"><button className="signout">Sign out</button></form>
    </section>
  );
}
