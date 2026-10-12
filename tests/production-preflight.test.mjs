import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_DISCORD_API_TIMEOUT_MS,
  DEFAULT_HOST_API_TIMEOUT_MS,
  MAX_DISCORD_API_TIMEOUT_MS,
  MAX_HOST_API_TIMEOUT_MS,
  MIN_DISCORD_API_TIMEOUT_MS,
  MIN_HOST_API_TIMEOUT_MS,
  ProductionPreflightError,
  probeHostApi,
  resolveDiscordApiTimeoutMs,
  resolveHostApiTimeoutMs,
  runProductionPreflight,
  validateProductionEnvironment,
} from "../scripts/production-preflight.mjs";

function validEnvironment(overrides = {}) {
  return {
    NODE_ENV: "production",
    DISCORD_CLIENT_ID: "123456789012345678",
    DISCORD_CLIENT_SECRET: "discord-ci-secret",
    DISCORD_REDIRECT_URI:
      "https://dashboard.example.test/api/auth/discord/callback",
    DISCORD_API_TIMEOUT_MS: "5000",
    SESSION_SECRET: "session-secret-with-at-least-thirty-two-characters",
    GAMERHQ_HOST_API_URL: "http://gamerhq:8080",
    GAMERHQ_HOST_API_SECRET:
      "host-service-secret-with-at-least-thirty-two-characters",
    GAMERHQ_HOST_API_TIMEOUT_MS: "5000",
    GAMERHQ_WEB_VERSION: "test-candidate-sha",
    ...overrides,
  };
}

function assertPreflightCode(action, expectedCode) {
  assert.throws(action, (error) => {
    assert.ok(error instanceof ProductionPreflightError);
    assert.equal(error.code, expectedCode);
    return true;
  });
}

test("valid production environment resolves safe runtime configuration", () => {
  const configuration = validateProductionEnvironment(validEnvironment());

  assert.equal(configuration.discordApiTimeoutMs, 5_000);
  assert.equal(configuration.hostApiUrl, "http://gamerhq:8080");
  assert.equal(configuration.hostApiTimeoutMs, 5_000);
  assert.equal(configuration.webVersion, "test-candidate-sha");
});

test("production preflight rejects non-production and incomplete environments", () => {
  assertPreflightCode(
    () => validateProductionEnvironment(validEnvironment({ NODE_ENV: "test" })),
    "invalid_node_environment",
  );
  assertPreflightCode(
    () =>
      validateProductionEnvironment(
        validEnvironment({ DISCORD_CLIENT_SECRET: "" }),
      ),
    "missing_environment",
  );
});

test("Discord production callback must be exact HTTPS callback URL", () => {
  for (const redirect of [
    "http://dashboard.example.test/api/auth/discord/callback",
    "https://dashboard.example.test/api/auth/discord/callback/",
    "https://dashboard.example.test/api/auth/discord/callback?next=/dashboard",
    "https://user:password@dashboard.example.test/api/auth/discord/callback",
  ]) {
    assertPreflightCode(
      () =>
        validateProductionEnvironment(
          validEnvironment({ DISCORD_REDIRECT_URI: redirect }),
        ),
      "invalid_discord_redirect",
    );
  }
});

test("Discord timeout policy is bounded and deterministic", () => {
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

  for (const invalid of ["0", "999", "30001", "2.5", "ten", "-1"]) {
    assertPreflightCode(
      () => resolveDiscordApiTimeoutMs(invalid),
      "invalid_discord_timeout",
    );
  }
});

test("supported container topology rejects Host loopback and pathful URLs", () => {
  for (const hostApiUrl of [
    "http://127.0.0.1:8080",
    "http://localhost:8080",
    "http://[::1]:8080",
  ]) {
    assertPreflightCode(
      () =>
        validateProductionEnvironment(
          validEnvironment({ GAMERHQ_HOST_API_URL: hostApiUrl }),
        ),
      "host_api_loopback",
    );
  }

  assertPreflightCode(
    () =>
      validateProductionEnvironment(
        validEnvironment({ GAMERHQ_HOST_API_URL: "http://gamerhq:8080/api" }),
      ),
    "invalid_host_api_url",
  );
});

test("weak secrets and placeholder release identities fail closed", () => {
  assertPreflightCode(
    () =>
      validateProductionEnvironment(
        validEnvironment({ SESSION_SECRET: "too-short" }),
      ),
    "weak_session_secret",
  );
  assertPreflightCode(
    () =>
      validateProductionEnvironment(
        validEnvironment({ GAMERHQ_HOST_API_SECRET: "too-short" }),
      ),
    "weak_host_api_secret",
  );
  assertPreflightCode(
    () =>
      validateProductionEnvironment(
        validEnvironment({ GAMERHQ_WEB_VERSION: "unversioned" }),
      ),
    "placeholder_release_identity",
  );
});

test("Host timeout policy is bounded and deterministic", () => {
  assert.equal(resolveHostApiTimeoutMs(undefined), DEFAULT_HOST_API_TIMEOUT_MS);
  assert.equal(resolveHostApiTimeoutMs(" 5000 "), 5_000);
  assert.equal(
    resolveHostApiTimeoutMs(String(MIN_HOST_API_TIMEOUT_MS)),
    MIN_HOST_API_TIMEOUT_MS,
  );
  assert.equal(
    resolveHostApiTimeoutMs(String(MAX_HOST_API_TIMEOUT_MS)),
    MAX_HOST_API_TIMEOUT_MS,
  );

  for (const invalid of ["0", "999", "30001", "2.5", "ten", "-1"]) {
    assertPreflightCode(
      () => resolveHostApiTimeoutMs(invalid),
      "invalid_host_timeout",
    );
  }
});

test("Host probe proves invalid-secret rejection and authenticated empty scope", async () => {
  const configuration = validateProductionEnvironment(validEnvironment());
  const calls = [];
  const fetchImpl = async (input, init) => {
    const headers = new Headers(init?.headers);
    calls.push({ input: String(input), init, headers });

    if (calls.length === 1) {
      return new Response(JSON.stringify({ code: "service_unauthorized" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ servers: [] }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };

  await probeHostApi(configuration, fetchImpl);

  assert.equal(calls.length, 2);
  assert.match(calls[0].input, /\/api\/v1\/me\/servers$/);
  assert.notEqual(
    calls[0].headers.get("authorization"),
    `Bearer ${configuration.hostApiSecret}`,
  );
  assert.equal(
    calls[1].headers.get("authorization"),
    `Bearer ${configuration.hostApiSecret}`,
  );
  assert.equal(calls[1].headers.get("x-gamerhq-authorized-guild-ids"), "");
  assert.equal(calls[1].init.redirect, "error");
  assert.equal(calls[1].init.cache, "no-store");
});

test("Host probe fails when invalid authentication is accepted", async () => {
  const configuration = validateProductionEnvironment(validEnvironment());
  const fetchImpl = async () =>
    new Response(JSON.stringify({ servers: [] }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });

  await assert.rejects(
    probeHostApi(configuration, fetchImpl),
    (error) => {
      assert.ok(error instanceof ProductionPreflightError);
      assert.equal(error.code, "host_auth_boundary_failed");
      return true;
    },
  );
});

test("Host probe fails when empty authorization scope returns server data", async () => {
  const configuration = validateProductionEnvironment(validEnvironment());
  let requestNumber = 0;
  const fetchImpl = async () => {
    requestNumber += 1;
    return requestNumber === 1
      ? new Response(null, { status: 401 })
      : new Response(JSON.stringify({ servers: [{ id: "123" }] }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
  };

  await assert.rejects(
    probeHostApi(configuration, fetchImpl),
    (error) => {
      assert.ok(error instanceof ProductionPreflightError);
      assert.equal(error.code, "host_authorization_scope_failed");
      return true;
    },
  );
});

test("transport failures remain user-safe and do not echo secrets", async () => {
  const configuration = validateProductionEnvironment(validEnvironment());
  const fetchImpl = async () => {
    throw new TypeError(
      `ECONNREFUSED 10.0.0.2:8080 ${configuration.hostApiSecret}`,
    );
  };

  await assert.rejects(
    probeHostApi(configuration, fetchImpl),
    (error) => {
      assert.ok(error instanceof ProductionPreflightError);
      assert.equal(error.code, "host_unavailable");
      assert.doesNotMatch(error.message, /ECONNREFUSED|10\.0\.0\.2/);
      assert.doesNotMatch(error.message, new RegExp(configuration.hostApiSecret));
      return true;
    },
  );
});

test("runner emits only safe success evidence", async () => {
  const lines = [];
  let requestNumber = 0;
  const fetchImpl = async () => {
    requestNumber += 1;
    return requestNumber === 1
      ? new Response(null, { status: 401 })
      : new Response(JSON.stringify({ servers: [] }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
  };
  const environment = validEnvironment();

  await runProductionPreflight({
    environment,
    fetchImpl,
    writeLine: (line) => lines.push(line),
  });

  const output = lines.join("\n");
  assert.match(output, /Production preflight: PASS/);
  assert.match(output, /Release identity: test-candidate-sha/);
  assert.doesNotMatch(output, new RegExp(environment.SESSION_SECRET));
  assert.doesNotMatch(output, new RegExp(environment.GAMERHQ_HOST_API_SECRET));
  assert.doesNotMatch(output, new RegExp(environment.DISCORD_CLIENT_SECRET));
});
