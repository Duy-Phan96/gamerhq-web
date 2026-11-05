// Disposable paired-container acceptance with a synthetic Host Runtime fixture.
import assert from "node:assert/strict";

const base = process.env.GAMERHQ_HOST_API_URL;
const secret = process.env.GAMERHQ_HOST_API_SECRET;
if (process.env.GAMERHQ_WEB_CI_FIXTURE !== "true" || !secret || !["http://gamerhq-staging:8080", "http://127.0.0.1:8080"].includes(base)) {
  throw new Error("The paired smoke requires the disposable CI fixture.");
}
const prefix = "/api/v1/servers/";
const skill = guild => `${prefix}${guild}/skills/web-fixture`;

async function call(path, { guild = 123, actor = 50, method = "GET", body, status = 200 } = {}) {
  const response = await fetch(base + path, {
    method, body: body === undefined ? undefined : JSON.stringify(body),
    headers: { authorization: `Bearer ${secret}`, "content-type": "application/json",
      "x-gamerhq-authorized-guild-ids": String(guild), "x-gamerhq-actor-id": String(actor) },
    redirect: "error", signal: AbortSignal.timeout(5000),
  });
  assert.equal(response.status, status, `${method} ${path}`);
  return response.json();
}

const endpoint = skill(123);
const management = (guild, op) => `${skill(guild)}/management/web-fixture.${op}.v1`;
assert.deepEqual((await call("/api/v1/me/servers")).servers.map(server => server.id), ["123"]);
assert.equal((await call(endpoint)).state.installed, false);
const unavailable = `${prefix}123/skills/missing-fixture`;
assert.equal((await call(unavailable)).state.available, false);
await call(unavailable + "/install", { method: "POST", status: 404 });
await call(skill(456) + "/install", { method: "POST", status: 403 });
await call(endpoint + "/install", { method: "POST", actor: 90, status: 403 });
assert.equal((await call(endpoint + "/install", { method: "POST" })).state.enabled, false);
assert.equal((await call(endpoint + "/install", { method: "POST" })).state.installed, true);
assert.equal((await call(skill(456), { guild: 456, actor: 60 })).state.installed, false);
assert.equal((await call(endpoint + "/management-schema")).schema.document.expectedRevisionKey, "expectedRevision");
await call(endpoint + "/enabled", { method: "PUT", body: { enabled: true }, status: 400 });
const payload = { expectedRevision: 0, config: { label: "isolated fixture" } };
await call(management(123, "write"), { method: "POST", body: { payload }, actor: 90, status: 403 });
assert.equal((await call(management(123, "write"), { method: "POST", body: { payload } })).revision, 1);
await call(management(123, "write"), { method: "POST", body: { payload }, status: 409 });
assert.equal((await call(endpoint + "/enabled", { method: "PUT", body: { enabled: true } })).state.healthy, true);
await call(endpoint + "/enabled", { method: "PUT", body: { enabled: false }, actor: 90, status: 403 });
assert.equal((await call(endpoint + "/enabled", { method: "PUT", body: { enabled: false } })).state.enabled, false);
await call(skill(456) + "/install", { method: "POST", guild: 456, actor: 60 });
const other = await call(management(456, "read"), { method: "POST", guild: 456, actor: 60, body: { payload: {} } });
assert.deepEqual(other, { config: { label: "" }, revision: 0 });
console.log("Private Host Runtime lifecycle and tenant isolation: PASS");
