// Made-up answers of the bot's public API, so the browser check can open every page without a bot.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const library = JSON.parse(readFileSync(new URL("../lib/game-library.json", import.meta.url), "utf8"));
const games = library.map(({ name, tags }, index) => ({ id: String(index + 1), name, tags, selected: index < 4, url: "https://discord.com/channels/1/2" }));
const at = (hours) => new Date(Date.now() + hours * 3_600_000).toISOString();
// Long names on purpose: they are what breaks a narrow page.
const NAMES = ["Nova", "xX_TheVeryLongGamerNameOf2026_Xx", "Mäx 🎮", "Kim", "Donaudampfschifffahrtsgesellschaft"];
const LONG = "Looking for relaxed people who like co-op games in the evening and do not mind a wipe or two.";

const events = Array.from({ length: 6 }, (_, i) => ({
  title: i % 2 ? "Friday Night Rocket League Championship Qualifier" : "Monday Chill Lounge",
  game: games[i].name, startsAt: at(20 + i * 30), players: i * 5, capacity: 25, recurring: i % 2 === 0, official: i < 2, streamer: i === 3,
}));
const cards = NAMES.map((name, i) => ({
  id: String(i + 1), name, rank: "Gold III", games: games.slice(i, i + 6).map((game) => game.name), platforms: ["PC", "PlayStation 5"],
  lookingFor: LONG, now: i < 2 ? { game: games[1].name, until: at(2) } : null,
}));
const choices = (...labels) => labels.map((label, i) => ({ key: label.toLowerCase(), label, selected: i === 0 }));
const achievements = Array.from({ length: 24 }, (_, i) => ({
  name: `Achievement with a longer name ${i + 1}`, description: "Finish ten events with the community.", category: ["Voice", "Events", "Community"][i % 3],
  unlocked: i % 4 === 0, times: i % 4 === 0 ? 2 : 0, progress: { current: i, target: 25 },
}));

const ANSWERS = {
  games: { games: library },
  events: { available: true, events },
  leaderboard: { entries: NAMES.map((name, i) => ({ name, rank: "Gold III", level: 13 - i, totalXp: 1_239_200 - i })) },
  streamers: { streamers: NAMES.map((name) => ({ name, link: "https://www.twitch.tv/example", games: "Rust, Valheim, Minecraft", when: "Friday and Saturday, 8 PM Berlin", about: LONG })) },
  me: {
    member: true, level: 13, totalXp: 9200, levelXp: 120, levelXpNeeded: 900, rank: { name: "Gold III" }, nextRank: { name: "Gold II", level: 14 },
    sources: [{ label: "Voice", xp: 5000 }, { label: "Messages", xp: 4200 }], achievements: [{ name: "First steps", times: 1 }],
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
    })),
    invitations: [{ event: "e2", revision: 1, title: events[2].title, needsApplication: false }],
  },
  "me/requests": {
    eventRequests: true, applications: [{ position: "mod", label: "Moderator", question: "How would you help?" }],
    tickets: [{ type: "SUPPORT", subject: "A longer subject for a private support ticket", status: "OPEN", createdAt: at(-30), url: "https://discord.com/channels/1/3" }],
    suggestions: [{ title: "More co-op evenings", status: "REVIEWING", createdAt: at(-90) }],
  },
  "me/achievements": { total: 30, earned: 6, hidden: 6, achievements },
  "me/vote": {
    endsAt: at(70), own: "2", games: games.slice(0, 40).map(({ id, name }, i) => ({ id, name, votes: i < 5 ? 5 - i : 0 })),
    last: { games: [games[7].name], votes: 9 },
  },
  "me/members": { visible: true, own: "1", games: games.slice(0, 4).map(({ id, name }) => ({ id, name })), cards },
};
for (const card of cards) {
  ANSWERS[`me/members/${card.id}`] = {
    ...card, about: LONG, interests: "Climbing", since: at(-9000), level: 13, url: "https://discord.com/channels/1/2/3", achievements: [{ name: "First steps", times: 2 }],
  };
}

/** Starts on a free local port and returns its address. */
export async function startBot() {
  const server = createServer((request, response) => {
    const answer = request.method === "GET" ? ANSWERS[request.url.replace("/public/v1/", "")] : undefined;
    response.writeHead(answer ? 200 : 404, { "Content-Type": "application/json" });
    response.end(JSON.stringify(answer ?? { code: "gone" }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
