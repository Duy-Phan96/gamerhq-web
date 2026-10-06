export type MarketplacePublisherKind = "official" | "community";
export type MarketplaceReleaseStatus = "available" | "preview";

export type MarketplaceCatalogEntry = {
  id: string;
  name: string;
  description: string;
  publisher: string;
  publisherKind: MarketplacePublisherKind;
  version: string;
  releaseStatus: MarketplaceReleaseStatus;
  capabilities: string[];
  tags: string[];
};

export const marketplaceCatalog: MarketplaceCatalogEntry[] = [
  {
    id: "progression",
    name: "Progression & Achievements",
    description: "XP, levels, achievements, rewards and milestone announcements.",
    publisher: "Platform Team",
    publisherKind: "official",
    version: "0.1.0",
    releaseStatus: "available",
    capabilities: [
      "storage.skill",
      "audit.write",
      "discord.members.read",
      "discord.channels.read",
      "discord.messages.send",
      "discord.roles.manage",
    ],
    tags: ["community", "progression", "engagement"],
  },
  {
    id: "recurring-posts",
    name: "Recurring Posts",
    description: "Schedule recurring community messages through the shared platform scheduler.",
    publisher: "Platform Team",
    publisherKind: "official",
    version: "1.2.1",
    releaseStatus: "available",
    capabilities: [
      "discord.channels.read",
      "discord.messages.send",
      "scheduler.jobs",
      "storage.skill",
      "events.emit",
      "audit.write",
    ],
    tags: ["automation", "moderation", "community"],
  },
  {
    id: "music-quiz",
    name: "Music Quiz",
    description: "Community Skill concept for music quiz events and lightweight party games.",
    publisher: "Community Developer",
    publisherKind: "community",
    version: "0.3.0",
    releaseStatus: "preview",
    capabilities: [
      "storage.skill",
      "discord.messages.send",
    ],
    tags: ["games", "community"],
  },
];

export function getMarketplaceEntry(skillId: string) {
  return marketplaceCatalog.find((entry) => entry.id === skillId) ?? null;
}
