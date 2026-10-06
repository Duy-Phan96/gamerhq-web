import Link from "next/link";
import { redirect } from "next/navigation";
import { DiscordSessionExpiredError } from "../../../../../../lib/auth/discord-guilds";
import { getSession } from "../../../../../../lib/auth/session";
import { getMarketplaceEntry } from "../../../../../../lib/marketplace/catalog";
import { resolveAuthorizedServer } from "../../../../../../lib/server-platform";
import { AddSkillButton } from "./add-skill-button";
import { installMarketplaceSkill } from "./actions";

const capabilityDescriptions: Record<string, string> = {
  "storage.skill": "Store configuration and state inside this Skill's isolated storage namespace.",
  "audit.write": "Write platform audit entries for important configuration or lifecycle actions.",
  "events.emit": "Emit versioned platform events for other compatible Skills or host services.",
  "scheduler.jobs": "Create and manage jobs in the shared platform scheduler.",
  "discord.members.read": "Read member information required by the Skill.",
  "discord.channels.read": "Read Discord channel metadata required for configuration and delivery.",
  "discord.messages.send": "Send messages through the host's scoped Discord capability.",
  "discord.roles.manage": "Manage safe Discord roles within the host's role-safety rules.",
};

export default async function MarketplaceSkillPage({
  params,
}: {
  params: Promise<{ guildId: string; skillId: string }>;
}) {
  const { guildId, skillId } = await params;
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const entry = getMarketplaceEntry(skillId);
  if (!entry) {
    redirect("/servers/" + guildId + "/skills/marketplace");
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

  const runtimeSkills = await context.client.listSkills(guildId);
  const runtime = runtimeSkills.find((skill) => skill.id === entry.id) ?? null;
  const installed = Boolean(runtime?.state.installed);
  const reviewedCapabilities = runtime?.capabilities ?? entry.capabilities;
  const installAction = installMarketplaceSkill.bind(null, guildId, skillId);

  return (
    <>
      <div className="row">
        <div>
          <div className="eyebrow">
            {entry.publisherKind === "official" ? "Official Skill" : "Community Skill"}
          </div>
          <h1>{entry.name}</h1>
          <p className="muted">{entry.description}</p>
        </div>
        <Link className="button" href={"/servers/" + guildId + "/skills/marketplace"}>
          Back to Marketplace
        </Link>
      </div>

      <div className="status-grid">
        <div className="status">
          <strong>Catalog</strong>
          <span>{entry.releaseStatus === "available" ? "Available" : "Preview"}</span>
        </div>
        <div className="status">
          <strong>Installed</strong>
          <span>{installed ? "Yes" : "No"}</span>
        </div>
        <div className="status">
          <strong>Enabled</strong>
          <span>{runtime?.state.enabled ? "Yes" : "No"}</span>
        </div>
        <div className="status">
          <strong>Publisher</strong>
          <span>{entry.publisher}</span>
        </div>
        <div className="status">
          <strong>Version</strong>
          <span>{entry.version}</span>
        </div>
      </div>

      <section className="card section">
        <div className="eyebrow">Provenance & review</div>
        <h2>Where this Skill comes from</h2>
        <div className="section">
          <div className="row">
            <strong>Source</strong>
            <span className="muted">
              {entry.provenance.sourceKind === "built-in"
                ? "Built into the current host"
                : entry.provenance.sourceKind === "external-package"
                  ? "External Skill package"
                  : "Catalog concept"}
            </span>
          </div>
          <div className="row">
            <strong>Review</strong>
            <span className="muted">
              {entry.provenance.reviewStatus === "platform-reviewed"
                ? "Reviewed by the platform team"
                : "Preview only — not approved for installation"}
            </span>
          </div>
          <div className="row">
            <strong>Install policy</strong>
            <span className="muted">
              {entry.provenance.installPolicy === "host-pinned"
                ? "Immutable reviewed package pinned by the host"
                : entry.provenance.installPolicy === "host-builtin"
                  ? "Ships with the host deployment"
                  : "Cannot be installed"}
            </span>
          </div>
          {entry.provenance.sourceRepository ? (
            <div className="row">
              <strong>Repository</strong>
              <span className="muted">{entry.provenance.sourceRepository}</span>
            </div>
          ) : null}
          {entry.provenance.distribution ? (
            <div className="row">
              <strong>Distribution</strong>
              <span className="muted">{entry.provenance.distribution}</span>
            </div>
          ) : null}
          {entry.provenance.reviewedCommit ? (
            <div className="row">
              <strong>Reviewed commit</strong>
              <span className="muted">{entry.provenance.reviewedCommit.slice(0, 12)}</span>
            </div>
          ) : null}
          {runtime && runtime.version !== entry.version ? (
            <div className="row">
              <strong>Version mismatch</strong>
              <span className="muted">
                Catalog v{entry.version} · current host v{runtime.version}
              </span>
            </div>
          ) : null}
        </div>
      </section>

      <section className="card section">
        <div className="eyebrow">Capability review</div>
        <h2>What this Skill requests</h2>
        <p className="muted">
          Review these capabilities before adding the Skill to a server. Capabilities are explicit
          platform contracts; they are not arbitrary Discord permissions granted directly to Skill code.
        </p>

        <div className="section">
          {reviewedCapabilities.map((capability) => (
            <div className="row" key={capability}>
              <strong>{capability}</strong>
              <span className="muted">
                {capabilityDescriptions[capability] ?? "Platform capability requested by this Skill."}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card section">
        <div className="eyebrow">Server target</div>
        <h2>{context.server.name}</h2>

        {installed && runtime ? (
          <>
            <p className="muted">
              This Skill has already been added to this Discord server. Runtime and lifecycle state remain authoritative in GamerHQ.
            </p>
            <div className="actions">
              <Link className="button primary" href={"/servers/" + guildId + "/skills/" + entry.id}>
                Open installed Skill
              </Link>
            </div>
          </>
        ) : entry.releaseStatus === "preview" ? (
          <p className="muted">
            This catalog entry is a preview and cannot be added yet.
          </p>
        ) : (
          runtime ? (
            <>
              <p className="muted">
                This Skill package is available in the current host deployment but has not been
                added to this Discord server yet.
              </p>
              <AddSkillButton action={installAction} skillName={entry.name} />
            </>
          ) : (
            <>
              <p className="muted">
                This Skill is in the Marketplace catalog, but its package is not installed in the
                current host deployment yet. Add-to-Server cannot download arbitrary code at runtime.
              </p>
              <button className="button primary" disabled>
                Host package unavailable
              </button>
            </>
          )
        )}
      </section>
    </>
  );
}
