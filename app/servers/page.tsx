import Link from "next/link";
import { servers } from "../../lib/mock-platform";

export default function ServersPage() {
  return (
    <>
      <div className="eyebrow">Discord account</div>
      <h1>My Servers</h1>
      <p className="muted">Only servers the authenticated user may manage belong here.</p>
      <div className="grid section">
        {servers.map((server) => (
          <Link className="card" key={server.id} href={`/servers/${server.id}`}>
            <div className="row"><strong>{server.name}</strong><span className="badge success">Manageable</span></div>
            <p className="muted">{server.memberCount} members</p>
          </Link>
        ))}
      </div>
    </>
  );
}
