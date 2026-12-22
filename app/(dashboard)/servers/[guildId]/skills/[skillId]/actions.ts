"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "../../../../../../lib/auth/session";
import type {
  ManagementCollectionActionResult,
  ManagementCollectionOperationName,
  ManagementSaveResult,
  SkillLifecycleResult,
} from "../../../../../../lib/platform-types";
import {
  executeCollectionOperation,
  executeSaveManagementDocument,
  executeSetSkillEnabled,
} from "../../../../../../lib/server-action-executors";
import { resolveAuthorizedServer } from "../../../../../../lib/server-platform";

const dependencies = {
  getSession,
  resolveAuthorizedServer,
  revalidatePath,
};

export async function saveManagementDocument(
  guildId: string,
  skillId: string,
  expectedRevision: number,
  draft: Record<string, unknown>,
): Promise<ManagementSaveResult> {
  return executeSaveManagementDocument(
    dependencies,
    guildId,
    skillId,
    expectedRevision,
    draft,
  );
}

export async function setSkillEnabledAction(
  guildId: string,
  skillId: string,
  enabled: boolean,
): Promise<SkillLifecycleResult> {
  return executeSetSkillEnabled(dependencies, guildId, skillId, enabled);
}

export async function runCollectionOperation(
  guildId: string,
  skillId: string,
  collectionPath: string,
  operation: ManagementCollectionOperationName,
  payload: Record<string, unknown>,
): Promise<ManagementCollectionActionResult> {
  return executeCollectionOperation(
    dependencies,
    guildId,
    skillId,
    collectionPath,
    operation,
    payload,
  );
}
