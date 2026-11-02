import assert from "node:assert/strict";
import { test } from "node:test";
import { HttpGamerHQPlatformClient } from "../lib/gamerhq-api.ts";

test("deployment history uses the scoped read-only Host endpoint", async () => {
  let path = "";
  const client = new HttpGamerHQPlatformClient("https://host.test", async (input, init) => {
    path = String(input);
    assert.equal(init?.method ?? "GET", "GET");
    return Response.json({ deployments: [{ id: "reviewed", version: "0.1.1", state: "READY" }] });
  });
  assert.equal((await client.listSkillDeployments("123", "event-manager"))[0].state, "READY");
  assert.equal(path, "https://host.test/api/v1/servers/123/skills/event-manager/deployments");
});
