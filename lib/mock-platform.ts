import type {
  ManagementSchema,
  MarketplaceSkillPresentation,
  ServerPresentation,
  ServerSummary,
  SkillConfiguration,
  SkillSummary,
} from "./platform-types";

export const currentUser = {
  id: "user-1",
  displayName: "Duy",
  discordTag: "duy",
};

export const servers: Array<ServerSummary & ServerPresentation> = [
  {
    id: "gamerhq",
    name: "GamerHQ",
    iconText: "GH",
    memberCount: 128,
    manageable: true,
  },
  {
    id: "test-server",
    name: "GamerHQ Test Server",
    iconText: "GT",
    memberCount: 12,
    manageable: true,
  },
];

export const skills: Array<SkillSummary & MarketplaceSkillPresentation> = [
  {
    id: "progression",
    name: "Progression & Achievements",
    description: "XP, levels, achievements, rewards and milestone announcements.",
    publisher: "GamerHQ",
    version: "0.1.0",
    official: true,
    state: {
      available: true,
      installed: true,
      enabled: true,
      configured: true,
      healthy: true,
    },
    capabilities: [
      "storage.skill",
      "audit.write",
      "discord.members.read",
      "discord.channels.read",
      "discord.messages.send",
      "discord.roles.manage",
    ],
  },
  {
    id: "recurring-posts",
    name: "Recurring Posts",
    description: "Schedule recurring community messages without a Skill-owned loop.",
    publisher: "GamerHQ",
    version: "1.2.1",
    official: true,
    state: {
      available: true,
      installed: true,
      enabled: true,
      configured: true,
      healthy: true,
    },
    capabilities: [
      "storage.skill",
      "scheduler.jobs",
      "discord.messages.send",
    ],
  },
  {
    id: "music-quiz",
    name: "Music Quiz",
    description: "Prototype community Skill used to demonstrate Marketplace discovery.",
    publisher: "Community Developer",
    version: "0.3.0",
    official: false,
    state: {
      available: true,
      installed: false,
      enabled: false,
      configured: false,
      healthy: true,
    },
    capabilities: ["storage.skill", "discord.messages.send"],
  },
];

export const progressionSchema: ManagementSchema = {
  version: "1",
  readContract: "progression.get-config.v1",
  writeContract: "progression.update-config.v1",
  sections: [
    {
      id: "xp-sources",
      title: "XP Sources",
      description: "Enable activity sources and tune how quickly members progress.",
      fields: [
        { key: "voiceEnabled", label: "Voice XP", type: "boolean", configPath: "xpSources.voice.enabled" },
        { key: "voiceXp", label: "Voice XP per window", type: "integer", configPath: "xpSources.voice.xp", minimum: 1 },
        { key: "voiceWindow", label: "Voice window minutes", type: "integer", configPath: "xpSources.voice.windowMinutes", minimum: 1 },
        { key: "voiceCap", label: "Voice daily XP cap", type: "integer", configPath: "xpSources.voice.dailyCap", minimum: 1 },
        { key: "chatEnabled", label: "Chat XP", type: "boolean", configPath: "xpSources.chat.enabled" },
        { key: "chatXp", label: "Chat XP per window", type: "integer", configPath: "xpSources.chat.xp", minimum: 1 },
      ],
    },
    {
      id: "level-curve",
      title: "Level Curve",
      description: "Control how XP requirements grow.",
      fields: [
        { key: "base", label: "Base XP", type: "integer", configPath: "levelCurve.base", minimum: 1 },
        { key: "linear", label: "Linear growth", type: "integer", configPath: "levelCurve.linear", minimum: 0 },
        { key: "quadratic", label: "Quadratic growth", type: "integer", configPath: "levelCurve.quadratic", minimum: 0 },
        { key: "maxLevel", label: "Maximum level", type: "integer", configPath: "levelCurve.maxLevel", minimum: 1, maximum: 1000 },
      ],
    },
    {
      id: "achievements",
      title: "Achievements",
      fields: [
        { key: "achievements", label: "Achievements", type: "collection", configPath: "achievements" },
      ],
    },
    {
      id: "rewards",
      title: "Rewards",
      fields: [
        { key: "rewards", label: "Rewards", type: "collection", configPath: "rewards" },
      ],
    },
    {
      id: "announcements",
      title: "Announcements",
      fields: [
        { key: "enabled", label: "Enable announcements", type: "boolean", configPath: "announcements.enabled" },
        { key: "channel", label: "Announcement channel", type: "discord_channel", configPath: "announcements.channelId" },
        { key: "level", label: "Post level ups", type: "boolean", configPath: "announcements.levelUp" },
        { key: "achievement", label: "Post achievements", type: "boolean", configPath: "announcements.achievement" },
        { key: "reward", label: "Post rewards", type: "boolean", configPath: "announcements.reward" },
        { key: "template", label: "Message template", type: "long_text", configPath: "announcements.template" },
      ],
    },
  ],
};

export const progressionConfig: SkillConfiguration = {
  revision: 6,
  values: {
    "xpSources.voice.enabled": true,
    "xpSources.voice.xp": 5,
    "xpSources.voice.windowMinutes": 10,
    "xpSources.voice.dailyCap": 180,
    "xpSources.chat.enabled": true,
    "xpSources.chat.xp": 3,
    "levelCurve.base": 100,
    "levelCurve.linear": 20,
    "levelCurve.quadratic": 2,
    "levelCurve.maxLevel": 100,
    achievements: [
      { name: "💎 Server Booster", xp: 250 },
      { name: "🎙️ Voice Rookie", xp: 100 },
    ],
    rewards: [],
    "announcements.enabled": true,
    "announcements.channelId": "achievements",
    "announcements.levelUp": true,
    "announcements.achievement": true,
    "announcements.reward": true,
    "announcements.template": "🏆 {member} unlocked **{achievement_name}**!",
  },
};


export const recurringPostsSchema: ManagementSchema = {
  version: "1",
  readContract: "recurring-posts.list.v1",
  writeContract: "recurring-posts.create.v1",
  sections: [
    {
      id: "recurring-posts",
      title: "Recurring Posts",
      description: "Create and manage scheduled Discord messages.",
      fields: [
        {
          key: "posts",
          label: "Recurring Posts",
          type: "collection",
          configPath: "posts",
          collection: {
            operations: {
              listContract: "recurring-posts.list.v1",
              createContract: "recurring-posts.create.v1",
              getContract: "recurring-posts.get.v1",
              validateContract: "recurring-posts.validate.v1",
              updateContract: "recurring-posts.update.v1",
              setActiveContract: "recurring-posts.set-active.v1",
              deletePreviewContract: "recurring-posts.delete-preview.v1",
              deleteContract: "recurring-posts.delete.v1",
            },
            itemFields: [
              { key: "name", label: "Name", type: "string", configPath: "name", required: true },
              { key: "channel", label: "Destination channel", type: "discord_channel", configPath: "channelId", required: true },
              { key: "content", label: "Message", type: "long_text", configPath: "content", required: true },
              { key: "schedule", label: "Schedule", type: "schedule", configPath: "schedule", required: true },
              { key: "active", label: "Active", type: "boolean", configPath: "active" },
            ],
            itemIdPath: "id",
            itemIdPayloadKey: "postId",
            titlePath: "managementSummary.title",
            statusPath: "status",
            summaryPath: "managementSummary.compact",
            maxItems: 20,
          },
        },
      ],
    },
  ],
};

export const recurringPostsConfig: SkillConfiguration = {
  revision: 0,
  values: {
    posts: [
      {
        id: "rules-reminder",
        name: "Rules reminder",
        active: true,
        status: "active",
        channelId: "general",
        content: "Please remember the community rules.",
        schedule: { type: "interval", seconds: 10800 },
        managementSummary: {
          title: "Rules reminder",
          compact: "Active · Every 3 hours",
        },
      },
      {
        id: "weekly-event",
        name: "Weekly event reminder",
        active: false,
        status: "paused",
        channelId: "announcements",
        content: "Community event starts soon.",
        schedule: { type: "weekly", weekday: 5, hour: 18, minute: 0, timezone: "Europe/Berlin" },
        managementSummary: {
          title: "Weekly event reminder",
          compact: "Paused · Saturday at 18:00 (Europe/Berlin)",
        },
      },
    ],
  },
};
