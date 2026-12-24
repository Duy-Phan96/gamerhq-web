import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, MemberTabs, SignIn, SignOut } from "../../../../components/member-area";
import { ProfileEditor } from "../../../../components/profile-editor";
import { getSession } from "../../../../lib/auth/session";
import { getProfile } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "My profile", robots: { index: false } };

export default async function ProfilePage() {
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
      <MemberTabs current="profile" />
      {result.state === "ok" ? (
        <>
          <h1>Your profile</h1>
          <p>Everything you save here also changes in our Discord.</p>
          <ProfileEditor profile={result.profile} />
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
