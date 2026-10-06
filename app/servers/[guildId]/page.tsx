import Link from "next/link";
import { redirect } from "next/navigation";
import { DiscordSessionExpiredError } from "../../../lib/auth/discord-guilds";
import { getSession } from "../../../lib/auth/session";
import { resolveAuthorizedServer } from "../../../lib/server-platform";

export default async function ServerPage({ params }: { params: Promise<{ guildId: string }> }) {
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
  const enabled = installed.filter((skill) => skill.state.enabled).length;

  return (
    <>
      <div className="eyebrow">Server dashboard</div>
      <h1>{context.server.name}</h1>
      <p className="muted">
        {context.server.memberCount} members · {installed.length} installed Skills · {enabled} enabled
      </p>
      <div className="actions">
        <Link className="button primary" href={`/servers/${guildId}/skills`}>My Skills</Link>
        <Link className="button" href={`/servers/${guildId}/skills/marketplace`}>Marketplace</Link>
      </div>

      <section className="section">
        <h2>Installed Skills</h2>
        {installed.length === 0 ? (
          <div className="card">
            <p className="muted">No Skills are currently installed for this server.</p>
          </div>
        ) : (
          <div className="grid">
            {installed.map((skill) => (
              <Link className="card" key={skill.id} href={`/servers/${guildId}/skills/${skill.id}`}>
                <div className="row">
                  <strong>{skill.name}</strong>
                  <span className={`badge ${skill.state.healthy ? "success" : ""}`}>
                    {skill.state.enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <p className="muted">{skill.description}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
