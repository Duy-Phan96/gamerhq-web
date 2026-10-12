"use server";

import { revalidatePath } from "next/cache";
import { DiscordSessionExpiredError } from "../../../../../../lib/auth/discord-guilds";
import { getSession } from "../../../../../../lib/auth/session";
import { GamerHQApiError } from "../../../../../../lib/gamerhq-api";
import { getMarketplaceEntry } from "../../../../../../lib/marketplace/catalog";
import {
  installedSkillPreflight,
  marketplaceCatalogPreflight,
  marketplaceInstallApiFailure,
} from "../../../../../../lib/marketplace/install-policy";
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

  const catalogPreflight = marketplaceCatalogPreflight(
    getMarketplaceEntry(skillId),
  );
  if (catalogPreflight) {
    return catalogPreflight;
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
    const installedPreflight = installedSkillPreflight(current.state.installed);
    if (installedPreflight) {
      return installedPreflight;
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
      return marketplaceInstallApiFailure(error);
    }

    return {
      ok: false,
      kind: "error",
      message: "GamerHQ could not add this Skill right now.",
    };
  }
}
