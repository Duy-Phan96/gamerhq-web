import Link from "next/link";
import { servers, skills } from "../../../lib/mock-platform";

export default async function ServerPage({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params;
  const server = servers.find((item) => item.id === guildId) ?? servers[0];
  const installed = skills.filter((skill) => skill.state.installed);

  return (
    <>
      <div className="eyebrow">Server dashboard</div>
      <h1>{server.name}</h1>
      <p className="muted">{server.memberCount} members · server scope is explicit for every Skill action.</p>
      <div className="actions">
        <Link className="button primary" href={`/servers/${server.id}/skills`}>My Skills</Link>
        <Link className="button" href={`/servers/${server.id}/skills/marketplace`}>Marketplace</Link>
      </div>
      <section className="section">
        <h2>Installed Skills</h2>
        <div className="grid">
          {installed.map((skill) => (
            <Link className="card" key={skill.id} href={`/servers/${server.id}/skills/${skill.id}`}>
              <div className="row"><strong>{skill.name}</strong><span className="badge success">Enabled</span></div>
              <p className="muted">{skill.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
