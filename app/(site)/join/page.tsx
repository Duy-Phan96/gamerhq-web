import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { discordInviteUrl, isLinkPreview } from "../../../lib/public-site";

export const metadata = { title: { absolute: "Join GamerHQ on Discord" }, robots: { index: false } };

export default async function JoinPage() {
  const visitor = (await headers()).get("user-agent");
  const invite = discordInviteUrl(process.env.GAMERHQ_DISCORD_INVITE_URL);
  if (invite && !isLinkPreview(visitor)) redirect(invite);
  if (invite) {
    // A shared gamerhq.app/join shows our own picture and text instead of Discord's.
    return (
      <section className="notice">
        <h1>Join GamerHQ on Discord</h1>
        <a className="cta" href={invite}>Join us on Discord</a>
      </section>
    );
  }
  return (
    <section className="notice">
      <h1>The invite opens soon</h1>
      <p>We are getting the public invite ready. Please check back in a little while.</p>
      <Link className="cta" href="/">Back to the home page</Link>
    </section>
  );
}
