import Link from "next/link";
import { currentUser, servers, skills } from "../../lib/mock-platform";

export default function DashboardPage() {
  const installed = skills.filter((skill) => skill.state.installed).length;
  const enabled = skills.filter((skill) => skill.state.enabled).length;

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">User dashboard</div>
          <h1>Welcome back, {currentUser.displayName}</h1>
          <p className="muted">Manage your servers and installed Skills.</p>
        </div>
        <span className="badge">@{currentUser.discordTag}</span>
      </div>

      <div className="grid">
        <div className="card"><div className="eyebrow">Servers</div><h2>{servers.length}</h2><p className="muted">Manageable Discord servers</p></div>
        <div className="card"><div className="eyebrow">Installed Skills</div><h2>{installed}</h2><p className="muted">Across this prototype server</p></div>
        <div className="card"><div className="eyebrow">Enabled Skills</div><h2>{enabled}</h2><p className="muted">Currently active</p></div>
      </div>

      <section className="section">
        <div className="row"><h2>My Servers</h2><Link className="button" href="/servers">View all</Link></div>
        <div className="grid">
          {servers.map((server) => (
            <Link className="card" key={server.id} href={`/servers/${server.id}`}>
              <div className="row"><strong>{server.name}</strong><span className="badge success">Manage</span></div>
              <p className="muted">{server.memberCount} members</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
