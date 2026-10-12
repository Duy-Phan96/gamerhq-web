"use server";

import { revalidatePath } from "next/cache";
import { DiscordSessionExpiredError } from "../../../../../lib/auth/discord-guilds";
import { getSession } from "../../../../../lib/auth/session";
import { GamerHQApiError } from "../../../../../lib/gamerhq-api";
import {
  buildManagementDocumentPayload,
  collectionApiFailure,
  lifecycleApiFailure,
  managementSaveApiFailure,
  resolveCollectionBinding,
  skillLifecyclePreflight,
} from "../../../../../lib/management-policy";
import type {
  ManagementCollectionActionResult,
  ManagementCollectionOperationName,
  ManagementSaveResult,
  SkillLifecycleResult,
} from "../../../../../lib/platform-types";
import { resolveAuthorizedServer } from "../../../../../lib/server-platform";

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
      return managementSaveApiFailure(error);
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
    const preflight = skillLifecyclePreflight(current, enabled);
    if (preflight) {
      return preflight;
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
      return lifecycleApiFailure(error);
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
      return collectionApiFailure(error);
    }

    return {
      ok: false,
      kind: "error",
      message: "GamerHQ could not complete this collection operation.",
    };
  }
}
