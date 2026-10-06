import Link from "next/link";
import { skills } from "../../../../lib/mock-platform";

export default async function SkillsPage({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params;
  const installed = skills.filter((skill) => skill.state.installed);

  return (
    <>
      <div className="row">
        <div><div className="eyebrow">Server Skills</div><h1>My Skills</h1></div>
        <Link className="button primary" href={`/servers/${guildId}/skills/marketplace`}>Open Marketplace</Link>
      </div>
      <div className="grid">
        {installed.map((skill) => (
          <div className="card" key={skill.id}>
            <div className="row"><strong>{skill.name}</strong><span className="badge success">Healthy</span></div>
            <p className="muted">{skill.description}</p>
            <div className="actions">
              <Link className="button primary" href={`/servers/${guildId}/skills/${skill.id}`}>Configure</Link>
              <button className="button">Disable</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
