"use server";

import { revalidatePath } from "next/cache";
import { DiscordSessionExpiredError } from "../../../../../lib/auth/discord-guilds";
import { getSession } from "../../../../../lib/auth/session";
import { GamerHQApiError } from "../../../../../lib/gamerhq-api";
import type {
  ManagementCollectionActionResult,
  ManagementCollectionOperationName,
  ManagementSaveResult,
  ManagementSchema,
  SkillLifecycleResult,
} from "../../../../../lib/platform-types";
import { resolveAuthorizedServer } from "../../../../../lib/server-platform";

function findCollectionField(schema: ManagementSchema, collectionPath: string) {
  for (const section of schema.sections) {
    for (const field of section.fields) {
      if (
        field.type === "collection" &&
        field.configPath === collectionPath &&
        field.collection
      ) {
        return field;
      }
    }
  }
  return null;
}

function collectionContract(
  schema: ManagementSchema,
  collectionPath: string,
  operation: ManagementCollectionOperationName,
) {
  const field = findCollectionField(schema, collectionPath);
  const collection = field?.collection;
  if (!collection) {
    return null;
  }

  const contracts = collection.operations;
  const contract =
    operation === "create"
      ? contracts.createContract
      : operation === "validate"
        ? contracts.validateContract
        : operation === "get"
          ? contracts.getContract
          : operation === "update"
            ? contracts.updateContract
            : operation === "setActive"
              ? contracts.setActiveContract
              : operation === "deletePreview"
                ? contracts.deletePreviewContract
                : operation === "delete"
                  ? contracts.deleteContract
                  : null;

  return contract ? { field, collection, contract } : null;
}

function setValueAtPath(
  target: Record<string, unknown>,
  path: string,
  value: unknown,
) {
  const parts = path.split(".");
  let current = target;

  for (const part of parts.slice(0, -1)) {
    const existing = current[part];
    if (!existing || typeof existing !== "object" || Array.isArray(existing)) {
      current[part] = {};
    }
    current = current[part] as Record<string, unknown>;
  }

  current[parts[parts.length - 1]] = value;
}

export async function saveManagementDocument(
  guildId: string,
  skillId: string,
  expectedRevision: number,
  draft: Record<string, unknown>,
): Promise<ManagementSaveResult> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before saving.",
    };
  }

  try {
    const context = await resolveAuthorizedServer(session, guildId);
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

    const payload: Record<string, unknown> = {};
    setValueAtPath(payload, binding.writePath, draft);

    if (binding.expectedRevisionKey) {
      payload[binding.expectedRevisionKey] = expectedRevision;
    }

    await context.client.callManagement(
      guildId,
      skillId,
      schema.writeContract,
      payload,
    );

    revalidatePath(`/servers/${guildId}/skills/${skillId}`);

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
      if (error.status === 409 && error.code === "management_conflict") {
        return {
          ok: false,
          kind: "conflict",
          message:
            "This configuration changed after you opened it. Reload the current version, review your changes, and save again.",
        };
      }

      if (
        error.status === 400 &&
        (error.code === "management_rejected" || error.code === "invalid_request")
      ) {
        return {
          ok: false,
          kind: "validation",
          message: error.message,
        };
      }
    }

    return {
      ok: false,
      kind: "error",
      message: "GamerHQ could not save this configuration.",
    };
  }
}


export async function setSkillEnabledAction(
  guildId: string,
  skillId: string,
  enabled: boolean,
): Promise<SkillLifecycleResult> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before changing this Skill.",
    };
  }

  try {
    const context = await resolveAuthorizedServer(session, guildId);
    if (!context.server) {
      return {
        ok: false,
        kind: "auth",
        message: "You are not authorized to manage this GamerHQ server.",
      };
    }

    const current = await context.client.getSkill(guildId, skillId);
    if (current.state.enabled === enabled) {
      return {
        ok: true,
        message: enabled ? "This Skill is already enabled." : "This Skill is already disabled.",
      };
    }

    if (enabled && !current.state.configured) {
      return {
        ok: false,
        kind: "blocked",
        message: "Configure this Skill before enabling it.",
      };
    }

    if (enabled && current.missingCapabilities.length > 0) {
      return {
        ok: false,
        kind: "blocked",
        message:
          "This Skill cannot be enabled until its missing host capabilities are available.",
      };
    }

    await context.client.setSkillEnabled(guildId, skillId, enabled);

    revalidatePath(`/servers/${guildId}`);
    revalidatePath(`/servers/${guildId}/skills`);
    revalidatePath(`/servers/${guildId}/skills/${skillId}`);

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
      return {
        ok: false,
        kind: "blocked",
        message: error.message,
      };
    }

    return {
      ok: false,
      kind: "error",
      message: "GamerHQ could not change this Skill right now.",
    };
  }
}


export async function runCollectionOperation(
  guildId: string,
  skillId: string,
  collectionPath: string,
  operation: ManagementCollectionOperationName,
  payload: Record<string, unknown>,
): Promise<ManagementCollectionActionResult> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before changing this collection.",
    };
  }

  try {
    const context = await resolveAuthorizedServer(session, guildId);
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

    const binding = collectionContract(schema, collectionPath, operation);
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

    revalidatePath(`/servers/${guildId}`);
    revalidatePath(`/servers/${guildId}/skills`);
    revalidatePath(`/servers/${guildId}/skills/${skillId}`);

    return {
      ok: true,
      message:
        operation === "create"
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
      if (
        error.status === 400 &&
        (error.code === "management_rejected" || error.code === "invalid_request")
      ) {
        return {
          ok: false,
          kind: "validation",
          message: error.message,
        };
      }

      return {
        ok: false,
        kind: "error",
        message: error.message,
      };
    }

    return {
      ok: false,
      kind: "error",
      message: "GamerHQ could not complete this collection operation.",
    };
  }
}
