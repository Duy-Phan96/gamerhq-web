import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "../../lib/auth/session";
import { servers, skills } from "../../lib/mock-platform";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const installed = skills.filter((skill) => skill.state.installed).length;
  const enabled = skills.filter((skill) => skill.state.enabled).length;
  const displayName = session.user.globalName || session.user.username;

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">User dashboard</div>
          <h1>Welcome back, {displayName}</h1>
          <p className="muted">
            Discord authentication is live. Server and Skill cards remain typed prototype data
            until the next Host API integration slice.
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
        <div className="card"><div className="eyebrow">Servers</div><h2>{servers.length}</h2><p className="muted">Prototype server data</p></div>
        <div className="card"><div className="eyebrow">Installed Skills</div><h2>{installed}</h2><p className="muted">Across this prototype server</p></div>
        <div className="card"><div className="eyebrow">Enabled Skills</div><h2>{enabled}</h2><p className="muted">Currently active</p></div>
      </div>

      <section className="section">
        <div className="row"><h2>My Servers</h2><Link className="button" href="/servers">View all</Link></div>
        <div className="grid">
          {servers.map((server) => (
            <Link className="card" key={server.id} href={`/servers/${server.id}`}>
              <div className="row"><strong>{server.name}</strong><span className="badge success">Prototype</span></div>
              <p className="muted">{server.memberCount} members</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
