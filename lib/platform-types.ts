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
  version: string;
  state: SkillState;
  capabilities: string[];
};

/**
 * Marketplace/catalog presentation metadata is intentionally separate from the
 * authoritative Runtime Skill status returned by GamerHQ Host Web API V1.
 */
export type MarketplaceSkillPresentation = {
  publisher: string;
  official: boolean;
};

/**
 * iconText is a web-only presentation helper. The authoritative host server
 * projection intentionally returns only server identity/state.
 */
export type ServerPresentation = {
  iconText: string;
};

export type ServerSummary = {
  id: string;
  name: string;
  memberCount: number;
  manageable: boolean;
};

export type DiscordChannelResource = {
  id: string;
  name: string;
  kind: string;
  position: number;
  categoryId: string | null;
  categoryName: string | null;
};

export type DiscordRoleResource = {
  id: string;
  name: string;
  position: number;
  managed: boolean;
  isDefault: boolean;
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

export type ManagementFieldOption = {
  value: string;
  label: string;
};

export type ManagementCollectionOperations = {
  listContract: string;
  createContract?: string | null;
  getContract?: string | null;
  describeContract?: string | null;
  validateContract?: string | null;
  updateContract?: string | null;
  setActiveContract?: string | null;
  deletePreviewContract?: string | null;
  deleteContract?: string | null;
};

export type ManagementCollectionSchema = {
  operations: ManagementCollectionOperations;
  itemFields: ManagementField[];
  itemIdPath: string;
  itemIdPayloadKey: string;
  itemReadPath?: string | null;
  scheduleHintsPath?: string | null;
  revisionPath?: string | null;
  expectedRevisionKey?: string | null;
  previewRequired?: boolean;
  createRequestIdKey?: string | null;
  titlePath: string;
  statusPath?: string | null;
  summaryPath?: string | null;
  maxItems?: number | null;
};

export type ManagementSchedulePreset = {
  label: string;
  schedule: Record<string, unknown>;
};

export type ManagementScheduleFieldHint = {
  label?: string;
  required?: boolean;
  help?: string;
  min?: number;
  max?: number;
  minimumInput?: number;
  inputUnit?: string;
  payloadUnit?: string;
  options?: Array<{ value: string | number; label: string }>;
};

export type ManagementScheduleModeHint = {
  label?: string;
  presets?: ManagementSchedulePreset[];
  fields?: Record<string, ManagementScheduleFieldHint>;
};

export type ManagementScheduleHints = Record<string, ManagementScheduleModeHint>;

export type ManagementField = {
  key: string;
  label: string;
  type: ManagementFieldType;
  configPath: string;
  description?: string | null;
  required?: boolean;
  minimum?: number | null;
  maximum?: number | null;
  options?: ManagementFieldOption[] | null;
  collection?: ManagementCollectionSchema | null;
};

export type ManagementSection = {
  id: string;
  title: string;
  description?: string | null;
  fields: ManagementField[];
};

export type ManagementDocumentBinding = {
  readPath?: string | null;
  writePath?: string | null;
  revisionPath?: string | null;
  expectedRevisionKey?: string | null;
};

export type ManagementSchema = {
  version: "1";
  readContract: string;
  writeContract: string;
  document?: ManagementDocumentBinding | null;
  sections: ManagementSection[];
};

export type ManagementSaveResult =
  | { ok: true; message: string }
  | {
      ok: false;
      kind: "auth" | "conflict" | "validation" | "unsupported" | "error";
      message: string;
    };

export type SkillLifecycleResult =
  | { ok: true; message: string }
  | { ok: false; kind: "auth" | "blocked" | "error"; message: string };

export type SkillConfiguration = {
  revision: number;
  values: Record<string, unknown>;
};


export type ManagementCollectionOperationName =
  | "create"
  | "validate"
  | "get"
  | "update"
  | "setActive"
  | "deletePreview"
  | "delete";

export type ManagementCollectionActionResult =
  | {
      ok: true;
      message: string;
      data?: Record<string, unknown>;
    }
  | {
      ok: false;
      kind: "auth" | "validation" | "unsupported" | "error";
      message: string;
    };


export type SkillInstallResult =
  | { ok: true; message: string }
  | {
      ok: false;
      kind: "auth" | "unavailable" | "preview" | "error";
      message: string;
    };
