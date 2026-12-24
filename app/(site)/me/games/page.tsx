import { notFound } from "next/navigation";
import { connection } from "next/server";
import { GameLibrary } from "../../../../components/game-library";
import { MemberRefusal, MemberTabs, SignIn, SignOut } from "../../../../components/member-area";
import { getSession } from "../../../../lib/auth/session";
import { getProfile } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Games", robots: { index: false } };

export default async function MemberGamesPage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const result = await getProfile(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  return (
    <section className="page">
      <MemberTabs current="games" />
      {result.state === "ok" ? (
        <>
          <h1>Games</h1>
          <p>Open a game to see who plays it and when the next event is. Your own games come first.</p>
          <GameLibrary games={[...result.profile.games].sort((a, b) => Number(b.selected) - Number(a.selected))} />
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
