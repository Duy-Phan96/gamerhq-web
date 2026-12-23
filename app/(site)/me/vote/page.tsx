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
          <h1>What should we play next?</h1>
          <p>One vote per week. Our event team uses the winner to plan a game night.</p>
          <VoteBox vote={result.vote} />
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
