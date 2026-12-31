/**
 * Public copy that mirrors the GamerHQ bot. Sources in Duy-Phan96/GamerHQ:
 * ranks and XP: see lib/ranks.ts
 * dailies: services/progression_dailies.py (TASKS)
 */
export const dailies = [
  "React to a post",
  "Write 10 messages",
  "Hit the monster in #monster-hunt twice",
  "Spend 30 minutes in voice",
] as const;

/**
 * Achievements that are not hidden, with a picture in public/achievements. Names and descriptions as in the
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

export const faq = [
  ["What do I need to join?", "A free Discord account. Open the invite, read the rules and pick your games. That is all."],
  ["How do I find people to play with?", "Pick your games to see their channels, then ping the game role in #gaming-chat. For something planned, join an event."],
  ["How do I get my own voice room?", "Click Create Voice in our Discord and your room opens. It disappears when everyone leaves."],
  ["When are the next events?", "The event calendar on this website lists every public event of the next two weeks in your own time zone. Members also find it in #event-calendar on the server."],
  ["Can I host an event?", "Yes, just suggest it in the events area of the server. Our Event Managers set it up with you."],
  ["Which language do you speak?", "English is our community language, so everyone can join in."],
  ["Do you have a YouTube channel?", "Yes. We publish our own GamerHQ clips there. Our internal app GamerHQ YouTube uploads them with the YouTube API, only to our own channel. You never have to connect a Google account."],
] as const;

/** Server lists where GamerHQ is entered. The same links as in the bot's data/support/links.json. */
export const voteLinks = [
  { site: "Top.gg", label: "Vote on Top.gg", url: "https://top.gg/discord/servers/918784610471698432/vote" },
  { site: "Discords.com", label: "Upvote on Discords.com", url: "https://discords.com/servers/1350808662276444291/upvote" },
];

/** Our own channels. The same links as in the bot's data/support/gamerhq_channels.json. */
export const socialLinks = [
  { name: "Twitch", url: "https://www.twitch.tv/gamerhq_twitch" },
  { name: "YouTube", url: "https://www.youtube.com/@GamerHQ_YT" },
  { name: "TikTok", url: "https://www.tiktok.com/@gamerhq_" },
  { name: "Reddit", url: "https://www.reddit.com/r/GamerHQ_Community/" },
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
      sameAs: [...socialLinks.map(({ url }) => url), ...voteLinks.map(({ url }) => url.slice(0, url.lastIndexOf("/")))],
    },
  ],
};
