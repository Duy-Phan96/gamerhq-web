import { notFound } from "next/navigation";
import { connection } from "next/server";
import { GamePicker } from "../../../../components/game-picker";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { getSession } from "../../../../lib/auth/session";
import { getProfile } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Games", robots: { index: false } };

export default async function MemberGamesPage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn returnTo="/me/games" />;
  const result = await getProfile(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." returnTo="/me/games" />;
  }
  return (
    <section className="page">
      <MemberTabs current="games" />
      {result.state === "ok" ? (
        <>
          <h1>Games</h1>
          <p>Add the games you play: you see their channels in Discord, and people find you for a match. Open a game to see its players and events.</p>
          <GamePicker profile={result.profile} />
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
