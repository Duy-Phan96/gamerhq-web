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
    provenance: {
      sourceKind: "built-in",
      sourceRepository: "Duy-Phan96/GamerHQ",
      reviewStatus: "platform-reviewed",
      installPolicy: "host-builtin",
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
