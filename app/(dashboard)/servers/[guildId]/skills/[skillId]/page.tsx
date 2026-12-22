import Link from "next/link";
import { redirect } from "next/navigation";
import { SchemaRenderer } from "../../../../../../components/schema-renderer";
import { SkillEnableControl } from "../../../../../../components/skill-enable-control";
import {
  runCollectionOperation,
  saveManagementDocument,
  setSkillEnabledAction,
} from "./actions";
import { DiscordSessionExpiredError } from "../../../../../../lib/auth/discord-guilds";
import { getSession } from "../../../../../../lib/auth/session";
import {
  GamerHQApiError,
  managementResponseToConfiguration,
  type SkillDetail,
} from "../../../../../../lib/gamerhq-api";
import type {
  ManagementFieldType,
  ManagementScheduleHints,
  ManagementSchema,
} from "../../../../../../lib/platform-types";
import { resolveAuthorizedServer } from "../../../../../../lib/server-platform";

function valueAtPath(value: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, part) => {
    if (!current || typeof current !== "object" || Array.isArray(current)) {
      return undefined;
    }
    return (current as Record<string, unknown>)[part];
  }, value);
}

function schemaUsesFieldType(schema: ManagementSchema, type: ManagementFieldType) {
  return schema.sections.some((section) =>
    section.fields.some(
      (field) =>
        field.type === type ||
        field.collection?.itemFields.some((itemField) => itemField.type === type),
    ),
  );
}

export default async function SkillPage({
  params,
}: {
  params: Promise<{ guildId: string; skillId: string }>;
}) {
  const { guildId, skillId } = await params;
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

  let skill: SkillDetail;
  try {
    skill = await context.client.getSkill(guildId, skillId);
  } catch (error) {
    if (error instanceof GamerHQApiError && error.status === 404) {
      redirect(`/servers/${guildId}/skills`);
    }
    throw error;
  }

  const schema = skill.managementSchemaAvailable
    ? await context.client.getManagementSchema(guildId, skillId)
    : null;
  let deployments: Awaited<ReturnType<typeof context.client.listSkillDeployments>> | null = null;
  try {
    deployments = await context.client.listSkillDeployments(guildId, skillId);
  } catch (error) {
    // A rolling Host upgrade may not expose this read-only endpoint yet.
    if (!(error instanceof GamerHQApiError) || error.status !== 404) throw error;
  }

  const config = schema && skill.state.installed
    ? managementResponseToConfiguration(
        await context.client.callManagement(
          guildId,
          skillId,
          schema.readContract,
          {},
        ),
        schema,
      )
    : null;

  const discordChannels =
    schema && config && schemaUsesFieldType(schema, "discord_channel")
      ? await context.client.listDiscordChannels(guildId)
      : [];
  const discordRoles =
    schema && config && schemaUsesFieldType(schema, "discord_role")
      ? await context.client.listDiscordRoles(guildId)
      : [];

  const collectionScheduleHints: Record<string, ManagementScheduleHints> = {};
  if (schema && config) {
    const hintBindings = schema.sections.flatMap((section) =>
      section.fields.flatMap((field) => {
        const collection = field.collection;
        const describeContract = collection?.operations.describeContract;
        const scheduleHintsPath = collection?.scheduleHintsPath;
        return field.type === "collection" &&
          collection &&
          describeContract &&
          scheduleHintsPath
          ? [{
              collectionPath: field.configPath,
              describeContract,
              scheduleHintsPath,
            }]
          : [];
      }),
    );

    await Promise.all(
      hintBindings.map(async (binding) => {
        const response = await context.client.callManagement(
          guildId,
          skillId,
          binding.describeContract,
          {},
        );
        const candidate = valueAtPath(response, binding.scheduleHintsPath);
        if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
          collectionScheduleHints[binding.collectionPath] =
            candidate as ManagementScheduleHints;
        }
      }),
    );
  }

  const saveDocumentAction =
    schema?.document?.writePath && config
      ? saveManagementDocument.bind(null, guildId, skillId, config.revision)
      : undefined;
  const lifecycleAction = setSkillEnabledAction.bind(null, guildId, skillId);
  const collectionAction = runCollectionOperation.bind(null, guildId, skillId);

  return (
    <>
      <div className="row">
        <div>
          <div className="eyebrow">
            {skill.source.kind === "built-in" ? "Built-in GamerHQ Skill" : "External Skill"}
          </div>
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

      <section className="section">
        <SkillEnableControl
          skillName={skill.name}
          enabled={skill.state.enabled}
          configured={skill.state.configured}
          missingCapabilities={skill.missingCapabilities}
          action={lifecycleAction}
        />
      </section>

      <section className="card section">
        <h2>Health</h2>
        <p className="muted">{skill.health.state}: {skill.health.detail || "No additional diagnostics."}</p>
      </section>

      <section className="card section">
        <h2>Updates and data retention</h2>
        <p className="muted">
          Deployments and rollback require Host approval. Uninstall with data-retention choices is unavailable.
        </p>
        {deployments === null ? <p className="muted">Deployment history requires an updated Host.</p> : deployments.length === 0 ?
          <p className="muted">No Host-managed deployments recorded.</p> : <div className="table-wrap"><table><thead><tr>
            <th>Version</th><th>State</th><th>Updated</th><th>Result</th>
          </tr></thead><tbody>{deployments.map((row) => <tr key={row.id}><td>{row.version}</td><td>{row.state}</td>
            <td>{new Date(row.updated_at * 1000).toISOString()}</td><td>{row.detail}</td></tr>)}</tbody></table></div>}
      </section>

      <section className="card section">
        <h2>Requested capabilities</h2>
        <div className="capabilities">
          {skill.capabilities.map((capability) => (
            <span className="badge" key={capability}>{capability}</span>
          ))}
        </div>
        {skill.missingCapabilities.length > 0 ? (
          <p className="muted">
            Missing host capabilities: {skill.missingCapabilities.join(", ")}
          </p>
        ) : null}
      </section>

      <section className="section">
        <div className="eyebrow">Generic configuration</div>
        {schema && config ? (
          <SchemaRenderer
            key={`${skillId}:${config.revision}`}
            schema={schema}
            config={config}
            onSaveDocument={saveDocumentAction}
            onCollectionAction={collectionAction}
            discordChannels={discordChannels}
            discordRoles={discordRoles}
            collectionScheduleHints={collectionScheduleHints}
          />
        ) : schema && !skill.state.installed ? (
          <div className="card">
            <h2>Add this Skill before configuring it</h2>
            <p className="muted">
              The package is available in the host, but this Skill has not been added to this server yet.
            </p>
          </div>
        ) : (
          <div className="card">
            <h2>No Management UI Schema</h2>
            <p className="muted">
              This Skill does not currently expose a generic web configuration schema.
              No Skill-specific React page is used as a fallback.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
