import Link from "next/link";
import { redirect } from "next/navigation";
import { DiscordSessionExpiredError } from "../../../lib/auth/discord-guilds";
import { getSession } from "../../../lib/auth/session";
import { createAuthorizedPlatformClient } from "../../../lib/server-platform";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  let context: Awaited<ReturnType<typeof createAuthorizedPlatformClient>>;
  try {
    context = await createAuthorizedPlatformClient(session);
  } catch (error) {
    if (error instanceof DiscordSessionExpiredError) {
      redirect("/login?error=session_expired");
    }
    throw error;
  }

  const servers = await context.client.listServers();
  const skillLists = await Promise.all(
    servers.map((server) => context.client.listSkills(server.id)),
  );
  const installed = skillLists.flat().filter((skill) => skill.state.installed).length;
  const enabled = skillLists
    .flat()
    .filter((skill) => skill.state.installed && skill.state.enabled).length;
  const displayName = session.user.globalName || session.user.username;

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">User dashboard</div>
          <h1>Welcome back, {displayName}</h1>
          <p className="muted">
            Server access and Skill summaries are live and authorization is resolved
            server-side through Discord and the GamerHQ Host.
          </p>
        </div>
        <div className="actions">
          <span className="badge">@{session.user.username}</span>
          <form action="/api/auth/logout" method="post">
            <button className="button" type="submit">Sign out</button>
          </form>
        </div>
      </div>

      <div className="grid">
        <div className="card"><div className="eyebrow">Servers</div><h2>{servers.length}</h2><p className="muted">Connected and manageable</p></div>
        <div className="card"><div className="eyebrow">Installed Skills</div><h2>{installed}</h2><p className="muted">Across connected servers</p></div>
        <div className="card"><div className="eyebrow">Enabled Skills</div><h2>{enabled}</h2><p className="muted">Across connected servers</p></div>
      </div>

      <section className="section">
        <div className="row"><h2>My Servers</h2><Link className="button" href="/events">My Events</Link><Link className="button" href="/servers">View all</Link></div>
        {servers.length === 0 ? (
          <div className="card">
            <p className="muted">No GamerHQ-connected Discord server is currently manageable by this account.</p>
          </div>
        ) : (
          <div className="grid">
            {servers.map((server) => (
              <Link className="card" key={server.id} href={`/servers/${server.id}`}>
                <div className="row"><strong>{server.name}</strong><span className="badge success">Manage</span></div>
                <p className="muted">{server.memberCount} members</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
