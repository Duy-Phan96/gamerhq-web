export type SkillState = {
  available: boolean;
  installed: boolean;
  enabled: boolean;
  configured: boolean;
  healthy: boolean;
};

export type SkillSummary = {
  id: string;
  name: string;
  description: string;
  publisher: string;
  version: string;
  official: boolean;
  state: SkillState;
  capabilities: string[];
};

export type ServerSummary = {
  id: string;
  name: string;
  iconText: string;
  memberCount: number;
  manageable: boolean;
};

export type ManagementFieldType =
  | "boolean"
  | "integer"
  | "string"
  | "long_text"
  | "select"
  | "multi_select"
  | "discord_channel"
  | "discord_role"
  | "timezone"
  | "schedule"
  | "collection";

export type ManagementField = {
  key: string;
  label: string;
  type: ManagementFieldType;
  configPath: string;
  description?: string;
  minimum?: number;
  maximum?: number;
  options?: { value: string; label: string }[];
};

export type ManagementSection = {
  id: string;
  title: string;
  description?: string;
  fields: ManagementField[];
};

export type ManagementSchema = {
  version: "1";
  readContract: string;
  writeContract: string;
  sections: ManagementSection[];
};

export type SkillConfiguration = {
  revision: number;
  values: Record<string, unknown>;
};
