import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CardBrowser, CardVisibility } from "../../../../components/card-browser";
import { MemberRefusal, MemberTabs, SignIn, SignOut } from "../../../../components/member-area";
import { getSession } from "../../../../lib/auth/session";
import { getMemberCards } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Members", robots: { index: false } };

export default async function MembersPage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const result = await getMemberCards(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  return (
    <section className="page">
      <MemberTabs current="members" />
      {result.state === "ok" ? (
        <>
          <h1>Find your people</h1>
          <p>Pick a game to see who plays it. <Link className="textlink" href="/me/profile" prefetch={false}>Edit your own card</Link></p>
          <CardVisibility visible={result.list.visible} />
          <CardBrowser list={result.list} />
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
