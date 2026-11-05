import { DiscordSessionExpiredError } from "./auth/discord-guilds.ts";
import type { GamerHQSession } from "./auth/session.ts";
import {
  GamerHQApiError,
  type GamerHQPlatformClient,
} from "./gamerhq-api.ts";
import {
  buildManagementDocumentPayload,
  collectionApiFailure,
  lifecycleApiFailure,
  managementSaveApiFailure,
  resolveCollectionBinding,
  skillLifecyclePreflight,
} from "./management-policy.ts";
import type { MarketplaceCatalogEntry } from "./marketplace/catalog.ts";
import {
  hostPackagePreflight,
  installedSkillPreflight,
  marketplaceCatalogPreflight,
  marketplaceInstallApiFailure,
} from "./marketplace/install-policy.ts";
import type {
  ManagementCollectionActionResult,
  ManagementCollectionOperationName,
  ManagementSaveResult,
  ServerSummary,
  SkillInstallResult,
  SkillLifecycleResult,
} from "./platform-types.ts";

export type AuthorizedServerActionContext = {
  server: ServerSummary | null;
  client: GamerHQPlatformClient;
};

export type ServerActionDependencies = {
  getSession: () => Promise<GamerHQSession | null>;
  resolveAuthorizedServer: (
    session: GamerHQSession,
    guildId: string,
  ) => Promise<AuthorizedServerActionContext>;
  revalidatePath: (path: string) => void;
};

export type MarketplaceInstallActionDependencies = ServerActionDependencies & {
  getMarketplaceEntry: (skillId: string) => MarketplaceCatalogEntry | null;
};

export async function executeSaveManagementDocument(
  dependencies: ServerActionDependencies,
  guildId: string,
  skillId: string,
  expectedRevision: number,
  draft: Record<string, unknown>,
): Promise<ManagementSaveResult> {
  const session = await dependencies.getSession();
  if (!session) {
    return {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before saving.",
    };
  }

  try {
    const context = await dependencies.resolveAuthorizedServer(session, guildId);
    if (!context.server) {
      return {
        ok: false,
        kind: "auth",
        message: "You are not authorized to manage this GamerHQ server.",
      };
    }

    const skill = await context.client.getSkill(guildId, skillId);
    if (!skill.state.installed) {
      return {
        ok: false,
        kind: "unsupported",
        message: "Add this Skill to the server before changing its configuration.",
      };
    }

    const schema = await context.client.getManagementSchema(guildId, skillId);
    const binding = schema?.document;
    if (!schema || !binding?.writePath) {
      return {
        ok: false,
        kind: "unsupported",
        message: "This Skill does not expose a generic document write binding.",
      };
    }

    const payload = buildManagementDocumentPayload(
      binding,
      expectedRevision,
      draft,
    );

    await context.client.callManagement(
      guildId,
      skillId,
      schema.writeContract,
      payload,
    );

    dependencies.revalidatePath(`/servers/${guildId}/skills/${skillId}`);

    return {
      ok: true,
      message: "Configuration saved successfully.",
    };
  } catch (error) {
    if (error instanceof DiscordSessionExpiredError) {
      return {
        ok: false,
        kind: "auth",
        message: "Your Discord session expired. Sign in again before saving.",
      };
    }

    if (error instanceof GamerHQApiError) {
      return managementSaveApiFailure(error);
    }

    return {
      ok: false,
      kind: "error",
      message: "GamerHQ could not save this configuration.",
    };
  }
}

export async function executeSetSkillEnabled(
  dependencies: ServerActionDependencies,
  guildId: string,
  skillId: string,
  enabled: boolean,
): Promise<SkillLifecycleResult> {
  const session = await dependencies.getSession();
  if (!session) {
    return {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before changing this Skill.",
    };
  }

  try {
    const context = await dependencies.resolveAuthorizedServer(session, guildId);
    if (!context.server) {
      return {
        ok: false,
        kind: "auth",
        message: "You are not authorized to manage this GamerHQ server.",
      };
    }

    const current = await context.client.getSkill(guildId, skillId);
    const preflight = skillLifecyclePreflight(current, enabled);
    if (preflight) {
      return preflight;
    }

    await context.client.setSkillEnabled(guildId, skillId, enabled);

    dependencies.revalidatePath(`/servers/${guildId}`);
    dependencies.revalidatePath(`/servers/${guildId}/skills`);
    dependencies.revalidatePath(`/servers/${guildId}/skills/${skillId}`);

    return {
      ok: true,
      message: enabled
        ? "Skill enabled successfully."
        : "Skill disabled. Its configuration remains stored for later re-enable.",
    };
  } catch (error) {
    if (error instanceof DiscordSessionExpiredError) {
      return {
        ok: false,
        kind: "auth",
        message: "Your Discord session expired. Sign in again before changing this Skill.",
      };
    }

    if (error instanceof GamerHQApiError) {
      return lifecycleApiFailure(error);
    }

    return {
      ok: false,
      kind: "error",
      message: "GamerHQ could not change this Skill right now.",
    };
  }
}

export async function executeCollectionOperation(
  dependencies: ServerActionDependencies,
  guildId: string,
  skillId: string,
  collectionPath: string,
  operation: ManagementCollectionOperationName,
  payload: Record<string, unknown>,
): Promise<ManagementCollectionActionResult> {
  const session = await dependencies.getSession();
  if (!session) {
    return {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before changing this collection.",
    };
  }

  try {
    const context = await dependencies.resolveAuthorizedServer(session, guildId);
    if (!context.server) {
      return {
        ok: false,
        kind: "auth",
        message: "You are not authorized to manage this GamerHQ server.",
      };
    }

    const skill = await context.client.getSkill(guildId, skillId);
    if (!skill.state.installed) {
      return {
        ok: false,
        kind: "unsupported",
        message: "Add this Skill to the server before changing its collection data.",
      };
    }

    const schema = await context.client.getManagementSchema(guildId, skillId);
    if (!schema) {
      return {
        ok: false,
        kind: "unsupported",
        message: "This Skill does not expose a Management UI Schema.",
      };
    }

    const binding = resolveCollectionBinding(
      schema,
      collectionPath,
      operation,
    );
    if (!binding) {
      return {
        ok: false,
        kind: "unsupported",
        message: "This collection does not expose the requested operation.",
      };
    }

    const result = await context.client.callManagement(
      guildId,
      skillId,
      binding.contract,
      payload,
    );

    dependencies.revalidatePath(`/servers/${guildId}`);
    dependencies.revalidatePath(`/servers/${guildId}/skills`);
    dependencies.revalidatePath(`/servers/${guildId}/skills/${skillId}`);

    return {
      ok: true,
      message:
        result.synchronizationPending === true
          ? "Changes saved. Discord synchronization is pending; check Skill health."
          : operation === "create"
          ? "Item created successfully."
          : operation === "update"
            ? "Item updated successfully."
            : operation === "setActive"
              ? "Item status updated successfully."
              : operation === "delete"
                ? "Item deleted successfully."
                : operation === "deletePreview"
                  ? "Delete preview loaded."
                  : operation === "validate"
                    ? "Preview validated successfully."
                    : "Operation completed successfully.",
      data: result,
    };
  } catch (error) {
    if (error instanceof DiscordSessionExpiredError) {
      return {
        ok: false,
        kind: "auth",
        message: "Your Discord session expired. Sign in again before continuing.",
      };
    }

    if (error instanceof GamerHQApiError) {
      return collectionApiFailure(error);
    }

    return {
      ok: false,
      kind: "error",
      message: "GamerHQ could not complete this collection operation.",
    };
  }
}

export async function executeInstallMarketplaceSkill(
  dependencies: MarketplaceInstallActionDependencies,
  guildId: string,
  skillId: string,
): Promise<SkillInstallResult> {
  const session = await dependencies.getSession();
  if (!session) {
    return {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before adding this Skill.",
    };
  }

  const catalog = dependencies.getMarketplaceEntry(skillId);
  const catalogPreflight = marketplaceCatalogPreflight(catalog);
  if (catalogPreflight) {
    return catalogPreflight;
  }

  try {
    const context = await dependencies.resolveAuthorizedServer(session, guildId);
    if (!context.server) {
      return {
        ok: false,
        kind: "auth",
        message: "You are not authorized to manage this Discord server.",
      };
    }

    const current = await context.client.getSkill(guildId, skillId);
    const installedPreflight = installedSkillPreflight(current.state.installed);
    if (installedPreflight) {
      return installedPreflight;
    }
    const packagePreflight = hostPackagePreflight(catalog, current);
    if (packagePreflight) return packagePreflight;

    await context.client.installSkill(guildId, skillId);

    dependencies.revalidatePath(`/servers/${guildId}`);
    dependencies.revalidatePath(`/servers/${guildId}/skills`);
    dependencies.revalidatePath(`/servers/${guildId}/skills/marketplace`);
    dependencies.revalidatePath(
      `/servers/${guildId}/skills/marketplace/${skillId}`,
    );
    dependencies.revalidatePath(`/servers/${guildId}/skills/${skillId}`);

    return {
      ok: true,
      message: "Skill added. You can configure it before enabling it.",
    };
  } catch (error) {
    if (error instanceof DiscordSessionExpiredError) {
      return {
        ok: false,
        kind: "auth",
        message: "Your Discord session expired. Sign in again before adding this Skill.",
      };
    }

    if (error instanceof GamerHQApiError) {
      return marketplaceInstallApiFailure(error);
    }

    return {
      ok: false,
      kind: "error",
      message: "GamerHQ could not add this Skill right now.",
    };
  }
}
