import assert from "node:assert/strict";
import test from "node:test";
import { getStreamerCard, isSection, saveSection } from "../lib/member-profile.ts";
import { cardBody, parseStreamerCard } from "../lib/member-streamer.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const card = { link: "https://twitch.tv/nova", games: "Rust", when: "Fri", about: "Hi", languages: ["en", "de"], url: "https://discord.com/channels/1/2/3" };
const parsed = {
  visible: false, ready: true, card, limits: { link: 200, games: 100, when: 100, about: 300, languages: 2 },
  languages: [{ code: "en", name: "English" }],
};
const body = { streamer: true, ...parsed };
const settings = { url: "http://bot:8081", secret: "s".repeat(32) };
const answer = (status: number, json: unknown) => (async () => new Response(JSON.stringify(json), { status })) as typeof fetch;

test("the own streamer card is checked before use", async () => {
  assert.deepEqual(parseStreamerCard(body), parsed);
  assert.equal((parseStreamerCard({ ...body, card: { ...card, url: "https://evil.example" } }) as typeof parsed).card.url, null);
  assert.equal(parseStreamerCard({ streamer: false, visible: false }), "none");
  for (const bad of [null, {}, { ...body, limits: {} }, { ...body, card: { link: 1 } }]) assert.equal(parseStreamerCard(bad), null);
  assert.deepEqual(await getStreamerCard("t", settings, answer(200, { streamer: false })), { state: "none" });
});

test("a card is sent trimmed, with each language once", () => {
  assert.deepEqual(cardBody({ link: " https://twitch.tv/nova ", games: "Rust ", when: "Fri", about: "Hi", languages: ["de", "de"] }),
    { link: "https://twitch.tv/nova", games: "Rust", when: "Fri", about: "Hi", languages: ["de"] });
});

test("the page and its two changes are open, and the bot's reasons reach the browser", async () => {
  assert.ok(isSection("streamer-card") && isSection("streamer-card-visible"));
  assert.deepEqual(await saveSection("streamer-card", "{}", "t", settings, answer(400, { code: "link" })), { ok: false, code: "link" });
  assert.equal(publicSiteDecision("GET", "/me/streamer", true), "not-found");
  assert.equal(publicSiteDecision("GET", "/me/streamer", true, true), "allow");
  assert.equal(publicSiteDecision("PUT", "/api/me/streamer-card", true, true), "allow");
});
