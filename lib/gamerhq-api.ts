import { isHostRequestAbort } from "./host-request-policy.ts";
import type {
  DiscordChannelResource,
  DiscordRoleResource,
  ManagementSchema,
  ServerSummary,
  SkillConfiguration,
  SkillSummary,
} from "./platform-types";

export type ApiErrorPayload = {
  code: string;
  message: string;
};

export class GamerHQApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "GamerHQApiError";
    this.status = status;
    this.code = payload.code;
  }
}

export type SkillDetail = SkillSummary & {
  source: {
    kind: "built-in" | "external";
    distribution: string | null;
  };
  health: {
    state: string;
    detail: string;
  };
  missingCapabilities: string[];
  managementAvailable: boolean;
  managementSchemaAvailable: boolean;
};

export type ManagementResponse = Record<string, unknown>;
export type SkillDeployment = { id: string; version: string; state: string; detail?: string; created_at: number; updated_at: number };

export interface GamerHQPlatformClient {
  listServers(): Promise<ServerSummary[]>;
  listDiscordChannels(guildId: string): Promise<DiscordChannelResource[]>;
  listDiscordRoles(guildId: string): Promise<DiscordRoleResource[]>;
  listSkills(guildId: string): Promise<SkillDetail[]>;
  getSkill(guildId: string, skillId: string): Promise<SkillDetail>;
  listSkillDeployments?(guildId: string, skillId: string): Promise<SkillDeployment[]>;
  installSkill(guildId: string, skillId: string): Promise<SkillDetail>;
  getManagementSchema(guildId: string, skillId: string): Promise<ManagementSchema | null>;
  callManagement(
    guildId: string,
    skillId: string,
    contractId: string,
    payload: Record<string, unknown>,
  ): Promise<ManagementResponse>;
  setSkillEnabled(guildId: string, skillId: string, enabled: boolean): Promise<SkillDetail>;
}

type FetchLike = typeof fetch;

export class HttpGamerHQPlatformClient implements GamerHQPlatformClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: FetchLike;

  constructor(
    baseUrl = "",
    fetchImpl: FetchLike = fetch,
  ) {
    this.baseUrl = baseUrl;
    this.fetchImpl = fetchImpl;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        ...init,
        credentials: "include",
        headers: {
          "content-type": "application/json",
          ...(init?.headers ?? {}),
        },
      });
    } catch (error) {
      if (isHostRequestAbort(error)) {
        throw new GamerHQApiError(504, {
          code: "host_timeout",
          message: "The GamerHQ Host did not respond in time.",
        });
      }

      throw new GamerHQApiError(503, {
        code: "host_unavailable",
        message: "The GamerHQ Host is temporarily unavailable.",
      });
    }

    if (!response.ok) {
      let payload: ApiErrorPayload = {
        code: "unexpected_error",
        message: "GamerHQ request failed.",
      };
      try {
        const candidate = (await response.json()) as Partial<ApiErrorPayload>;
        if (candidate.code && candidate.message) {
          payload = { code: candidate.code, message: candidate.message };
        }
      } catch {
        // Keep user-safe generic error.
      }
      throw new GamerHQApiError(response.status, payload);
    }

    return (await response.json()) as T;
  }

  async listServers(): Promise<ServerSummary[]> {
    const response = await this.request<{ servers: ServerSummary[] }>("/api/v1/me/servers");
    return response.servers;
  }

  async listDiscordChannels(guildId: string): Promise<DiscordChannelResource[]> {
    const response = await this.request<{ channels: DiscordChannelResource[] }>(
      `/api/v1/servers/${encodeURIComponent(guildId)}/resources/channels`,
    );
    return response.channels;
  }

  async listDiscordRoles(guildId: string): Promise<DiscordRoleResource[]> {
    const response = await this.request<{ roles: DiscordRoleResource[] }>(
      `/api/v1/servers/${encodeURIComponent(guildId)}/resources/roles`,
    );
    return response.roles;
  }

  async listSkills(guildId: string): Promise<SkillDetail[]> {
    const response = await this.request<{ skills: SkillDetail[] }>(
      `/api/v1/servers/${encodeURIComponent(guildId)}/skills`,
    );
    return response.skills;
  }

  async getSkill(guildId: string, skillId: string): Promise<SkillDetail> {
    return this.request<SkillDetail>(
      `/api/v1/servers/${encodeURIComponent(guildId)}/skills/${encodeURIComponent(skillId)}`,
    );
  }

  async installSkill(guildId: string, skillId: string): Promise<SkillDetail> {
    return this.request<SkillDetail>(
      `/api/v1/servers/${encodeURIComponent(guildId)}/skills/${encodeURIComponent(skillId)}/install`,
      { method: "POST" },
    );
  }

  async listSkillDeployments(guildId: string, skillId: string): Promise<SkillDeployment[]> {
    const response = await this.request<{ deployments: SkillDeployment[] }>(
      `/api/v1/servers/${encodeURIComponent(guildId)}/skills/${encodeURIComponent(skillId)}/deployments`,
    );
    return response.deployments;
  }

  async getManagementSchema(
    guildId: string,
    skillId: string,
  ): Promise<ManagementSchema | null> {
    const response = await this.request<{ schema: ManagementSchema | null }>(
      `/api/v1/servers/${encodeURIComponent(guildId)}/skills/${encodeURIComponent(skillId)}/management-schema`,
    );
    return response.schema;
  }

  async callManagement(
    guildId: string,
    skillId: string,
    contractId: string,
    payload: Record<string, unknown>,
  ): Promise<ManagementResponse> {
    return this.request<ManagementResponse>(
      `/api/v1/servers/${encodeURIComponent(guildId)}/skills/${encodeURIComponent(skillId)}/management/${encodeURIComponent(contractId)}`,
      {
        method: "POST",
        body: JSON.stringify({ payload }),
      },
    );
  }

  async setSkillEnabled(
    guildId: string,
    skillId: string,
    enabled: boolean,
  ): Promise<SkillDetail> {
    return this.request<SkillDetail>(
      `/api/v1/servers/${encodeURIComponent(guildId)}/skills/${encodeURIComponent(skillId)}/enabled`,
      {
        method: "PUT",
        body: JSON.stringify({ enabled }),
      },
    );
  }
}

function valueAtPath(value: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, part) => {
    if (!current || typeof current !== "object" || Array.isArray(current)) {
      return undefined;
    }
    return (current as Record<string, unknown>)[part];
  }, value);
}

export function managementResponseToConfiguration(
  response: ManagementResponse,
  schema?: ManagementSchema | null,
): SkillConfiguration {
  const configuredReadPath = schema?.document?.readPath ?? null;
  const configuredValues = configuredReadPath
    ? valueAtPath(response, configuredReadPath)
    : undefined;
  const legacyEmbedded = response.config;

  const valuesCandidate =
    configuredValues ??
    (legacyEmbedded && typeof legacyEmbedded === "object" && !Array.isArray(legacyEmbedded)
      ? legacyEmbedded
      : response);

  const values =
    valuesCandidate && typeof valuesCandidate === "object" && !Array.isArray(valuesCandidate)
      ? (valuesCandidate as Record<string, unknown>)
      : {};

  const revisionPath = schema?.document?.revisionPath ?? null;
  const configuredRevision = revisionPath ? valueAtPath(values, revisionPath) : undefined;
  const candidateRevision =
    typeof configuredRevision === "number"
      ? configuredRevision
      : typeof values.revision === "number"
        ? values.revision
        : typeof response.revision === "number"
          ? response.revision
          : 0;

  return {
    revision: candidateRevision,
    values,
  };
}
