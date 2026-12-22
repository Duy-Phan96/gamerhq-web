import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { discordInviteUrl } from "../../../lib/public-site";

export const metadata = { title: "Join the Discord", robots: { index: false } };

export default async function JoinPage() {
  await connection();
  const invite = discordInviteUrl(process.env.GAMERHQ_DISCORD_INVITE_URL);
  if (invite) redirect(invite);
  return (
    <section className="notice">
      <h1>The invite opens soon</h1>
      <p>We are getting the public invite ready. Please check back in a little while.</p>
      <Link className="cta" href="/">Back to the home page</Link>
    </section>
  );
}
