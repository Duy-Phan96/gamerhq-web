export type MarketplacePublisherKind = "official" | "community";
export type MarketplaceReleaseStatus = "available" | "preview";
export type MarketplaceSourceKind = "built-in" | "external-package" | "concept";
export type MarketplaceReviewStatus = "platform-reviewed" | "preview-only";
export type MarketplaceInstallPolicy = "host-builtin" | "host-pinned" | "preview-only";

export type MarketplaceProvenance = {
  sourceKind: MarketplaceSourceKind;
  sourceRepository?: string;
  distribution?: string;
  reviewedCommit?: string;
  reviewStatus: MarketplaceReviewStatus;
  installPolicy: MarketplaceInstallPolicy;
};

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
  provenance: MarketplaceProvenance;
};

export const marketplaceCatalog: MarketplaceCatalogEntry[] = [
  {
    id: "event-manager",
    name: "Event Manager",
    description: "Persistent events, weekday schedules, participation and managed chat. Coordinated Host integration is awaiting release and staging acceptance.",
    publisher: "Platform Team",
    publisherKind: "official",
    version: "0.1.0",
    releaseStatus: "preview",
    capabilities: ["storage.skill", "storage.atomic", "scheduler.jobs", "discord.resources.manage"],
    tags: ["events", "gaming", "scheduling"],
    provenance: {
      sourceKind: "external-package",
      sourceRepository: "Duy-Phan96/gamerhq-skill-event-manager",
      distribution: "gamerhq-skill-event-manager",
      reviewedCommit: "8c21140d76ddd4e4099bc9dd925276eb98ce0368",
      reviewStatus: "preview-only",
      installPolicy: "preview-only",
    },
  },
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
      "discord.messages.send",
      "discord.channels.read",
      "discord.members.read",
      "discord.roles.manage",
    ],
    tags: ["community", "progression", "engagement"],
    provenance: {
      sourceKind: "external-package",
      sourceRepository: "Duy-Phan96/gamerhq-skill-xp-progression",
      distribution: "gamerhq-skill-xp-progression",
      reviewedCommit: "565ee8379cdd22cb00c18db188eeaddd058e626d",
      reviewStatus: "platform-reviewed",
      installPolicy: "host-pinned",
    },
  },
  {
    id: "recurring-posts",
    name: "Recurring Posts",
    description: "Schedule recurring community messages through the shared platform scheduler.",
    publisher: "Platform Team",
    publisherKind: "official",
    version: "1.2.3",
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
    provenance: {
      sourceKind: "external-package",
      sourceRepository: "Duy-Phan96/gamerhq-skill-recurring-posts",
      distribution: "gamerhq-skill-recurring-posts",
      reviewedCommit: "7656616a3259d70bc09ac10446cb0965d9ec6a6c",
      reviewStatus: "platform-reviewed",
      installPolicy: "host-pinned",
    },
  },
  {
    id: "awin-affiliate",
    name: "Awin Affiliate",
    description: "Connect Awin, manage creatives and run disclosed affiliate campaigns in Discord.",
    publisher: "Platform Team",
    publisherKind: "official",
    version: "0.9.0",
    releaseStatus: "preview",
    capabilities: [
      "storage.skill",
      "secrets.skill",
      "http.external",
      "discord.channels.read",
      "discord.messages.send",
      "discord.embeds.send",
      "scheduler.jobs",
      "audit.write",
    ],
    tags: ["affiliate", "automation", "community"],
    provenance: {
      sourceKind: "external-package",
      sourceRepository: "Duy-Phan96/gamerhq-skill-awin-affiliate",
      distribution: "gamerhq-skill-awin-affiliate",
      reviewedCommit: "db6bd7ab9500930e1c65aea594be63771e95f4a7",
      reviewStatus: "platform-reviewed",
      installPolicy: "preview-only",
    },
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
    provenance: {
      sourceKind: "concept",
      reviewStatus: "preview-only",
      installPolicy: "preview-only",
    },
  },
];

export function getMarketplaceEntry(skillId: string) {
  return marketplaceCatalog.find((entry) => entry.id === skillId) ?? null;
}

