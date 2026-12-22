import Link from "next/link";
import { redirect } from "next/navigation";
import { DiscordSessionExpiredError, listDiscordGuilds } from "../../../lib/auth/discord-guilds";
import { getSession } from "../../../lib/auth/session";

export default async function EventServers() {
  const session = await getSession();
  if (!session) redirect("/login");
  let guilds;
  try {
    guilds = await listDiscordGuilds(session);
  } catch (error) {
    if (error instanceof DiscordSessionExpiredError) redirect("/login?error=session_expired");
    throw error;
  }
  return <section className="section">
    <h1>My Events</h1>
    <p>Choose a Discord server to review event invitations and plan your attendance.</p>
    <div className="grid">{guilds.map(guild => <Link className="card" key={guild.id} href={`/events/${guild.id}`}>{guild.name}</Link>)}</div>
  </section>;
}
