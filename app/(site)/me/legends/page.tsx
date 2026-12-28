import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { getSession } from "../../../../lib/auth/session";
import { legendsLine } from "../../../../lib/member-legends";
import { getLegends } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Top 100 Legends", robots: { index: false } };

export default async function LegendsPage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const result = await getLegends(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  return (
    <section className="page">
      <MemberTabs current="progress" />
      {result.state === "ok" ? (
        <>
          <h1>Top 100 Legends</h1>
          <p>The members with the most XP who reached the highest rank. {legendsLine(result.legends)}</p>
          {result.legends.entries.length > 0 && (
            <div className="board">
              <table>
                <thead><tr><th scope="col">#</th><th scope="col">Player</th><th scope="col">Level</th></tr></thead>
                <tbody>
                  {result.legends.entries.map(({ place, name, level, isMe }, index) => (
                    <tr key={index}><td>{place}</td><th scope="row">{name ?? "Hidden member"}{isMe && " (you)"}</th><td>{level}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="zone">Only signed-in members see this list. If you hide your card on the <Link className="textlink" href="/me/members" prefetch={false}>Members page</Link>, others see your place without your name.</p>
          <p><Link className="textlink" href="/me/progress" prefetch={false}>Back to your progress</Link></p>
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
