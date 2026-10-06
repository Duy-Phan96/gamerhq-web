import Link from "next/link";
import { skills } from "../../../../../lib/mock-platform";

export default async function MarketplacePage({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params;

  return (
    <>
      <div className="eyebrow">Discover</div>
      <h1>Skill Marketplace</h1>
      <p className="muted">Official and community Skills available for this server.</p>
      <div className="grid section">
        {skills.map((skill) => (
          <div className="card" key={skill.id}>
            <div className="row">
              <strong>{skill.name}</strong>
              <span className={`badge ${skill.official ? "success" : ""}`}>{skill.official ? "Official" : "Community"}</span>
            </div>
            <p className="muted">{skill.description}</p>
            <p className="muted">by {skill.publisher} · v{skill.version}</p>
            <div className="actions">
              {skill.state.installed ? (
                <Link className="button" href={`/servers/${guildId}/skills/${skill.id}`}>View installed</Link>
              ) : (
                <button className="button primary">Review & Add</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
