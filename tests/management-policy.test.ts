import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildManagementDocumentPayload,
  collectionApiFailure,
  lifecycleApiFailure,
  managementSaveApiFailure,
  resolveCollectionBinding,
  skillLifecyclePreflight,
} from "../lib/management-policy.ts";
import {
  installedSkillPreflight,
  marketplaceCatalogPreflight,
  marketplaceInstallApiFailure,
} from "../lib/marketplace/install-policy.ts";
import { getMarketplaceEntry } from "../lib/marketplace/catalog.ts";
import type { ManagementSchema } from "../lib/platform-types.ts";

const schema: ManagementSchema = {
  version: "1",
  readContract: "example.read.v1",
  writeContract: "example.write.v1",
  document: {
    readPath: "config",
    writePath: "input.config",
    expectedRevisionKey: "expected_revision",
  },
  sections: [
    {
      id: "main",
      title: "Main",
      fields: [
        {
          key: "enabled",
          label: "Enabled",
          type: "boolean",
          configPath: "enabled",
        },
        {
          key: "posts",
          label: "Posts",
          type: "collection",
          configPath: "posts",
          collection: {
            operations: {
              listContract: "posts.list.v1",
              createContract: "posts.create.v1",
              getContract: "posts.get.v1",
              updateContract: "posts.update.v1",
              setActiveContract: "posts.active.v1",
              deletePreviewContract: "posts.delete-preview.v1",
              deleteContract: "posts.delete.v1",
            },
            itemFields: [],
            itemIdPath: "id",
            itemIdPayloadKey: "post_id",
            titlePath: "title",
          },
        },
        {
          key: "readonly-items",
          label: "Read-only items",
          type: "collection",
          configPath: "readonly_items",
          collection: {
            operations: {
              listContract: "readonly.list.v1",
              createContract: "readonly.create.v1",
            },
            itemFields: [],
            itemIdPath: "id",
            itemIdPayloadKey: "item_id",
            titlePath: "title",
          },
        },
      ],
    },
  ],
};

test("collection operations resolve only schema-declared contracts", () => {
  assert.equal(
    resolveCollectionBinding(schema, "posts", "create")?.contract,
    "posts.create.v1",
  );
  assert.equal(
    resolveCollectionBinding(schema, "posts", "deletePreview")?.contract,
    "posts.delete-preview.v1",
  );
  assert.equal(
    resolveCollectionBinding(schema, "readonly_items", "update"),
    null,
  );
  assert.equal(resolveCollectionBinding(schema, "missing", "create"), null);
  assert.equal(resolveCollectionBinding(schema, "enabled", "create"), null);
});

test("document writes follow schema paths and include expected revisions", () => {
  const draft = { active: true, nested: { value: 3 } };
  assert.deepEqual(
    buildManagementDocumentPayload(
      {
        writePath: "input.config",
        expectedRevisionKey: "expected_revision",
      },
      17,
      draft,
    ),
    {
      input: { config: draft },
      expected_revision: 17,
    },
  );
});

test("document writes omit revision fields when the schema does not declare one", () => {
  assert.deepEqual(
    buildManagementDocumentPayload(
      { writePath: "config" },
      99,
      { value: "safe" },
    ),
    { config: { value: "safe" } },
  );
});

test("document writes reject missing or empty write paths", () => {
  assert.throws(
    () => buildManagementDocumentPayload({}, 1, {}),
    /does not declare writePath/,
  );
  assert.throws(
    () => buildManagementDocumentPayload({ writePath: "" }, 1, {}),
    /does not declare writePath/,
  );
});

test("Skill lifecycle preflight preserves idempotency", () => {
  assert.deepEqual(
    skillLifecyclePreflight(
      {
        state: { enabled: true, configured: true },
        missingCapabilities: [],
      },
      true,
    ),
    { ok: true, message: "This Skill is already enabled." },
  );
  assert.deepEqual(
    skillLifecyclePreflight(
      {
        state: { enabled: false, configured: false },
        missingCapabilities: ["discord.messages.send"],
      },
      false,
    ),
    { ok: true, message: "This Skill is already disabled." },
  );
});

test("Skill lifecycle preflight blocks unsafe enablement", () => {
  assert.deepEqual(
    skillLifecyclePreflight(
      {
        state: { enabled: false, configured: false },
        missingCapabilities: [],
      },
      true,
    ),
    {
      ok: false,
      kind: "blocked",
      message: "Configure this Skill before enabling it.",
    },
  );

  assert.deepEqual(
    skillLifecyclePreflight(
      {
        state: { enabled: false, configured: true },
        missingCapabilities: ["discord.roles.manage"],
      },
      true,
    ),
    {
      ok: false,
      kind: "blocked",
      message:
        "This Skill cannot be enabled until its missing host capabilities are available.",
    },
  );
});

test("Skill lifecycle preflight allows safe changes and never blocks disabling", () => {
  assert.equal(
    skillLifecyclePreflight(
      {
        state: { enabled: false, configured: true },
        missingCapabilities: [],
      },
      true,
    ),
    null,
  );
  assert.equal(
    skillLifecyclePreflight(
      {
        state: { enabled: true, configured: false },
        missingCapabilities: ["discord.roles.manage"],
      },
      false,
    ),
    null,
  );
});

test("management API errors keep conflict and validation semantics", () => {
  assert.deepEqual(
    managementSaveApiFailure({
      status: 409,
      code: "management_conflict",
      message: "stale",
    }),
    {
      ok: false,
      kind: "conflict",
      message:
        "This configuration changed after you opened it. Reload the current version, review your changes, and save again.",
    },
  );

  assert.deepEqual(
    managementSaveApiFailure({
      status: 400,
      code: "management_rejected",
      message: "Title is required.",
    }),
    {
      ok: false,
      kind: "validation",
      message: "Title is required.",
    },
  );

  assert.deepEqual(
    managementSaveApiFailure({
      status: 503,
      code: "host_unavailable",
      message: "private detail",
    }),
    {
      ok: false,
      kind: "error",
      message: "GamerHQ could not save this configuration.",
    },
  );
});

test("collection and lifecycle API errors preserve user-safe meanings", () => {
  assert.deepEqual(
    collectionApiFailure({
      status: 400,
      code: "invalid_request",
      message: "Invalid schedule.",
    }),
    {
      ok: false,
      kind: "validation",
      message: "Invalid schedule.",
    },
  );
  assert.deepEqual(
    collectionApiFailure({
      status: 500,
      code: "unexpected_error",
      message: "The Host could not complete this operation.",
    }),
    {
      ok: false,
      kind: "error",
      message: "The Host could not complete this operation.",
    },
  );
  assert.deepEqual(
    lifecycleApiFailure({
      status: 409,
      code: "enablement_blocked",
      message: "A required capability is missing.",
    }),
    {
      ok: false,
      kind: "blocked",
      message: "A required capability is missing.",
    },
  );
});

test("Marketplace preflight blocks missing and preview-only entries", () => {
  assert.deepEqual(marketplaceCatalogPreflight(null), {
    ok: false,
    kind: "unavailable",
    message: "This Skill is not present in the current Marketplace catalog.",
  });

  assert.deepEqual(
    marketplaceCatalogPreflight(getMarketplaceEntry("awin-affiliate")),
    {
      ok: false,
      kind: "preview",
      message: "This Skill is currently a Marketplace preview and cannot be added yet.",
    },
  );

  assert.equal(
    marketplaceCatalogPreflight(getMarketplaceEntry("recurring-posts")),
    null,
  );
});

test("Marketplace install policy keeps idempotency and Host availability errors", () => {
  assert.deepEqual(installedSkillPreflight(true), {
    ok: true,
    message: "This Skill is already added to the server.",
  });
  assert.equal(installedSkillPreflight(false), null);

  assert.deepEqual(
    marketplaceInstallApiFailure({
      status: 404,
      code: "skill_not_available",
      message: "not found",
    }),
    {
      ok: false,
      kind: "unavailable",
      message: "This catalog Skill is not installed in the current host deployment yet.",
    },
  );
  assert.deepEqual(
    marketplaceInstallApiFailure({
      status: 503,
      code: "host_unavailable",
      message: "Try again later.",
    }),
    {
      ok: false,
      kind: "error",
      message: "Try again later.",
    },
  );
});
