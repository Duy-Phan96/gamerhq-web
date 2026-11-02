import type { ManagementCollectionSchema } from "./platform-types.ts";

export function collectionRevisionPayload(
  schema: ManagementCollectionSchema,
  source: Record<string, unknown>,
): Record<string, unknown> {
  if (!schema.revisionPath || !schema.expectedRevisionKey) return {};
  const revision = schema.revisionPath.split(".").reduce<unknown>((value, part) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)[part] : undefined, source);
  if (revision === undefined || revision === null) {
    throw new Error("Reload this item before changing it; its revision is unavailable.");
  }
  return { [schema.expectedRevisionKey]: revision };
}

export function collectionDraftReviewed(
  previewRequired: boolean | undefined,
  draft: Record<string, unknown>,
  reviewedDraft: string | null,
): boolean {
  return !previewRequired || JSON.stringify(draft) === reviewedDraft;
}
