import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_DISCORD_API_TIMEOUT_MS,
  DiscordApiUnavailableError,
  MAX_DISCORD_API_TIMEOUT_MS,
  MIN_DISCORD_API_TIMEOUT_MS,
  discordApiFetch,
  resolveDiscordApiTimeoutMs,
} from "../lib/auth/discord-api.ts";
import {
  DiscordSessionExpiredError,
  listManageableDiscordGuildIds,
} from "../lib/auth/discord-guilds.ts";
import type { GamerHQSession } from "../lib/auth/session.ts";

const SESSION: GamerHQSession = {
  user: {
    id: "user-1",
    username: "tester",
    globalName: "Test User",
    avatar: null,
  },
  discord: {
    accessToken: "synthetic-access-token",
    refreshToken: null,
    tokenType: "Bearer",
    scope: "identify guilds",
    expiresAt: Date.now() + 60_000,
  },
};

test("Discord API timeout policy has a bounded safe default", () => {
  assert.equal(
    resolveDiscordApiTimeoutMs(undefined),
    DEFAULT_DISCORD_API_TIMEOUT_MS,
  );
  assert.equal(resolveDiscordApiTimeoutMs(" 5000 "), 5_000);
  assert.equal(
    resolveDiscordApiTimeoutMs(String(MIN_DISCORD_API_TIMEOUT_MS)),
    MIN_DISCORD_API_TIMEOUT_MS,
  );
  assert.equal(
    resolveDiscordApiTimeoutMs(String(MAX_DISCORD_API_TIMEOUT_MS)),
    MAX_DISCORD_API_TIMEOUT_MS,
  );

  for (const invalid of [
    "0",
    "999",
    "30001",
    "2.5",
    "ten-seconds",
    "-1000",
  ]) {
    assert.throws(() => resolveDiscordApiTimeoutMs(invalid));
  }
});

test("Discord API requests are no-store and receive an abort signal", async () => {
  let observedInit: RequestInit | undefined;
  const observingFetch: typeof fetch = async (_input, init) => {
    observedInit = init;
    return Response.json({ ok: true });
  };

  const response = await discordApiFetch(
    "https://discord.example.test/api",
    { headers: { accept: "application/json" } },
    { fetchImpl: observingFetch, timeoutMs: 1_000 },
  );

  assert.equal(response.status, 200);
  assert.equal(observedInit?.cache, "no-store");
  assert.ok(observedInit?.signal instanceof AbortSignal);
  assert.equal(observedInit?.headers instanceof Headers, false);
});

test("Discord transport failures become stable user-safe errors", async () => {
  const failingFetch: typeof fetch = async () => {
    throw new TypeError("connect ECONNREFUSED 10.0.0.8:443");
  };

  await assert.rejects(
    discordApiFetch(
      "https://discord.example.test/api",
      {},
      { fetchImpl: failingFetch, timeoutMs: 1_000 },
    ),
    (error: unknown) => {
      assert.ok(error instanceof DiscordApiUnavailableError);
      assert.equal(error.message, "Discord is temporarily unavailable.");
      assert.doesNotMatch(error.message, /ECONNREFUSED|10\.0\.0\.8/);
      return true;
    },
  );
});

test("manageable guild lookup keeps authorization filtering", async () => {
  const guildFetch: typeof fetch = async () =>
    Response.json([
      { id: "owner", name: "Owner", owner: true, permissions: "0" },
      { id: "admin", name: "Admin", permissions: "8" },
      { id: "manager", name: "Manager", permissions: "32" },
      { id: "member", name: "Member", permissions: "16" },
    ]);

  const guildIds = await listManageableDiscordGuildIds(SESSION, {
    fetchImpl: guildFetch,
    timeoutMs: 1_000,
  });

  assert.deepEqual(guildIds, ["owner", "admin", "manager"]);
});

test("Discord guild HTTP 401 preserves the expired-session flow", async () => {
  const unauthorizedFetch: typeof fetch = async () =>
    new Response(null, { status: 401 });

  await assert.rejects(
    listManageableDiscordGuildIds(SESSION, {
      fetchImpl: unauthorizedFetch,
      timeoutMs: 1_000,
    }),
    DiscordSessionExpiredError,
  );
});

test("Discord guild network failures remain user-safe", async () => {
  const failingFetch: typeof fetch = async () => {
    throw new Error("socket detail that must not escape");
  };

  await assert.rejects(
    listManageableDiscordGuildIds(SESSION, {
      fetchImpl: failingFetch,
      timeoutMs: 1_000,
    }),
    (error: unknown) => {
      assert.ok(error instanceof DiscordApiUnavailableError);
      assert.doesNotMatch(error.message, /socket detail/);
      return true;
    },
  );
});
