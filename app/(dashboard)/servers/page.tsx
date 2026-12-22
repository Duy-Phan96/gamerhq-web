import Link from "next/link";
import { redirect } from "next/navigation";
import { DiscordSessionExpiredError } from "../../../lib/auth/discord-guilds";
import { getSession } from "../../../lib/auth/session";
import type { ServerSummary } from "../../../lib/platform-types";
import { createAuthorizedPlatformClient } from "../../../lib/server-platform";

export default async function ServersPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  let servers: ServerSummary[];
  try {
    const { client } = await createAuthorizedPlatformClient(session);
    servers = await client.listServers();
  } catch (error) {
    if (error instanceof DiscordSessionExpiredError) {
      redirect("/login?error=session_expired");
    }
    throw error;
  }

  return (
    <>
      <div className="eyebrow">Discord account</div>
      <h1>My Servers</h1>
      <p className="muted">
        Only Discord servers you can manage and that are connected to GamerHQ appear here.
      </p>

      {servers.length === 0 ? (
        <div className="card section">
          <h2>No connected manageable servers</h2>
          <p className="muted">
            GamerHQ only shows the intersection of servers you may manage in Discord
            and servers currently connected to the GamerHQ host.
          </p>
        </div>
      ) : (
        <div className="grid section">
          {servers.map((server) => (
            <Link className="card" key={server.id} href={`/servers/${server.id}`}>
              <div className="row">
                <strong>{server.name}</strong>
                <span className="badge success">Manageable</span>
              </div>
              <p className="muted">{server.memberCount} members</p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
