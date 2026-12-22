import { connection } from "next/server";
import { getLeaderboard } from "../../../lib/public-data";

export const metadata = {
  title: "Leaderboard",
  description: "The GamerHQ members with the most XP. Only members who chose to appear are listed.",
};

const number = new Intl.NumberFormat("en-GB");

export default async function LeaderboardPage() {
  await connection();
  const entries = await getLeaderboard();
  return (
    <section className="page">
      <h1>Leaderboard</h1>
      <p>Earn XP by playing, talking and joining events. Only members who chose to appear are listed.</p>
      {entries?.length ? (
        <div className="board">
          <table>
            <thead><tr><th scope="col">#</th><th scope="col">Player</th><th scope="col">Rank</th><th scope="col">Level</th><th scope="col">XP</th></tr></thead>
            <tbody>
              {entries.map(({ name, rank, level, totalXp }, index) => (
                <tr key={index}>
                  <td>{index + 1}</td><th scope="row">{name}</th><td>{rank ?? "None yet"}</td><td>{level}</td><td>{number.format(totalXp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          <h2>{entries ? "Be the first on the board" : "The leaderboard is taking a break"}</h2>
          <p>{entries ? "Nobody has chosen to appear yet." : "Your XP is safe. Try again in a few minutes."}</p>
        </div>
      )}
      <h2 className="how">Want to be listed?</h2>
      <p>In our Discord, open My Progression and choose Show Me on the Website. You can hide yourself there at any time.</p>
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
