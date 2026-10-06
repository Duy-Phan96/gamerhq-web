"use server";

import { revalidatePath } from "next/cache";
import { DiscordSessionExpiredError } from "../../../../../../lib/auth/discord-guilds";
import { getSession } from "../../../../../../lib/auth/session";
import { GamerHQApiError } from "../../../../../../lib/gamerhq-api";
import { getMarketplaceEntry } from "../../../../../../lib/marketplace/catalog";
import type { SkillInstallResult } from "../../../../../../lib/platform-types";
import { resolveAuthorizedServer } from "../../../../../../lib/server-platform";

export async function installMarketplaceSkill(
  guildId: string,
  skillId: string,
): Promise<SkillInstallResult> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before adding this Skill.",
    };
  }

  const catalog = getMarketplaceEntry(skillId);
  if (!catalog) {
    return {
      ok: false,
      kind: "unavailable",
      message: "This Skill is not present in the current Marketplace catalog.",
    };
  }

  if (catalog.releaseStatus !== "available") {
    return {
      ok: false,
      kind: "preview",
      message: "This Skill is currently a Marketplace preview and cannot be added yet.",
    };
  }

  try {
    const context = await resolveAuthorizedServer(session, guildId);
    if (!context.server) {
      return {
        ok: false,
        kind: "auth",
        message: "You are not authorized to manage this Discord server.",
      };
    }

    const current = await context.client.getSkill(guildId, skillId);
    if (current.state.installed) {
      return {
        ok: true,
        message: "This Skill is already added to the server.",
      };
    }

    await context.client.installSkill(guildId, skillId);

    revalidatePath("/servers/" + guildId);
    revalidatePath("/servers/" + guildId + "/skills");
    revalidatePath("/servers/" + guildId + "/skills/marketplace");
    revalidatePath("/servers/" + guildId + "/skills/marketplace/" + skillId);
    revalidatePath("/servers/" + guildId + "/skills/" + skillId);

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
      if (error.status === 404) {
        return {
          ok: false,
          kind: "unavailable",
          message:
            "This catalog Skill is not installed in the current host deployment yet.",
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
      message: "GamerHQ could not add this Skill right now.",
    };
  }
}
