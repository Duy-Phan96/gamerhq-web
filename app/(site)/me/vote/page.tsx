import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, MemberTabs, SignIn, SignOut } from "../../../../components/member-area";
import { VoteBox } from "../../../../components/vote-box";
import { getSession } from "../../../../lib/auth/session";
import { getVote } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Game night vote", robots: { index: false } };

export default async function VotePage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const result = await getVote(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  return (
    <section className="page">
      <MemberTabs current="vote" />
      {result.state === "ok" ? (
        <>
          <h1>Game night vote</h1>
          <p>Which game should we play at the next GamerHQ game night? The vote decides what our event team plans. You have one vote per week and can change it.</p>
          <VoteBox vote={result.vote} />
          <p>Want to vote for our server on server lists instead? <Link className="textlink" href="/vote">Vote for GamerHQ</Link></p>
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
