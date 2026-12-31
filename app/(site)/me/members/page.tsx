import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CardBrowser, CardVisibility, LookingNow } from "../../../../components/card-browser";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { getSession } from "../../../../lib/auth/session";
import { getMemberCards } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Members", robots: { index: false } };

export default async function MembersPage({ searchParams }: { searchParams: Promise<{ game?: string | string[] }> }) {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const { game } = await searchParams;
  const here = typeof game === "string" ? `/me/members?game=${encodeURIComponent(game)}` : "/me/members";
  const session = await getSession();
  if (!session) return <SignIn returnTo={here} />;
  const result = await getMemberCards(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." returnTo={here} />;
  }
  // Only a game that a card has; anything else would leave the filter without a visible choice.
  const wanted = result.state === "ok" && result.list.cards.some((card) => card.games.includes(String(game))) ? String(game) : "";
  return (
    <section className="page">
      <MemberTabs current="members" />
      {result.state === "ok" ? (
        <>
          <h1>Find your people</h1>
          <p>Pick a game to see who plays it. <Link className="textlink" href="/me/profile" prefetch={false}>Edit your own card</Link></p>
          <LookingNow list={result.list} />
          <CardBrowser key={wanted} list={result.list} game={wanted} />
          <CardVisibility visible={result.list.visible} />
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
