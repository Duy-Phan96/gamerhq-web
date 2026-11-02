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

export function collectionPreview(data: Record<string, unknown>) {
  const summary = typeof data.summary === "string" ? data.summary : null;
  const retention = typeof data.retention === "string" ? data.retention : null;
  let nextOccurrence: { iso: string; label: string } | null = null;
  if (typeof data.nextOccurrence === "number" && Number.isFinite(data.nextOccurrence)) {
    const config = data.config && typeof data.config === "object" ? data.config as Record<string, unknown> : {};
    const zone = typeof config.timezone === "string" ? config.timezone : "UTC";
    try {
      const date = new Date(data.nextOccurrence * 1000);
      nextOccurrence = { iso: date.toISOString(), label: `${date.toLocaleString("en-GB", { timeZone: zone })} (${zone})` };
    } catch {
      // An invalid optional preview must never prevent an error/response render.
    }
  }
  return { summary, retention, nextOccurrence };
}
