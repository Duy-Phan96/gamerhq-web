import assert from "node:assert/strict";
import { test } from "node:test";
import {
  safeEqual,
  sealJson,
  sha256Base64Url,
  unsealJson,
} from "../lib/auth/crypto.ts";
import { canManageGuild } from "../lib/auth/guild-permissions.ts";
import { safeReturnToPath } from "../lib/auth/return-path.ts";

const SESSION_SECRET = "test-session-secret-that-is-at-least-32-characters";

test("safeReturnToPath preserves local application paths", () => {
  assert.equal(safeReturnToPath("/servers/123"), "/servers/123");
  assert.equal(
    safeReturnToPath("/dashboard?tab=skills#installed"),
    "/dashboard?tab=skills#installed",
  );
});

test("safeReturnToPath rejects external and ambiguous redirects", () => {
  const unsafeValues = [
    null,
    "",
    "dashboard",
    "https://evil.example/path",
    "//evil.example/path",
    "/\\evil.example/path",
    "/\\/evil.example/path",
  ];

  for (const value of unsafeValues) {
    assert.equal(safeReturnToPath(value), "/dashboard");
  }
});

test("canManageGuild accepts owners and supported Discord permissions", () => {
  assert.equal(canManageGuild({ owner: true, permissions: "0" }), true);
  assert.equal(canManageGuild({ permissions: "8" }), true);
  assert.equal(canManageGuild({ permissions: "32" }), true);
  assert.equal(canManageGuild({ permissions: "40" }), true);
});

test("canManageGuild denies unrelated or malformed permissions", () => {
  assert.equal(canManageGuild({ permissions: "0" }), false);
  assert.equal(canManageGuild({ permissions: "16" }), false);
  assert.equal(canManageGuild({ permissions: "not-a-number" }), false);
});

test("sealed sessions round-trip and reject the wrong secret", () => {
  const payload = {
    user: { id: "123", username: "tester" },
    expiresAt: 123456789,
  };
  const token = sealJson(payload, SESSION_SECRET);

  assert.deepEqual(unsealJson(token, SESSION_SECRET), payload);
  assert.equal(
    unsealJson(token, "different-session-secret-that-is-also-long-enough"),
    null,
  );
});

test("sealed sessions reject tampering and malformed tokens", () => {
  const token = sealJson({ value: "protected" }, SESSION_SECRET);
  const last = token.at(-1);
  const tampered = `${token.slice(0, -1)}${last === "A" ? "B" : "A"}`;

  assert.equal(unsealJson(tampered, SESSION_SECRET), null);
  assert.equal(unsealJson("not.a.valid.token", SESSION_SECRET), null);
});

test("session crypto enforces secret length and constant-time comparison inputs", () => {
  assert.throws(() => sealJson({ value: true }, "too-short"));
  assert.equal(safeEqual("same", "same"), true);
  assert.equal(safeEqual("same", "different"), false);
  assert.equal(safeEqual("short", "much-longer"), false);
  assert.equal(sha256Base64Url("value"), sha256Base64Url("value"));
});
