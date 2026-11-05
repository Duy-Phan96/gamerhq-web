import assert from "node:assert/strict";
import { test } from "node:test";
import type { GamerHQSession } from "../lib/auth/session.ts";
import type {
  GamerHQPlatformClient,
  SkillDetail,
} from "../lib/gamerhq-api.ts";
import type { MarketplaceCatalogEntry } from "../lib/marketplace/catalog.ts";
import type {
  ManagementSchema,
  ServerSummary,
} from "../lib/platform-types.ts";
import {
  executeCollectionOperation,
  executeInstallMarketplaceSkill,
  executeSaveManagementDocument,
  executeSetSkillEnabled,
} from "../lib/server-action-executors.ts";
import type {
  MarketplaceInstallActionDependencies,
  ServerActionDependencies,
} from "../lib/server-action-executors.ts";

const SESSION: GamerHQSession = {
  user: {
    id: "user-1",
    username: "tester",
    globalName: "Test User",
    avatar: null,
  },
  discord: {
    accessToken: "test-access-token",
    refreshToken: null,
    tokenType: "Bearer",
    scope: "identify guilds",
    expiresAt: 4_102_444_800,
  },
};

const SERVER: ServerSummary = {
  id: "guild-1",
  name: "Test Guild",
  memberCount: 10,
  manageable: true,
};

const AVAILABLE_CATALOG: MarketplaceCatalogEntry = {
  id: "recurring-posts",
  name: "Recurring Posts",
  description: "Schedule recurring community messages.",
  publisher: "Platform Team",
  publisherKind: "official",
  version: "1.2.3",
  releaseStatus: "available",
  capabilities: ["discord.messages.send"],
  tags: ["automation"],
  provenance: {
    sourceKind: "external-package",
    sourceRepository: "Duy-Phan96/gamerhq-skill-recurring-posts",
    distribution: "gamerhq-skill-recurring-posts",
    reviewedCommit: "7656616a3259d70bc09ac10446cb0965d9ec6a6c",
    reviewStatus: "platform-reviewed",
    installPolicy: "host-pinned",
  },
};

const DOCUMENT_SCHEMA: ManagementSchema = {
  version: "1",
  readContract: "configuration.read",
  writeContract: "configuration.write",
  document: {
    readPath: "configuration",
    writePath: "configuration",
    revisionPath: "revision",
    expectedRevisionKey: "expectedRevision",
  },
  sections: [],
};

const COLLECTION_SCHEMA: ManagementSchema = {
  version: "1",
  readContract: "posts.list",
  writeContract: "posts.create",
  sections: [
    {
      id: "posts",
      title: "Posts",
      fields: [
        {
          key: "posts",
          label: "Posts",
          type: "collection",
          configPath: "posts",
          collection: {
            operations: {
              listContract: "posts.list",
              createContract: "posts.create",
            },
            itemFields: [],
            itemIdPath: "id",
            itemIdPayloadKey: "postId",
            titlePath: "title",
          },
        },
      ],
    },
  ],
};

function skillDetail(
  state: Partial<SkillDetail["state"]> = {},
  missingCapabilities: string[] = [],
): SkillDetail {
  return {
    id: "recurring-posts",
    name: "Recurring Posts",
    description: "Schedule recurring community messages.",
    version: "1.2.3",
    state: {
      available: true,
      installed: true,
      enabled: false,
      configured: true,
      healthy: true,
      ...state,
    },
    capabilities: ["discord.messages.send"],
    source: {
      kind: "external",
      distribution: "gamerhq-skill-recurring-posts",
    },
    health: {
      state: "healthy",
      detail: "Ready",
    },
    missingCapabilities,
    managementAvailable: true,
    managementSchemaAvailable: true,
  };
}

function fakeClient(
  overrides: Partial<GamerHQPlatformClient> = {},
): GamerHQPlatformClient {
  const defaultSkill = skillDetail();
  return {
    listServers: async () => [],
    listDiscordChannels: async () => [],
    listDiscordRoles: async () => [],
    listSkills: async () => [],
    getSkill: async () => defaultSkill,
    installSkill: async () => defaultSkill,
    getManagementSchema: async () => null,
    callManagement: async () => ({}),
    setSkillEnabled: async () => defaultSkill,
    ...overrides,
  };
}

type HarnessOptions = {
  session?: GamerHQSession | null;
  server?: ServerSummary | null;
  client?: GamerHQPlatformClient;
  catalog?: MarketplaceCatalogEntry | null;
};

function createHarness(options: HarnessOptions = {}) {
  const session = options.session === undefined ? SESSION : options.session;
  const server = options.server === undefined ? SERVER : options.server;
  const client = options.client ?? fakeClient();
  const catalog = options.catalog === undefined
    ? AVAILABLE_CATALOG
    : options.catalog;
  const revalidated: string[] = [];
  let resolveCalls = 0;

  const dependencies: ServerActionDependencies = {
    getSession: async () => session,
    resolveAuthorizedServer: async () => {
      resolveCalls += 1;
      return { server, client };
    },
    revalidatePath: (path) => {
      revalidated.push(path);
    },
  };

  const marketplaceDependencies: MarketplaceInstallActionDependencies = {
    ...dependencies,
    getMarketplaceEntry: () => catalog,
  };

  return {
    dependencies,
    marketplaceDependencies,
    revalidated,
    resolveCalls: () => resolveCalls,
  };
}

test("internally created occurrence collections cannot be created through a forged Web action", async () => {
  const schema = structuredClone(COLLECTION_SCHEMA);
  const field = schema.sections.flatMap(section => section.fields).find(field => field.collection)!;
  field.collection!.operations.createContract = null;
  let called = false;
  const harness = createHarness({ client: fakeClient({
    getManagementSchema: async () => schema,
    callManagement: async () => { called = true; return {}; },
  }) });
  const result = await executeCollectionOperation(harness.dependencies, "guild-1", "event-manager", field.configPath, "create", {});
  assert.equal(result.ok, false);
  assert.equal(called, false);
});

test("a saved Event with pending Discord effects never reports completed synchronization", async () => {
  const harness = createHarness({ client: fakeClient({
    getManagementSchema: async () => COLLECTION_SCHEMA,
    callManagement: async () => ({ synchronizationPending: true }),
  }) });
  const field = COLLECTION_SCHEMA.sections.flatMap(section => section.fields).find(field => field.collection)!;
  const result = await executeCollectionOperation(harness.dependencies, "guild-1", "event-manager", field.configPath, "create", {});
  assert.equal(result.ok, true);
  assert.match(result.message, /pending/i);
});

test("server action executors reject absent sessions before guild resolution", async () => {
  const save = createHarness({ session: null });
  assert.deepEqual(
    await executeSaveManagementDocument(
      save.dependencies,
      "guild-1",
      "recurring-posts",
      1,
      {},
    ),
    {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before saving.",
    },
  );
  assert.equal(save.resolveCalls(), 0);

  const lifecycle = createHarness({ session: null });
  assert.deepEqual(
    await executeSetSkillEnabled(
      lifecycle.dependencies,
      "guild-1",
      "recurring-posts",
      true,
    ),
    {
      ok: false,
      kind: "auth",
      message:
        "Your GamerHQ session expired. Sign in again before changing this Skill.",
    },
  );
  assert.equal(lifecycle.resolveCalls(), 0);

  const collection = createHarness({ session: null });
  assert.deepEqual(
    await executeCollectionOperation(
      collection.dependencies,
      "guild-1",
      "recurring-posts",
      "posts",
      "create",
      {},
    ),
    {
      ok: false,
      kind: "auth",
      message:
        "Your GamerHQ session expired. Sign in again before changing this collection.",
    },
  );
  assert.equal(collection.resolveCalls(), 0);

  const install = createHarness({ session: null });
  assert.deepEqual(
    await executeInstallMarketplaceSkill(
      install.marketplaceDependencies,
      "guild-1",
      "recurring-posts",
    ),
    {
      ok: false,
      kind: "auth",
      message: "Your GamerHQ session expired. Sign in again before adding this Skill.",
    },
  );
  assert.equal(install.resolveCalls(), 0);
});

test("server action executors reject unauthorized guild contexts before Host mutations", async () => {
  const forbiddenClient = fakeClient({
    getSkill: async () => {
      throw new Error("Host Skill lookup must not run for an unauthorized guild.");
    },
  });

  const save = createHarness({ server: null, client: forbiddenClient });
  assert.deepEqual(
    await executeSaveManagementDocument(
      save.dependencies,
      "guild-2",
      "recurring-posts",
      1,
      {},
    ),
    {
      ok: false,
      kind: "auth",
      message: "You are not authorized to manage this GamerHQ server.",
    },
  );

  const lifecycle = createHarness({ server: null, client: forbiddenClient });
  assert.deepEqual(
    await executeSetSkillEnabled(
      lifecycle.dependencies,
      "guild-2",
      "recurring-posts",
      true,
    ),
    {
      ok: false,
      kind: "auth",
      message: "You are not authorized to manage this GamerHQ server.",
    },
  );

  const collection = createHarness({ server: null, client: forbiddenClient });
  assert.deepEqual(
    await executeCollectionOperation(
      collection.dependencies,
      "guild-2",
      "recurring-posts",
      "posts",
      "create",
      {},
    ),
    {
      ok: false,
      kind: "auth",
      message: "You are not authorized to manage this GamerHQ server.",
    },
  );

  const install = createHarness({ server: null, client: forbiddenClient });
  assert.deepEqual(
    await executeInstallMarketplaceSkill(
      install.marketplaceDependencies,
      "guild-2",
      "recurring-posts",
    ),
    {
      ok: false,
      kind: "auth",
      message: "You are not authorized to manage this Discord server.",
    },
  );

  assert.equal(save.resolveCalls(), 1);
  assert.equal(lifecycle.resolveCalls(), 1);
  assert.equal(collection.resolveCalls(), 1);
  assert.equal(install.resolveCalls(), 1);
});

test("document saves use authoritative schema bindings and revalidate the Skill route", async () => {
  let managementCall: unknown = null;
  const client = fakeClient({
    getSkill: async () => skillDetail(),
    getManagementSchema: async () => DOCUMENT_SCHEMA,
    callManagement: async (guildId, skillId, contractId, payload) => {
      managementCall = { guildId, skillId, contractId, payload };
      return {};
    },
  });
  const harness = createHarness({ client });

  const result = await executeSaveManagementDocument(
    harness.dependencies,
    "guild-1",
    "recurring-posts",
    7,
    { channelId: "channel-1" },
  );

  assert.deepEqual(result, {
    ok: true,
    message: "Configuration saved successfully.",
  });
  assert.deepEqual(managementCall, {
    guildId: "guild-1",
    skillId: "recurring-posts",
    contractId: "configuration.write",
    payload: {
      configuration: { channelId: "channel-1" },
      expectedRevision: 7,
    },
  });
  assert.deepEqual(harness.revalidated, [
    "/servers/guild-1/skills/recurring-posts",
  ]);
});

test("successful lifecycle mutations revalidate all affected server views", async () => {
  let lifecycleCall: unknown = null;
  const client = fakeClient({
    getSkill: async () => skillDetail({ enabled: false, configured: true }),
    setSkillEnabled: async (guildId, skillId, enabled) => {
      lifecycleCall = { guildId, skillId, enabled };
      return skillDetail({ enabled });
    },
  });
  const harness = createHarness({ client });

  const result = await executeSetSkillEnabled(
    harness.dependencies,
    "guild-1",
    "recurring-posts",
    true,
  );

  assert.deepEqual(result, {
    ok: true,
    message: "Skill enabled successfully.",
  });
  assert.deepEqual(lifecycleCall, {
    guildId: "guild-1",
    skillId: "recurring-posts",
    enabled: true,
  });
  assert.deepEqual(harness.revalidated, [
    "/servers/guild-1",
    "/servers/guild-1/skills",
    "/servers/guild-1/skills/recurring-posts",
  ]);
});

test("collection mutations use schema-selected contracts and revalidate affected views", async () => {
  let managementCall: unknown = null;
  const client = fakeClient({
    getSkill: async () => skillDetail(),
    getManagementSchema: async () => COLLECTION_SCHEMA,
    callManagement: async (guildId, skillId, contractId, payload) => {
      managementCall = { guildId, skillId, contractId, payload };
      return { id: "post-1" };
    },
  });
  const harness = createHarness({ client });

  const result = await executeCollectionOperation(
    harness.dependencies,
    "guild-1",
    "recurring-posts",
    "posts",
    "create",
    { title: "Daily update" },
  );

  assert.deepEqual(result, {
    ok: true,
    message: "Item created successfully.",
    data: { id: "post-1" },
  });
  assert.deepEqual(managementCall, {
    guildId: "guild-1",
    skillId: "recurring-posts",
    contractId: "posts.create",
    payload: { title: "Daily update" },
  });
  assert.deepEqual(harness.revalidated, [
    "/servers/guild-1",
    "/servers/guild-1/skills",
    "/servers/guild-1/skills/recurring-posts",
  ]);
});

test("Marketplace installation revalidates server, catalog and Skill routes", async () => {
  let installCall: unknown = null;
  const client = fakeClient({
    getSkill: async () => skillDetail({ installed: false, configured: false }),
    installSkill: async (guildId, skillId) => {
      installCall = { guildId, skillId };
      return skillDetail({ installed: true, configured: false });
    },
  });
  const harness = createHarness({ client });

  const result = await executeInstallMarketplaceSkill(
    harness.marketplaceDependencies,
    "guild-1",
    "recurring-posts",
  );

  assert.deepEqual(result, {
    ok: true,
    message: "Skill added. You can configure it before enabling it.",
  });
  assert.deepEqual(installCall, {
    guildId: "guild-1",
    skillId: "recurring-posts",
  });
  assert.deepEqual(harness.revalidated, [
    "/servers/guild-1",
    "/servers/guild-1/skills",
    "/servers/guild-1/skills/marketplace",
    "/servers/guild-1/skills/marketplace/recurring-posts",
    "/servers/guild-1/skills/recurring-posts",
  ]);
});

test("Marketplace cannot install an unavailable or differently versioned Host package", async () => {
  for (const skill of [skillDetail({ installed: false, available: false }),
    { ...skillDetail({ installed: false }), version: "1.4.0" }]) {
    const client = fakeClient({
      getSkill: async () => skill,
      installSkill: async () => assert.fail("An unreviewed runtime selection reached installation."),
    });
    const harness = createHarness({ client });
    const result = await executeInstallMarketplaceSkill(harness.marketplaceDependencies, "guild-1", "recurring-posts");
    assert.equal(result.ok, false);
    assert.equal(result.kind, "unavailable");
  }
});
