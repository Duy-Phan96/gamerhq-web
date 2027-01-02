// Made-up answers of the bot's public API, so the browser check can open every page without a bot.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const library = JSON.parse(readFileSync(new URL("../lib/game-library.json", import.meta.url), "utf8"));
const cover = readFileSync(new URL("../app/apple-icon.png", import.meta.url));
const games = library.map(({ name, tags }, index) => ({ id: String(index + 1), name, tags, selected: index < 4, url: "https://discord.com/channels/1/2" }));
const at = (hours) => new Date(Date.now() + hours * 3_600_000).toISOString();
// Long names on purpose: they are what breaks a narrow page.
const NAMES = ["Nova", "xX_TheVeryLongGamerNameOf2026_Xx", "Mäx 🎮", "Kim", "Donaudampfschifffahrtsgesellschaft"];
const POPULAR = ["Minecraft", "Overwatch 2", "League of Legends", "Valorant", "Counter-Strike 2", "Fortnite", "Grand Theft Auto V", "Apex Legends", "Rocket League", "Valheim", "Rust", "Dead by Daylight", "Phasmophobia", "Lethal Company"];
const LONG = "Looking for relaxed people who like co-op games in the evening and do not mind a wipe or two.";

const events = Array.from({ length: 6 }, (_, i) => ({
  title: i % 2 ? "Friday Night Rocket League Championship Qualifier" : "Monday Chill Lounge",
  game: games[i].name, startsAt: at(20 + i * 30), players: i * 5, capacity: 25, recurring: i % 2 === 0, official: i < 2, streamer: i === 3, minutes: 120, repeat: i % 2 === 0 ? { weekdays: [0], timezone: "Europe/Berlin", lastDate: null } : null, languages: [["en"], ["en", "de"], [], ["vi"]][i % 4],
}));
const pastEvents = [["Monday Chill Lounge", 0, -20, 9], ["Friday Night Rocket League Championship Qualifier", 1, -90, 12], ["Co-op Evening", 2, -140, 5],
  ["Monday Chill Lounge", 0, -188, 7], ["Community Game Night", null, -260, 14], ["Monday Chill Lounge", 0, -356, 8]].map(([title, game, hours, players]) => ({
  title, game: game === null ? null : games[game].name, startsAt: at(hours), players, capacity: 25, recurring: title.startsWith("Monday"), official: true, streamer: false, languages: ["en"],
}));
const cards = NAMES.map((name, i) => ({
  id: String(i + 1), name, rank: "Gold III", games: games.slice(i, i + 6).map((game) => game.name), platforms: ["PC", "PlayStation 5"],
  lookingFor: LONG, now: i < 2 ? { game: games[1].name, until: at(2) } : null,
}));
const choices = (...labels) => labels.map((label, i) => ({ key: label.toLowerCase(), label, selected: i === 0 }));
const achievements = Array.from({ length: 24 }, (_, i) => ({
  name: `Achievement with a longer name ${i + 1}`, unlockedAt: i % 4 === 0 ? at(-i * 24) : null, description: "Finish ten events with the community.", category: ["Voice", "Events", "Community"][i % 3],
  unlocked: i % 4 === 0, kind: i % 8 === 0 ? "hidden" : "standard", percent: i * 1.7, times: i % 4 === 0 ? 2 : 0, progress: { current: i, target: 25 },
}));
// Every picture once: a few locked ones, with and without a count.
const pictures = readFileSync(new URL("../lib/achievement-pictures.ts", import.meta.url), "utf8").split("] as const")[0].match(/"[a-z-]+"/g)
  .map((key) => key.slice(1, -1).split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" "));
achievements.push(...pictures.map((name, i) => ({
  name, description: name === "Voice Regular" ? "Spend 25 active hours in voice with other members." : "What it takes to get it.", category: "General",
  unlocked: i % 5 !== 1 && name !== "Voice Regular", times: 1, progress: name === "Voice Regular" ? { current: 400, target: 1500 } : null,
})));

const ANSWERS = {
  // Numbers for the order of the list. No page may show them.
  games: { games: library.map((game, i) => ({ ...game, id: games[i].id, ...(POPULAR.includes(game.name) && { players: 9040 - POPULAR.indexOf(game.name) * 2 }) })) },
  events: { available: true, events },
  "past-events": { available: true, days: 60, events: pastEvents },
  leaderboard: { entries: NAMES.map((name, i) => ({ name, rank: "Gold III", level: 13 - i, totalXp: 1_239_200 - i })) },
  news: { news: Array.from({ length: 4 }, (_, i) => ({
    id: `release-1.0.0-rc${60 - i}`, title: i % 2 ? "🎉 Friday Night Rocket League Championship Qualifier: sign up now" : "🎮 GamerHQ update", publishedAt: at(-30 - i * 100), editedAt: null,
    text: `${LONG}\n\n❓ **Own FAQ channel**\nRead **#faq** first, or \`#guide\`.\n\n- One thing\n- [Vote for us](https://gamerhq.app/vote)\n\nMore at https://gamerhq.app/a-very-long-address-without-any-break-in-it-at-all-to-test`,
  })) },
  pulse: { days: 7, voiceHours: 1236, achievements: 1, events: null, games: games.slice(0, 5).map(({ name }, i) => ({ name, players: 17 - i * 4 })) },
  achievements: {
    total: 60, hidden: 24, discovered: 3,
    discoveries: [
      { name: "A hidden achievement with a longer name", xp: 100, percent: 0.4 },
      { name: "Paper Crown", xp: 25, percent: 3.4 },
      { name: "Second Moon", xp: 25, percent: 12 },
    ],
    achievements: pictures.slice(0, 14).map((name, i) => ({ name, description: "Finish ten events with the community.", category: ["Voice", "Events", "Community", "Appreciation"][i % 4], xp: i % 4 === 3 ? 0 : 50 + i * 10, percent: i * 6.3 })),
  },
  streamers: { streamers: NAMES.map((name, i) => ({ name, link: `https://www.twitch.tv/example${i}`, events: i ? [] : events.slice(3, 4).map(({ title, startsAt }) => ({ title, startsAt })), links: ["https://www.twitch.tv/example" + i, ...(i ? [] : ["https://www.youtube.com/@example", "https://www.instagram.com/example", "https://www.tiktok.com/@example", "https://discord.gg/example"])].map((url) => ({ url })), nextStreams: i ? [] : [{ startsAt: at(26), endsAt: null, title: "Valheim with the community" }, { startsAt: at(74), endsAt: at(77), title: null }], games: "Rust, Valheim, Minecraft", when: "Friday and Saturday, 8 PM Berlin", about: LONG, languages: ["de", "en"] })) },
  me: {
    member: true, level: 13, totalXp: 2970, levelXp: 120, levelXpNeeded: 400, rank: { name: "Gold III" }, nextRank: { name: "Gold II", level: 15 },
    sources: [{ label: "🎙️ Voice", xp: 1800 }, { label: "💬 Messages", xp: 1170 }], achievements: [{ name: "First steps", times: 1 }],
  },
  "me/profile": {
    name: NAMES[1], leaderboard: true, games,
    texts: { about: { value: LONG, limit: 400 }, interests: { value: "Climbing", limit: 200 }, lookingFor: { value: LONG, limit: 200 } },
    groups: [
      { id: "platforms", single: false, options: choices("PC", "PlayStation 5", "Xbox Series X", "Nintendo Switch", "Mobile") },
      { id: "hobbies", single: false, options: choices("Music", "Films and series", "Photography") },
      { id: "notifications", single: false, options: choices("Events", "Free games", "Server news") },
      { id: "age", single: true, options: choices("18-24", "25-34") },
      { id: "gender", single: true, options: choices("Female", "Male", "Other") },
    ],
  },
  "me/events": {
    available: true, reminders: true,
    sessions: events.map((event, i) => ({
      ...event, event: `e${i}`, start: Math.floor(Date.parse(event.startsAt) / 1000), description: LONG, public: true, paused: i === 4,
      host: i === 5, member: i < 2, joined: i < 2, needsApplication: i === 3,
      url: i % 2 ? null : "https://discord.com/channels/1/2/3", hosts: NAMES.slice(0, 1 + i % 3), playerNames: NAMES.slice(0, i),
    })),
    invitations: [{ event: "e2", revision: 1, title: events[2].title, needsApplication: false }],
  },
  "me/invite": { available: true, url: null, joined: 0, stayed: 0, open: 0 },
  "me/messages": { messages: ["new-events", "giveaways", "gaming-news", "gaming-deals", "let-follow"].map((key) => ({ key, on: false })) },
  "me/requests": {
    eventRequests: true, applications: [
      { position: "MODERATOR_APPLICATION", label: "Moderator", question: "How would you help or resolve a conflict?" },
      { position: "EVENT_MANAGER_APPLICATION", label: "Event Manager", question: "What kind of events would you organize?" },
      { position: "COMMENTATOR_APPLICATION", label: "Commentator", question: "Which games would you like to cast?" },
      { position: "STREAMER_APPLICATION", label: "Streamer", question: "Where do you stream?" }],
    tickets: [{ type: "SUPPORT", subject: "A longer subject for a private support ticket", status: "OPEN", createdAt: at(-30), url: "https://discord.com/channels/1/3" }],
    suggestions: [{ title: "More co-op evenings", status: "REVIEWING", createdAt: at(-90) }],
  },
  "me/achievements": { total: 58, earned: 33, hidden: 6, achievements },
  "me/dailies": {
    resetAt: at(9), bonus: { xp: 10, done: false },
    tasks: [
      { key: "react", label: "React to a post", value: 1, goal: 1, unit: "", done: true, xp: 10 },
      { key: "messages", label: "Write 2 messages", value: 1, goal: 2, unit: "", done: false, xp: 10 },
      { key: "hobbies", label: "Post something in #hobbies", value: 0, goal: 1, unit: "", done: false, xp: 10 },
      { key: "voice", label: "Spend 30 minutes in voice", value: 12, goal: 30, unit: "min", done: false, xp: 10 },
    ],
  },
  "me/streamer-card": {
    streamer: true, visible: false, ready: true, card: null, limits: { link: 200, games: 100, when: 100, about: 300, languages: 2 },
    languages: [{ code: "en", name: "English" }, { code: "de", name: "German" }],
  },
  "me/legends": {
    rank: { name: "Legend", level: 100 }, level: 13, place: 2,
    entries: Array.from({ length: 100 }, (_, i) => ({ place: i + 1, name: i === 3 ? null : NAMES[i % NAMES.length], level: 200 - i, isMe: i === 1 })),
  },
  "me/xp-history?page=0": { page: 0, more: true, entries: Array.from({ length: 10 }, (_, i) => ({ at: at(-i * 7), source: i % 3 ? "🎙️ Voice" : "🎉 Finishing an event", xp: i % 3 ? 5 : 75 })) },
  "me/xp-history?page=1": { page: 1, more: false, entries: [{ at: at(-90), source: "💬 Chat", xp: 1 }] },
  "me/members": { visible: true, own: "1", alerts: true, steam: { discord: true }, looking: null, games: games.slice(0, 4).map(({ id, name }, i) => ({ id, name, discord: i < 2 })), cards },
};
ANSWERS.applications = { applications: ANSWERS["me/requests"].applications };
for (const card of cards) {
  ANSWERS[`me/members/${card.id}`] = {
    ...card, about: LONG, interests: "Climbing", since: at(-9000), level: 13, url: "https://discord.com/channels/1/2/3", achievements: [{ name: "Voice Rookie", times: 2 }, { name: "Paper Crown", times: 1 }],
  };
}

/** Takes a streamer application with exactly the fields that the bot expects. */
function apply({ kind, fields }) {
  const names = ["position", "motivation", "contribution"];
  if (kind !== "application" || Object.keys(fields).length !== 3 || !names.every((name) => fields[name])) return undefined;
  const type = ANSWERS["me/requests"].applications.find(({ position }) => position === fields.position)?.label;
  if (!type || Math.max(fields.motivation.length, fields.contribution.length) > 250) return undefined;
  const url = "https://discord.com/channels/1/4";
  ANSWERS["me/requests"].tickets.unshift({ type: `${type} Application`, subject: `${type} Application`, status: "OPEN", createdAt: at(0), url });
  return { saved: true, existing: false, url };
}
/** Like the bot: every field, and showing the card is a separate choice. */
function saveCard(card) {
  if (Object.keys(card).sort().join() !== "about,games,languages,link,when" || !card.link.startsWith("https://") || !card.languages.length) return undefined;
  const url = "https://discord.com/channels/1/5/6";
  ANSWERS["me/streamer-card"].card = { ...card, url };
  return { saved: true, url };
}
function showCard({ visible }) {
  ANSWERS["me/streamer-card"].visible = visible;
  return { saved: true };
}
/** Like the bot: adds the person to the server, which needs at least one known game. */
function join({ games: ids }, signedIn) {
  if (!signedIn || !ids.length || !ids.every((id) => games.some((game) => game.id === id))) return undefined;
  return { joined: true, existing: false, games: "saved", url: "https://discord.com/channels/1/2" };
}
function pickGames({ add, remove }) {
  for (const game of ANSWERS["me/profile"].games) game.selected = add.includes(game.id) || (game.selected && !remove.includes(game.id));
  return { saved: true };
}
function switchMessage({ key, on }) {
  const found = ANSWERS["me/messages"].messages.find((item) => item.key === key);
  if (!found || typeof on !== "boolean") return undefined;
  found.on = on;
  return { saved: true };
}
function createInvite() {
  return Object.assign(ANSWERS["me/invite"], { url: "https://discord.gg/aB3xYz9", joined: 4, stayed: 2, open: 1 });
}
function remind({ on }) {
  ANSWERS["me/events"].reminders = on;
  return { saved: true };
}
/** Like the bot: an application without membership needs a Discord sign-in or an email address. */
function applyAsGuest({ position, motivation, contribution, email }, signedIn) {
  return ANSWERS.applications.applications.some((open) => open.position === position) && motivation && contribution && (email || signedIn)
    ? { saved: true } : undefined;
}
const STEAM_GAMES = ["Shift at Midnight", "Shift Happens", "Night Shift"].map((name, i) => ({ id: `steam:${100 + i}`, name, url: `https://store.steampowered.com/app/${100 + i}` }));
/** Starts or ends the own player search, with exactly the fields that the bot expects. */
function look({ game, hours, discord, informed, ...rest }) {
  const { games: own, cards: all } = ANSWERS["me/members"];
  const steam = STEAM_GAMES.find(({ id }) => id === game);
  const picked = steam ? { ...steam, discord: true } : own.find(({ id }) => id === game);
  if (steam && informed) return undefined;
  if (Object.keys(rest).length || (game !== null && !picked) || (discord && !picked?.discord) || ![undefined, true].includes(informed)) return undefined;
  all[0].now = picked ? { game: picked.name, until: at(hours), ...(steam && { url: steam.url }) } : null;
  return { saved: true };
}
const setAlerts = ({ token, on, language, platform }) => (token && typeof on === "boolean" && language && platform === "android" ? { saved: true } : undefined);

const CHANGES = {
  "me/looking": look, "me/looking-alerts": setAlerts,
  applications: applyAsGuest, join,
  "me/games": pickGames, "me/messages": switchMessage, "me/reminders": remind, "me/invite": createInvite,
  "me/streamer-card": saveCard, "me/streamer-card-visible": showCard, "me/requests": apply };

const SLOW = { "me/achievements": 700, "me/events": 400 };

/** Starts on a free local port and returns its address. */
export async function startBot() {
  const server = createServer(async (request, response) => {
    if (request.url.startsWith("/covers/")) return response.writeHead(200, { "Content-Type": "image/png" }).end(cover);
    const section = request.url.replace("/public/v1/", "");
    // The real bot needs a moment for signed-in members, and not every answer takes as long.
    if (section.startsWith("me")) await new Promise((resolve) => setTimeout(resolve, SLOW[section] ?? 100));
    let answer = request.method === "GET" ? ANSWERS[section] : undefined;
    const month = /^me\/month\?month=(\d{4}-\d{2})$/.exec(section)?.[1];
    if (month) answer = { month, voiceMinutes: 1240, events: 3, xp: 4200 };
    const typed = new URL(request.url, "http://bot").searchParams.get("search");
    if (section.startsWith("me/steam-games?")) answer = { games: STEAM_GAMES.filter(({ name }) => name.toLowerCase().includes(typed.toLowerCase())) };
    if (request.method === "PUT") {
      let text = "";
      for await (const part of request) text += part;
      answer = CHANGES[section]?.(JSON.parse(text), Boolean(request.headers["x-discord-access-token"]));
    }
    response.writeHead(answer ? 200 : 404, { "Content-Type": "application/json" });
    response.end(JSON.stringify(answer ?? { code: "gone" }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
