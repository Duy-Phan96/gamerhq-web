"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "../../../../../../../lib/auth/session";
import { getMarketplaceEntry } from "../../../../../../../lib/marketplace/catalog";
import type { SkillInstallResult } from "../../../../../../../lib/platform-types";
import { executeInstallMarketplaceSkill } from "../../../../../../../lib/server-action-executors";
import { resolveAuthorizedServer } from "../../../../../../../lib/server-platform";

const dependencies = {
  getSession,
  getMarketplaceEntry,
  resolveAuthorizedServer,
  revalidatePath,
};

export async function installMarketplaceSkill(
  guildId: string,
  skillId: string,
): Promise<SkillInstallResult> {
  return executeInstallMarketplaceSkill(dependencies, guildId, skillId);
}
