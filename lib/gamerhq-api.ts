import type {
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

export interface GamerHQPlatformClient {
  listServers(): Promise<ServerSummary[]>;
  listSkills(guildId: string): Promise<SkillDetail[]>;
  getSkill(guildId: string, skillId: string): Promise<SkillDetail>;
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
  constructor(
    private readonly baseUrl = "",
    private readonly fetchImpl: FetchLike = fetch,
  ) {}

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "content-type": "application/json",
        ...(init?.headers ?? {}),
      },
    });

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


export function managementResponseToConfiguration(
  response: ManagementResponse,
): SkillConfiguration {
  const embedded = response.config;
  const values =
    embedded && typeof embedded === "object" && !Array.isArray(embedded)
      ? (embedded as Record<string, unknown>)
      : response;

  const candidateRevision =
    typeof values.revision === "number"
      ? values.revision
      : typeof response.revision === "number"
        ? response.revision
        : 0;

  return {
    revision: candidateRevision,
    values,
  };
}
