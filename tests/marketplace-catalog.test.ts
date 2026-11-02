import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getMarketplaceEntry,
  marketplaceCatalog,
} from "../lib/marketplace/catalog.ts";

const IMMUTABLE_COMMIT = /^[0-9a-f]{40}$/;

test("Marketplace catalog uses unique stable Skill IDs", () => {
  const ids = marketplaceCatalog.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length);

  for (const id of ids) {
    assert.equal(getMarketplaceEntry(id)?.id, id);
  }
  assert.equal(getMarketplaceEntry("missing-skill"), null);
});

test("external packages expose complete immutable provenance", () => {
  const externalPackages = marketplaceCatalog.filter(
    (entry) => entry.provenance.sourceKind === "external-package",
  );
  assert.ok(externalPackages.length > 0);

  for (const entry of externalPackages) {
    assert.ok(entry.provenance.sourceRepository);
    assert.ok(entry.provenance.distribution);
    assert.match(entry.provenance.reviewedCommit ?? "", IMMUTABLE_COMMIT);
  }
});

test("available Skills are reviewed and installable through the accepted Host boundary", () => {
  const available = marketplaceCatalog.filter(
    (entry) => entry.releaseStatus === "available",
  );
  assert.ok(available.length > 0);

  for (const entry of available) {
    assert.equal(entry.provenance.reviewStatus, "platform-reviewed");
    assert.ok(
      entry.provenance.installPolicy === "host-pinned" ||
        entry.provenance.installPolicy === "host-builtin",
    );
    assert.notEqual(entry.provenance.sourceKind, "concept");
  }
});

test("preview entries cannot claim current Host installability", () => {
  const previews = marketplaceCatalog.filter(
    (entry) => entry.releaseStatus === "preview",
  );
  assert.ok(previews.length > 0);

  for (const entry of previews) {
    assert.equal(entry.provenance.installPolicy, "preview-only");
  }
});

test("reviewed Skill metadata matches the accepted catalog decisions", () => {
  const events = getMarketplaceEntry("event-manager");
  assert.equal(events?.version, "0.1.0");
  assert.equal(events?.releaseStatus, "preview");
  assert.equal(events?.provenance.reviewStatus, "preview-only");
  assert.equal(events?.provenance.installPolicy, "preview-only");
  assert.ok(events?.capabilities.includes("storage.atomic"));
  const progression = getMarketplaceEntry("progression");
  assert.equal(progression?.provenance.sourceKind, "external-package");
  assert.equal(
    progression?.provenance.distribution,
    "gamerhq-skill-xp-progression",
  );
  assert.equal(progression?.releaseStatus, "available");

  const awin = getMarketplaceEntry("awin-affiliate");
  assert.equal(awin?.version, "0.9.0");
  assert.equal(awin?.provenance.reviewStatus, "platform-reviewed");
  assert.equal(awin?.releaseStatus, "preview");
  assert.equal(awin?.provenance.installPolicy, "preview-only");
});
