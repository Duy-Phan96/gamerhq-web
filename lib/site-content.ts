/**
 * Public copy that mirrors the GamerHQ bot. Sources in Duy-Phan96/GamerHQ:
 * ranks: services/progression_structure.py (RANKS, first level of each rank)
 * dailies: services/progression_dailies.py (TASKS)
 * games: data/games_seed.json (a selection; the live library follows with the API)
 */
export const ranks = [
  { name: "Bronze", level: 1, color: "var(--rank-bronze)" },
  { name: "Silver", level: 5, color: "var(--rank-silver)" },
  { name: "Gold", level: 10, color: "var(--rank-gold)" },
  { name: "Platinum", level: 20, color: "var(--rank-platinum)" },
  { name: "Diamond", level: 35, color: "var(--rank-diamond)" },
  { name: "Master", level: 50, color: "var(--rank-master)" },
  { name: "Grandmaster", level: 75, color: "var(--rank-grandmaster)" },
  { name: "Legend", level: 100, color: "var(--rank-legend)" },
] as const;

export const dailies = [
  "React to a post",
  "Write 10 messages",
  "Post something in #hobbies",
  "Spend 30 minutes in voice",
] as const;

/**
 * Achievements that are not hidden, with a picture in components/achievement-art.tsx. Names and descriptions as in the
 * catalogue of gamerhq-skill-xp-progression (read 2026-12-25). /achievements shows them while the bot does not send its list.
 */
export const showcase = [
  { name: "First Game", description: "Add your first game to your GamerHQ profile.", category: "General" },
  { name: "First Mate", description: "Take part in your first completed event.", category: "Events" },
  { name: "Voice Regular", description: "Spend 25 active hours in voice with other members.", category: "Voice" },
  { name: "Event Regular", description: "Attend 10 completed events.", category: "Events" },
  { name: "Squad Goals", description: "Take part in 25 completed events.", category: "Events" },
  { name: "Thank You", description: "Receive your first thanks.", category: "Appreciation" },
  { name: "Community Host", description: "Host 10 completed events.", category: "Events" },
  { name: "Voice Legend", description: "Spend 500 active hours in voice with other members.", category: "Voice" },
];

export const games = [
  "Minecraft", "League of Legends", "Counter-Strike 2", "Valorant", "Fortnite",
  "Rocket League", "World of Warcraft", "Baldur's Gate 3", "Apex Legends", "Helldivers 2",
  "Overwatch 2", "Dota 2", "Palworld", "Dead by Daylight", "Marvel Rivals",
  "Phasmophobia", "Path of Exile 2", "Elden Ring", "Rust", "Deep Rock Galactic",
  "Final Fantasy XIV", "Sea of Thieves", "Among Us", "Monster Hunter Wilds", "Terraria",
  "Rainbow Six Siege", "Stardew Valley", "Warframe", "EA Sports FC", "Factorio",
  "Teamfight Tactics", "Euro Truck Simulator 2", "Genshin Impact", "Valheim",
  "Street Fighter 6", "Roblox",
] as const;

export const faq = [
  ["What do I need to join?", "A free Discord account. Open the invite, read the rules and pick your games. That is all."],
  ["How do I find people to play with?", "Pick your games to see their channels, then ping the game role in #gaming-chat. For something planned, join an event."],
  ["When are the next events?", "The event calendar on this website lists every public event of the next two weeks in your own time zone. Members also find it in #event-calendar on the server."],
  ["Can I host an event?", "Yes, just suggest it in the events area of the server. Our Event Managers set it up with you."],
  ["Do you have a YouTube channel?", "Yes. We publish our own GamerHQ clips there. Our internal app GamerHQ YouTube uploads them with the YouTube API, only to our own channel. You never have to connect a Google account."],
  ["Which language do you speak?", "English is our community language, so everyone can join in."],
] as const;

/** Server lists where GamerHQ is entered. The same links as in the bot's data/support/links.json. */
export const voteLinks = [
  { site: "Top.gg", label: "Vote on Top.gg", url: "https://top.gg/discord/servers/918784610471698432/vote" },
  { site: "Discords.com", label: "Upvote on Discords.com", url: "https://discords.com/servers/1350808662276444291/upvote" },
];

/** Tells search engines the name and logo of the website: https://developers.google.com/search/docs/appearance/site-names */
export const siteData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: "GamerHQ", alternateName: "gamerhq.app", url: "https://gamerhq.app/" },
    {
      "@type": "Organization",
      name: "GamerHQ",
      url: "https://gamerhq.app/",
      logo: "https://gamerhq.app/icon.png",
      sameAs: voteLinks.map(({ url }) => url.slice(0, url.lastIndexOf("/"))),
    },
  ],
};
