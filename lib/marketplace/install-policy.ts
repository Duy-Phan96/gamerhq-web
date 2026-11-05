import type { MarketplaceCatalogEntry } from "./catalog";
import type { SkillInstallResult } from "../platform-types";
import type { HostApiFailure } from "../management-policy";
import type { SkillDetail } from "../gamerhq-api";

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

export function hostPackagePreflight(catalog: MarketplaceCatalogEntry | null, skill: SkillDetail | null): SkillInstallResult | null {
  if (!catalog) return marketplaceCatalogPreflight(catalog);
  if (!skill?.state.available || skill.version === "unknown") {
    return { ok: false, kind: "unavailable", message: "This Skill package is unavailable on the connected Host." };
  }
  const sourceMatches = catalog.provenance.installPolicy === "host-builtin"
    ? skill.source?.kind === "built-in"
    : catalog.provenance.installPolicy === "host-pinned" && skill.source?.kind === "external"
      && skill.source.distribution === catalog.provenance.distribution;
  if (!sourceMatches || skill.version !== catalog.version) {
    return { ok: false, kind: "unavailable", message: "The connected Host package does not match this reviewed catalog entry." };
  }
  return null;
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
