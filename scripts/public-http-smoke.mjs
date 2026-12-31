// Checks the public site with the dashboard off:
// node scripts/public-http-smoke.mjs <origin> [expected invite URL, or "none" for an unsafe setting]
import assert from "node:assert/strict";

const origin = process.argv[2] ?? "http://127.0.0.1:3000";
const invite = process.argv[3] ?? "https://discord.gg/AV9S2RjrwN";
const get = (path, init) => fetch(new URL(path, origin), { redirect: "manual", ...init });

const home = await get("/");
assert.equal(home.status, 200);
assert.ok((await home.text()).includes("Find games. Find mates. Play together."));
assert.equal(home.headers.get("x-frame-options"), "DENY");
assert.ok(home.headers.get("content-security-policy"));

// Only the event box may be shown inside other websites.
for (const path of ["/event-box", "/calendar", "/event-box/embed/more", "/page-not-available"]) assert.equal((await get(path)).headers.get("x-frame-options"), "DENY", `${path} must not be embeddable.`);
const box = await get("/event-box/embed");
assert.equal(box.status, 200);
assert.equal(box.headers.get("x-frame-options"), null);
assert.match(box.headers.get("content-security-policy"), /frame-ancestors 'self' https:/);
assert.equal(box.headers.get("set-cookie"), null);

for (const path of ["/dashboard", "/servers", "/events", "/login", "/me", "/me/profile", "/me/events", "/me/requests", "/me/members", "/me/games", "/me/progress", "/api/me/games", "/api/auth/discord/start", "/support", "/nope"]) {
  const response = await get(path);
  assert.equal(response.status, 404, `${path} must not be reachable.`);
  assert.equal(response.headers.get("set-cookie"), null, `${path} must not set cookies.`);
}

for (const path of ["/robots.txt", "/sitemap.xml", "/favicon.ico"]) assert.equal((await get(path)).status, 200, `${path} is missing.`);
assert.equal(home.headers.get("x-powered-by"), null);

// Both legal pages appear together, once the operator's details are set.
const legal = await Promise.all(["/legal-notice", "/privacy"].map(async (path) => (await get(path)).status));
assert.deepEqual(legal, process.env.GAMERHQ_SMOKE_LEGAL === "true" ? [200, 200] : [404, 404]);

for (const path of ["/", "/join"]) {
  assert.equal((await get(path, { method: "POST" })).status, 405, `POST ${path} must be refused.`);
}

const join = await get("/join");
if (invite !== "none") {
  assert.equal(join.status, 307);
  assert.equal(join.headers.get("location"), invite);
  assert.equal((await get("/join/no-such-channel")).headers.get("location"), invite);
  const preview = await get("/join", { headers: { "User-Agent": "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)" } });
  assert.equal(preview.status, 200);
  assert.ok((await preview.text()).includes('property="og:title" content="Join GamerHQ on Discord"'));
} else {
  assert.equal(join.status, 200);
  assert.ok((await join.text()).includes("The invite opens soon"));
}
console.log("Public site smoke: PASS");
