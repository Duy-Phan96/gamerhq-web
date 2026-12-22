import Link from "next/link";
import { redirect } from "next/navigation";
import { DiscordSessionExpiredError } from "../../../../../../lib/auth/discord-guilds";
import { getSession } from "../../../../../../lib/auth/session";
import { marketplaceCatalog } from "../../../../../../lib/marketplace/catalog";
import { hostPackagePreflight } from "../../../../../../lib/marketplace/install-policy";
import { resolveAuthorizedServer } from "../../../../../../lib/server-platform";

export default async function MarketplacePage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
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

  const runtimeSkills = await context.client.listSkills(guildId);
  const runtimeById = new Map(runtimeSkills.map((skill) => [skill.id, skill]));

  return (
    <>
      <div className="row">
        <div>
          <div className="eyebrow">{context.server.name}</div>
          <h1>Skill Marketplace</h1>
          <p className="muted">
            Discover catalog Skills separately from the Runtime state installed on this server.
          </p>
        </div>
        <Link className="button" href={"/servers/" + guildId + "/skills"}>
          Back to My Skills
        </Link>
      </div>

      <div className="grid section">
        {marketplaceCatalog.map((entry) => {
          const runtime = runtimeById.get(entry.id);
          const installed = Boolean(runtime?.state.installed);
          const installable = entry.releaseStatus === "available" && !hostPackagePreflight(entry, runtime ?? null);

          return (
            <div className="card" key={entry.id}>
              <div className="row">
                <strong>{entry.name}</strong>
                <span className={"badge " + (entry.publisherKind === "official" ? "success" : "")}>
                  {entry.publisherKind === "official" ? "Official" : "Community"}
                </span>
              </div>

              <p className="muted">{entry.description}</p>
              <p className="muted">
                by {entry.publisher} · catalog v{entry.version}
              </p>

              <div className="capabilities">
                <span className="badge">
                  {entry.releaseStatus === "available" ? "Available" : "Preview"}
                </span>
                <span className={"badge " + (entry.provenance.reviewStatus === "platform-reviewed" ? "success" : "")}>
                  {entry.provenance.reviewStatus === "platform-reviewed" ? "Platform reviewed" : "Preview only"}
                </span>
                <span className="badge">
                  {entry.provenance.installPolicy === "host-pinned"
                    ? "Host pinned"
                    : entry.provenance.installPolicy === "host-builtin"
                      ? "Built in"
                      : "Not installable"}
                </span>
                {installed ? <span className="badge success">Added to server</span> : null}
                {runtime?.state.enabled ? <span className="badge">Enabled</span> : null}
              </div>

              {runtime?.state.available && runtime.version !== "unknown" && runtime.version !== entry.version ? (
                <p className="muted">
                  Catalog version {entry.version} · host runtime version {runtime.version}
                </p>
              ) : null}

              <div className="actions section">
                {installed ? (
                  <>
                    <Link className="button" href={"/servers/" + guildId + "/skills/" + entry.id}>
                      View installed
                    </Link>
                    <Link className="button" href={"/servers/" + guildId + "/skills/marketplace/" + entry.id}>
                      Catalog details
                    </Link>
                  </>
                ) : (
                  <Link
                    className={"button " + (installable ? "primary" : "")}
                    href={"/servers/" + guildId + "/skills/marketplace/" + entry.id}
                  >
                    {installable ? "Review & Add" : entry.releaseStatus === "preview" ? "View preview" : "View availability"}
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
