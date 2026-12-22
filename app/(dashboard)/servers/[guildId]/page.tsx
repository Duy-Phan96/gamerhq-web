import Link from "next/link";
import { redirect } from "next/navigation";
import { DiscordSessionExpiredError } from "../../../../lib/auth/discord-guilds";
import { getSession } from "../../../../lib/auth/session";
import { resolveAuthorizedServer } from "../../../../lib/server-platform";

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
  const recent = await Promise.allSettled(installed.slice(0, 8).map(async skill =>
    (await context.client.listSkillDeployments(guildId, skill.id)).filter(row => row.state === "APPLIED")
      .map(row => ({ ...row, skillName: skill.name, skillId: skill.id }))));
  const activity = recent.flatMap(result => result.status === "fulfilled" ? result.value : [])
    .sort((left, right) => right.updated_at - left.updated_at).slice(0, 5);

  return (
    <>
      <div className="eyebrow">Server dashboard</div>
      <h1>{context.server.name}</h1>
      <p className="muted">
        {context.server.memberCount} members · {installed.length} installed Skills · {enabled} enabled
      </p>
      <div className="actions">
        <span className="badge success">Host connected</span>
        <Link className="button" href="/servers">Switch server</Link>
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
                <p className="muted">Version {skill.version} · {skill.health.state}</p>
                {!skill.state.configured ? <p>Configuration required</p> : null}
                {skill.missingCapabilities.length ? <p>Host capabilities need attention</p> : null}
              </Link>
            ))}
          </div>
        )}
      </section>
      <section className="section">
        <h2>Recent Host package activity</h2>
        {activity.length ? <ul>{activity.map(row => <li key={`${row.skillId}-${row.id}`}>
          {row.skillName} {row.version} · <time dateTime={new Date(row.updated_at * 1000).toISOString()}>
            {new Date(row.updated_at * 1000).toISOString().slice(0, 10)}
          </time>
        </li>)}</ul> : <p className="muted">{recent.some(result => result.status === "rejected")
          ? "Package history is temporarily unavailable." : "No package changes are recorded."}</p>}
        <p className="muted">Package updates are managed by the Host.</p>
      </section>
    </>
  );
}
