import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { ProfileEditor } from "../../../../components/profile-editor";
import { getSession } from "../../../../lib/auth/session";
import { getProfile, getStreamerCard } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "My profile", robots: { index: false } };

export default async function ProfilePage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const token = session.discord.accessToken;
  const [result, streamer] = await Promise.all([getProfile(token), getStreamerCard(token)]);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  return (
    <section className="page">
      <MemberTabs current="profile" />
      {result.state === "ok" ? (
        <>
          <h1>Your profile</h1>
          <p>Everything you save here also changes in our Discord.</p>
          {streamer.state === "ok" && <p>You are one of our streamers. <Link className="textlink" href="/me/streamer" prefetch={false}>Edit your streamer card</Link></p>}
          <ProfileEditor profile={result.profile} />
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
