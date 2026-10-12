import type {
  ManagementCollectionActionResult,
  ManagementCollectionOperationName,
  ManagementDocumentBinding,
  ManagementField,
  ManagementSaveResult,
  ManagementSchema,
  SkillLifecycleResult,
} from "./platform-types";

export type HostApiFailure = {
  status: number;
  code: string;
  message: string;
};

export type CollectionBinding = {
  field: ManagementField;
  collection: NonNullable<ManagementField["collection"]>;
  contract: string;
};

export type SkillLifecycleSnapshot = {
  state: {
    enabled: boolean;
    configured: boolean;
  };
  missingCapabilities: readonly string[];
};

const COLLECTION_OPERATION_KEYS = {
  create: "createContract",
  validate: "validateContract",
  get: "getContract",
  update: "updateContract",
  setActive: "setActiveContract",
  deletePreview: "deletePreviewContract",
  delete: "deleteContract",
} as const satisfies Record<
  ManagementCollectionOperationName,
  keyof NonNullable<ManagementField["collection"]>["operations"]
>;

function setValueAtPath(
  target: Record<string, unknown>,
  path: string,
  value: unknown,
) {
  const parts = path.split(".").filter(Boolean);
  if (parts.length === 0) {
    throw new Error("Management writePath must not be empty.");
  }

  let current = target;
  for (const part of parts.slice(0, -1)) {
    const existing = current[part];
    if (!existing || typeof existing !== "object" || Array.isArray(existing)) {
      current[part] = {};
    }
    current = current[part] as Record<string, unknown>;
  }

  current[parts[parts.length - 1]] = value;
}

export function resolveCollectionBinding(
  schema: ManagementSchema,
  collectionPath: string,
  operation: ManagementCollectionOperationName,
): CollectionBinding | null {
  for (const section of schema.sections) {
    for (const field of section.fields) {
      if (
        field.type !== "collection" ||
        field.configPath !== collectionPath ||
        !field.collection
      ) {
        continue;
      }

      const operationKey = COLLECTION_OPERATION_KEYS[operation];
      const contract = field.collection.operations[operationKey];
      return contract
        ? { field, collection: field.collection, contract }
        : null;
    }
  }

  return null;
}

export function buildManagementDocumentPayload(
  binding: ManagementDocumentBinding,
  expectedRevision: number,
  draft: Record<string, unknown>,
): Record<string, unknown> {
  if (!binding.writePath) {
    throw new Error("Management document binding does not declare writePath.");
  }

  const payload: Record<string, unknown> = {};
  setValueAtPath(payload, binding.writePath, draft);

  if (binding.expectedRevisionKey) {
    payload[binding.expectedRevisionKey] = expectedRevision;
  }

  return payload;
}

export function skillLifecyclePreflight(
  current: SkillLifecycleSnapshot,
  enabled: boolean,
): SkillLifecycleResult | null {
  if (current.state.enabled === enabled) {
    return {
      ok: true,
      message: enabled
        ? "This Skill is already enabled."
        : "This Skill is already disabled.",
    };
  }

  if (enabled && !current.state.configured) {
    return {
      ok: false,
      kind: "blocked",
      message: "Configure this Skill before enabling it.",
    };
  }

  if (enabled && current.missingCapabilities.length > 0) {
    return {
      ok: false,
      kind: "blocked",
      message:
        "This Skill cannot be enabled until its missing host capabilities are available.",
    };
  }

  return null;
}

export function managementSaveApiFailure(
  failure: HostApiFailure,
): ManagementSaveResult {
  if (failure.status === 409 && failure.code === "management_conflict") {
    return {
      ok: false,
      kind: "conflict",
      message:
        "This configuration changed after you opened it. Reload the current version, review your changes, and save again.",
    };
  }

  if (
    failure.status === 400 &&
    (failure.code === "management_rejected" ||
      failure.code === "invalid_request")
  ) {
    return {
      ok: false,
      kind: "validation",
      message: failure.message,
    };
  }

  return {
    ok: false,
    kind: "error",
    message: "GamerHQ could not save this configuration.",
  };
}

export function collectionApiFailure(
  failure: HostApiFailure,
): ManagementCollectionActionResult {
  if (
    failure.status === 400 &&
    (failure.code === "management_rejected" ||
      failure.code === "invalid_request")
  ) {
    return {
      ok: false,
      kind: "validation",
      message: failure.message,
    };
  }

  return {
    ok: false,
    kind: "error",
    message: failure.message,
  };
}

export function lifecycleApiFailure(
  failure: HostApiFailure,
): SkillLifecycleResult {
  return {
    ok: false,
    kind: "blocked",
    message: failure.message,
  };
}
