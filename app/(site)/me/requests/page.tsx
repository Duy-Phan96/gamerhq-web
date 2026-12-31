import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { RequestDesk } from "../../../../components/request-desk";
import { getSession } from "../../../../lib/auth/session";
import { getMemberRequests } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "My requests", robots: { index: false } };

export default async function RequestsPage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn returnTo="/me/requests" />;
  const result = await getMemberRequests(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." returnTo="/me/requests" />;
  }
  return (
    <section className="page">
      <MemberTabs current="requests" />
      {result.state === "ok" ? (
        <>
          <h1>Your requests</h1>
          <p>Get help, share an idea or join the team. Your request goes to the GamerHQ team in Discord.</p>
          <RequestDesk requests={result.requests} />
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
