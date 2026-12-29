import assert from "node:assert/strict";
import test from "node:test";
import { parseStreamers, type Streamer } from "../lib/public-data.ts";
import { withStreamerPages } from "../lib/streamer-pages.ts";

const streamer = (name: string, link: string, platform = "Twitch"): Streamer => ({ name, link, platform, games: "", when: "", about: "", languages: [] });
const slugs = (...streamers: Streamer[]) => withStreamerPages(streamers).map(({ slug }) => slug);

test("the channel is the address, so a new server name keeps the link", () => {
  assert.deepEqual(slugs(streamer("Nova", "https://www.twitch.tv/Nova_Plays")), ["nova-plays"]);
  assert.deepEqual(slugs(streamer("Nova 🎮", "https://www.twitch.tv/Nova_Plays")), ["nova-plays"]);
  assert.deepEqual(slugs(streamer("Kim", "https://youtube.com/@KimLive", "YouTube")), ["kimlive"]);
  assert.deepEqual(slugs(streamer("Kim", "https://youtube.com/c/KimLive/videos", "YouTube")), ["kimlive"]);
});

test("without a channel name the server name counts", () => {
  assert.deepEqual(slugs(streamer("Mäx", "https://youtube.com/channel/UC123abc", "YouTube")), ["max"]);
  assert.deepEqual(slugs(streamer("🎮", "https://www.twitch.tv/", "Twitch")), ["streamer"]);
  assert.deepEqual(slugs(streamer("Kim", "https://www.tiktok.com/%E0%A4%A", "TikTok")), ["e0-a4-a"]);
});

test("every address is unique and none hides the application page", () => {
  assert.deepEqual(slugs(
    streamer("A", "https://twitch.tv/nova"), streamer("B", "https://kick.com/nova", "Kick"), streamer("C", "https://twitch.tv/nova"),
    streamer("D", "https://twitch.tv/nova"), streamer("E", "https://twitch.tv/apply"),
  ), ["nova", "nova-kick", "nova-twitch", "nova-twitch-2", "apply-twitch"]);
});

test("the next events of a streamer are optional and only valid ones count", () => {
  const card = { name: "Nova", link: "https://twitch.tv/nova", games: "", when: "", about: "", languages: [] };
  assert.equal(parseStreamers({ streamers: [card] })?.[0].events, undefined);
  const events = [{ title: "Raid", startsAt: "2027-01-08T19:00:00Z", event: "secret" }, { title: "No date" }, null];
  assert.deepEqual(parseStreamers({ streamers: [{ ...card, events }] })?.[0].events, [{ title: "Raid", startsAt: "2027-01-08T19:00:00Z" }]);
});
