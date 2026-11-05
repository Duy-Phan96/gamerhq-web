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
  const state = data.state && typeof data.state === "object" ? data.state as Record<string, unknown> : data;
  const summary = typeof state.summary === "string" ? state.summary : null;
  const retention = typeof data.retention === "string" ? data.retention : null;
  const config = state.config && typeof state.config === "object" ? state.config as Record<string, unknown> : {};
  const zone = typeof config.timezone === "string" ? config.timezone : "UTC";
  function instant(value: unknown) {
    if (typeof value !== "number" || !Number.isFinite(value)) return null;
    try {
      const date = new Date(value * 1000);
      return { iso: date.toISOString(), label: `${date.toLocaleString("en-GB", { timeZone: zone })} (${zone})` };
    } catch {
      return null;
    }
  }
  const upcomingOccurrences = Array.isArray(state.upcomingOccurrences)
    ? state.upcomingOccurrences.slice(0, 3).map(instant).filter(item => item !== null) : [];
  return { summary, retention, firstOccurrence: instant(state.firstOccurrence),
    nextOccurrence: instant(state.nextOccurrence), upcomingOccurrences };
}
