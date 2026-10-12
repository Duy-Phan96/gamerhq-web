import assert from "node:assert/strict";
import test from "node:test";

import {
  GamerHQApiError,
  HttpGamerHQPlatformClient,
} from "../lib/gamerhq-api.ts";
import {
  DEFAULT_HOST_API_TIMEOUT_MS,
  MAX_HOST_API_TIMEOUT_MS,
  MIN_HOST_API_TIMEOUT_MS,
  resolveHostApiTimeoutMs,
} from "../lib/host-request-policy.ts";
import { buildWebSecurityHeaders } from "../lib/http-security.ts";

function headerMap(environment: string) {
  return new Map(
    buildWebSecurityHeaders(environment).map((header) => [
      header.key,
      header.value,
    ]),
  );
}

test("production responses include the required browser security boundary", () => {
  const headers = headerMap("production");
  const contentSecurityPolicy = headers.get("Content-Security-Policy") ?? "";

  assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(headers.get("X-Frame-Options"), "DENY");
  assert.equal(headers.get("Cross-Origin-Opener-Policy"), "same-origin");
  assert.equal(headers.get("Cross-Origin-Resource-Policy"), "same-origin");
  assert.equal(
    headers.get("Strict-Transport-Security"),
    "max-age=31536000; includeSubDomains",
  );
  assert.match(contentSecurityPolicy, /default-src 'self'/);
  assert.match(contentSecurityPolicy, /frame-ancestors 'none'/);
  assert.match(contentSecurityPolicy, /object-src 'none'/);
  assert.match(contentSecurityPolicy, /connect-src 'self'/);
  assert.match(contentSecurityPolicy, /upgrade-insecure-requests/);
  assert.doesNotMatch(contentSecurityPolicy, /unsafe-eval/);
});

test("local development avoids HTTPS-only response policy", () => {
  const headers = headerMap("development");

  assert.equal(headers.has("Content-Security-Policy"), false);
  assert.equal(headers.has("Strict-Transport-Security"), false);
  assert.equal(headers.get("X-Frame-Options"), "DENY");
  assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
});

test("Host API timeout configuration has a bounded safe default", () => {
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

  for (const invalid of [
    "0",
    "999",
    "30001",
    "2.5",
    "ten-seconds",
    "-1000",
  ]) {
    assert.throws(() => resolveHostApiTimeoutMs(invalid));
  }
});

test("Host transport timeouts become stable user-safe API errors", async () => {
  const timeoutFetch: typeof fetch = async () => {
    const error = new Error("internal timeout detail");
    error.name = "TimeoutError";
    throw error;
  };
  const client = new HttpGamerHQPlatformClient(
    "http://gamerhq:8080",
    timeoutFetch,
  );

  await assert.rejects(client.listServers(), (error: unknown) => {
    assert.ok(error instanceof GamerHQApiError);
    assert.equal(error.status, 504);
    assert.equal(error.code, "host_timeout");
    assert.equal(error.message, "The GamerHQ Host did not respond in time.");
    assert.doesNotMatch(error.message, /internal timeout detail/);
    return true;
  });
});

test("Host network failures become stable user-safe API errors", async () => {
  const failingFetch: typeof fetch = async () => {
    throw new TypeError("connect ECONNREFUSED 10.0.0.2:8080");
  };
  const client = new HttpGamerHQPlatformClient(
    "http://gamerhq:8080",
    failingFetch,
  );

  await assert.rejects(client.listServers(), (error: unknown) => {
    assert.ok(error instanceof GamerHQApiError);
    assert.equal(error.status, 503);
    assert.equal(error.code, "host_unavailable");
    assert.equal(error.message, "The GamerHQ Host is temporarily unavailable.");
    assert.doesNotMatch(error.message, /ECONNREFUSED/);
    return true;
  });
});
