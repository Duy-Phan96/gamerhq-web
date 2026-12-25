import Link from "next/link";
import { connection } from "next/server";
import { CardVisibility } from "../../../components/card-browser";
import { getSession } from "../../../lib/auth/session";
import { getMemberBoard } from "../../../lib/member-profile";
import { getLeaderboard } from "../../../lib/public-data";
import { memberEditEnabled } from "../../../lib/public-site";

export const metadata = {
  title: "Leaderboard",
  description: "The GamerHQ members with the most XP, with rank and level. Earn XP by playing, talking and joining events.",
  alternates: { canonical: "/leaderboard" },
};

export default async function LeaderboardPage() {
  await connection();
  const memberArea = memberEditEnabled(process.env);
  const session = memberArea ? await getSession() : null;
  const answer = session && await getMemberBoard(session.discord.accessToken);
  const own = answer?.state === "ok" ? answer.board : null;
  const signIn = memberArea && (!session || (answer?.state === "refused" && answer.code === "sign_in_required"));
  // Without a sign-in, or when the bot refuses it, there is only the public list.
  const entries = own?.entries ?? await getLeaderboard();
  return (
    <section className="page">
      <h1>Leaderboard</h1>
      <p>
        Earn XP by playing, talking and joining events.
        {own ? own.place && ` You are number ${own.place}.` : " This page lists members who show their name to everyone. Members see the full top 100 after signing in with Discord."}
      </p>
      {signIn && <a className="cta after" href="/api/auth/discord/start">Sign in to see the top 100</a>}
      {entries?.length ? (
        <div className="board">
          <table>
            <thead><tr><th scope="col">#</th><th scope="col">Player</th><th scope="col">Rank</th><th scope="col">Level</th></tr></thead>
            <tbody>
              {entries.map(({ place, name, rank, level, isMe }, index) => (
                <tr key={index}>
                  <td>{place}</td><th scope="row">{name}{isMe && " (you)"}</th><td>{rank ?? "None yet"}</td><td>{level}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          <h2>{entries ? "Be the first on the board" : "The leaderboard is taking a break"}</h2>
          <p>{entries ? "Nobody is listed yet." : "Your XP is safe. Try again in a few minutes."}</p>
        </div>
      )}
      {own ? (
        <>
          <CardVisibility visible={own.visible} on="leaderboard" />
          <p className="zone">Visitors without sign-in see you only if you switch that on in <Link className="textlink" href="/me/profile" prefetch={false}>your profile</Link>.</p>
        </>
      ) : <p className="zone"><a className="textlink" href="/join">Join us on Discord</a></p>}
    </section>
  );
}
