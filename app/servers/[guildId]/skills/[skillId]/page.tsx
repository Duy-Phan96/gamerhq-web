import Link from "next/link";
import { SchemaRenderer } from "../../../../../components/schema-renderer";
import { progressionConfig, progressionSchema, recurringPostsConfig, recurringPostsSchema, skills } from "../../../../../lib/mock-platform";

export default async function SkillPage({
  params,
}: {
  params: Promise<{ guildId: string; skillId: string }>;
}) {
  const { guildId, skillId } = await params;
  const skill = skills.find((item) => item.id === skillId) ?? skills[0];
  const schemaEntry =
    skill.id === "progression"
      ? { schema: progressionSchema, config: progressionConfig }
      : skill.id === "recurring-posts"
        ? { schema: recurringPostsSchema, config: recurringPostsConfig }
        : null;

  return (
    <>
      <div className="row">
        <div>
          <div className="eyebrow">{skill.official ? "Official GamerHQ Skill" : "Community Skill"}</div>
          <h1>{skill.name}</h1>
          <p className="muted">{skill.description}</p>
        </div>
        <Link className="button" href={`/servers/${guildId}/skills`}>Back to My Skills</Link>
      </div>

      <div className="status-grid">
        <div className="status"><strong>Installed</strong><span>{skill.state.installed ? "Yes" : "No"}</span></div>
        <div className="status"><strong>Enabled</strong><span>{skill.state.enabled ? "Yes" : "No"}</span></div>
        <div className="status"><strong>Configured</strong><span>{skill.state.configured ? "Yes" : "No"}</span></div>
        <div className="status"><strong>Healthy</strong><span>{skill.state.healthy ? "Yes" : "No"}</span></div>
        <div className="status"><strong>Version</strong><span>{skill.version}</span></div>
      </div>

      <section className="card section">
        <h2>Requested capabilities</h2>
        <div className="capabilities">
          {skill.capabilities.map((capability) => <span className="badge" key={capability}>{capability}</span>)}
        </div>
      </section>

      <section className="section">
        <div className="eyebrow">Generic configuration</div>
        {schemaEntry ? (
          <SchemaRenderer schema={schemaEntry.schema} config={schemaEntry.config} />
        ) : (
          <div className="card">
            <h2>Schema not connected yet</h2>
            <p className="muted">
              This page intentionally has no custom per-Skill frontend. Once this Skill exposes Management UI Schema V1,
              the same renderer will build its form.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
