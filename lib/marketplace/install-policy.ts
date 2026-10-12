import type { MarketplaceCatalogEntry } from "./catalog";
import type { SkillInstallResult } from "../platform-types";
import type { HostApiFailure } from "../management-policy";

export function marketplaceCatalogPreflight(
  catalog: MarketplaceCatalogEntry | null,
): SkillInstallResult | null {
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

  return null;
}

export function installedSkillPreflight(
  installed: boolean,
): SkillInstallResult | null {
  return installed
    ? {
        ok: true,
        message: "This Skill is already added to the server.",
      }
    : null;
}

export function marketplaceInstallApiFailure(
  failure: HostApiFailure,
): SkillInstallResult {
  if (failure.status === 404) {
    return {
      ok: false,
      kind: "unavailable",
      message: "This catalog Skill is not installed in the current host deployment yet.",
    };
  }

  return {
    ok: false,
    kind: "error",
    message: failure.message,
  };
}
