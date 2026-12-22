import Link from "next/link";
import { redirect } from "next/navigation";
import { DiscordSessionExpiredError } from "../../../../../lib/auth/discord-guilds";
import { getSession } from "../../../../../lib/auth/session";
import { resolveAuthorizedServer } from "../../../../../lib/server-platform";

export default async function SkillsPage({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params;
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  let context: Awaited<ReturnType<typeof resolveAuthorizedServer>>;
  try {
    context = await resolveAuthorizedServer(session, guildId);
  } catch (error) {
    if (error instanceof DiscordSessionExpiredError) {
      redirect("/login?error=session_expired");
    }
    throw error;
  }

  if (!context.server) {
    redirect("/servers");
  }

  const skills = await context.client.listSkills(guildId);
  const installed = skills.filter((skill) => skill.state.installed);

  return (
    <>
      <div className="row">
        <div>
          <div className="eyebrow">{context.server.name}</div>
          <h1>My Skills</h1>
          <p className="muted">Live Runtime state for this Discord server.</p>
        </div>
        <Link className="button primary" href={`/servers/${guildId}/skills/marketplace`}>
          Open Marketplace
        </Link>
      </div>

      {installed.length === 0 ? (
        <div className="card section">
          <h2>No installed Skills</h2>
          <p className="muted">The GamerHQ Host currently reports no installed Skills for this server.</p>
        </div>
      ) : (
        <div className="grid section">
          {installed.map((skill) => (
            <div className="card" key={skill.id}>
              <div className="row">
                <strong>{skill.name}</strong>
                <span className={`badge ${skill.state.healthy ? "success" : ""}`}>
                  {skill.state.healthy ? "Healthy" : skill.health.state}
                </span>
              </div>
              <p className="muted">{skill.description}</p>
              <div className="row">
                <span className="badge">{skill.state.enabled ? "Enabled" : "Disabled"}</span>
                <span className="badge">{skill.state.configured ? "Configured" : "Needs setup"}</span>
                <span className="badge">v{skill.version}</span>
              </div>
              <div className="actions">
                <Link className="button primary" href={`/servers/${guildId}/skills/${skill.id}`}>
                  {skill.managementSchemaAvailable ? "Configure" : "View details"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
