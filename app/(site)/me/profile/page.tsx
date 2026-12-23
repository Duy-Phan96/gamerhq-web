import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberTabs, SignIn } from "../../../../components/member-area";
import { ProfileEditor } from "../../../../components/profile-editor";
import { getSession } from "../../../../lib/auth/session";
import { getProfile } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "My profile", robots: { index: false } };

const REFUSALS: Record<string, [title: string, text: string]> = {
  not_a_member: ["You are not in GamerHQ yet", "Join our Discord with this account. Then set up your profile here."],
  rules_first: ["Accept the server rules first", "Open GamerHQ in Discord and accept the rules. Then reload this page."],
  timed_out: ["You are timed out on the server", "You can change your profile again when the timeout ends."],
  unavailable: ["Your profile is not available right now", "Nothing is lost. Try again in a few minutes, or use Update Profile in our Discord."],
};

export default async function ProfilePage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const result = await getProfile(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  const [title, text] = result.state === "refused" ? REFUSALS[result.code] ?? REFUSALS.unavailable : ["", ""];
  return (
    <section className="page">
      <MemberTabs current="profile" />
      {result.state === "ok" ? (
        <>
          <h1>Your profile</h1>
          <p>Everything you save here also changes in our Discord.</p>
          <ProfileEditor profile={result.profile} />
        </>
      ) : (
        <>
          <h1>{title}</h1>
          <p>{text}</p>
          {result.code === "not_a_member" && <a className="cta after" href="/join">Join us on Discord</a>}
        </>
      )}
      <form action="/api/auth/logout" method="post"><button className="signout">Sign out</button></form>
    </section>
  );
}
