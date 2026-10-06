"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  ManagementCollectionSchema,
  ManagementField,
  ManagementSaveResult,
  ManagementSchema,
  SkillConfiguration,
} from "../lib/platform-types";

type SaveDocumentAction = (
  draft: Record<string, unknown>,
) => Promise<ManagementSaveResult>;

function valueAtPath(value: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, part) => {
    if (!current || typeof current !== "object" || Array.isArray(current)) {
      return undefined;
    }
    return (current as Record<string, unknown>)[part];
  }, value);
}

function setValueAtPath(
  source: Record<string, unknown>,
  path: string,
  value: unknown,
) {
  const next = structuredClone(source);
  const parts = path.split(".");
  let current = next;

  for (const part of parts.slice(0, -1)) {
    const existing = current[part];
    if (!existing || typeof existing !== "object" || Array.isArray(existing)) {
      current[part] = {};
    }
    current = current[part] as Record<string, unknown>;
  }

  current[parts[parts.length - 1]] = value;
  return next;
}

function valuesEqual(left: unknown, right: unknown) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function displayValue(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return "Not set";
  }
  if (typeof value === "boolean") {
    return value ? "Enabled" : "Disabled";
  }
  if (typeof value === "object") {
    const json = JSON.stringify(value);
    return json.length > 120 ? json.slice(0, 117) + "..." : json;
  }
  const text = String(value);
  return text.length > 120 ? text.slice(0, 117) + "..." : text;
}

function GenericItemInput({ field }: { field: ManagementField }) {
  if (field.type === "boolean") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <label className="checkbox">
          <input type="checkbox" defaultChecked />
          <span>Enabled</span>
        </label>
      </div>
    );
  }

  if (field.type === "integer") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <input type="number" min={field.minimum ?? undefined} max={field.maximum ?? undefined} />
      </div>
    );
  }

  if (field.type === "long_text") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <textarea placeholder={field.description ?? undefined} />
      </div>
    );
  }

  if (field.type === "discord_channel") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <input placeholder="Discord channel ID" />
        <span className="muted">Live channel options will be supplied by a future host resource contract.</span>
      </div>
    );
  }

  if (field.type === "schedule") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <select defaultValue="interval">
          <option value="interval">Interval</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </div>
    );
  }

  return (
    <div className="field">
      <label>{field.label}</label>
      <input placeholder={field.description ?? undefined} />
    </div>
  );
}

function CollectionEditor({ field, value }: { field: ManagementField; value: unknown }) {
  const [creating, setCreating] = useState(false);
  const collection = field.collection as ManagementCollectionSchema | undefined | null;
  const items = Array.isArray(value) ? value : [];

  if (!collection) {
    return (
      <div className="field">
        <label>{field.label}</label>
        <div className="collection">
          {items.length} item{items.length === 1 ? "" : "s"} · this collection does not expose generic CRUD metadata yet.
        </div>
      </div>
    );
  }

  const ops = collection.operations;

  return (
    <div className="field" style={{ gridColumn: "1 / -1" }}>
      <div className="row">
        <div>
          <label>{field.label}</label>
          <div className="muted">
            {items.length}{collection.maxItems ? " / " + collection.maxItems : ""} configured
          </div>
        </div>
        <button className="button primary" onClick={() => setCreating((value) => !value)}>
          {creating ? "Close" : "Create"}
        </button>
      </div>

      {creating ? (
        <div className="card section">
          <div className="row">
            <div>
              <div className="eyebrow">Generic create flow</div>
              <h3>New item</h3>
            </div>
            <span className="badge">{ops.createContract}</span>
          </div>
          <div className="fields">
            {collection.itemFields.map((itemField) => (
              <GenericItemInput key={itemField.configPath} field={itemField} />
            ))}
          </div>
          <div className="actions section">
            {ops.validateContract ? <button className="button">Preview / Validate</button> : null}
            <button className="button primary">Review create</button>
          </div>
        </div>
      ) : null}

      <div className="section">
        {items.length === 0 ? (
          <div className="collection">No items configured yet.</div>
        ) : (
          <div className="grid">
            {items.map((item, index) => {
              const title = String(valueAtPath(item, collection.titlePath) ?? "Item " + (index + 1));
              const status = collection.statusPath
                ? String(valueAtPath(item, collection.statusPath) ?? "")
                : "";
              const summary = collection.summaryPath
                ? String(valueAtPath(item, collection.summaryPath) ?? "")
                : "";
              const active = Boolean(valueAtPath(item, "active"));

              return (
                <div className="card" key={String(valueAtPath(item, collection.itemIdPath) ?? index)}>
                  <div className="row">
                    <strong>{title}</strong>
                    {status ? <span className={"badge " + (active ? "success" : "warning")}>{status}</span> : null}
                  </div>
                  {summary ? <p className="muted">{summary}</p> : null}
                  <div className="actions">
                    {ops.getContract && ops.updateContract ? <button className="button">Edit</button> : null}
                    {ops.setActiveContract ? <button className="button">{active ? "Pause" : "Resume"}</button> : null}
                    {ops.deletePreviewContract && ops.deleteContract ? <button className="button">Delete</button> : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="capabilities">
        <span className="badge">list: {ops.listContract}</span>
        <span className="badge">create: {ops.createContract}</span>
        {ops.updateContract ? <span className="badge">update: {ops.updateContract}</span> : null}
        {ops.deleteContract ? <span className="badge">delete: {ops.deleteContract}</span> : null}
      </div>
    </div>
  );
}

function GenericField({
  field,
  value,
  editable,
  onChange,
}: {
  field: ManagementField;
  value: unknown;
  editable: boolean;
  onChange: (value: unknown) => void;
}) {
  if (field.type === "boolean") {
    const checked = Boolean(value);
    return (
      <div className="field">
        <label>{field.label}</label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={checked}
            disabled={!editable}
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
          <span>{checked ? "Enabled" : "Disabled"}</span>
        </label>
        {field.description ? <span className="muted">{field.description}</span> : null}
      </div>
    );
  }

  if (field.type === "integer") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <input
          type="number"
          value={value === null || value === undefined ? "" : String(value)}
          min={field.minimum ?? undefined}
          max={field.maximum ?? undefined}
          disabled={!editable}
          onChange={(event) => {
            const raw = event.currentTarget.value;
            onChange(raw === "" ? "" : Number(raw));
          }}
        />
        {field.description ? <span className="muted">{field.description}</span> : null}
      </div>
    );
  }

  if (field.type === "long_text") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <textarea
          value={String(value ?? "")}
          disabled={!editable}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
        {field.description ? <span className="muted">{field.description}</span> : null}
      </div>
    );
  }

  if (field.type === "select") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <select
          value={String(value ?? "")}
          disabled={!editable}
          onChange={(event) => onChange(event.currentTarget.value)}
        >
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === "multi_select") {
    const selected = Array.isArray(value) ? value.map(String) : [];
    return (
      <div className="field">
        <label>{field.label}</label>
        <select
          multiple
          value={selected}
          disabled={!editable}
          onChange={(event) =>
            onChange(Array.from(event.currentTarget.selectedOptions, (option) => option.value))
          }
        >
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === "discord_channel" || field.type === "discord_role") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <input
          value={value === null || value === undefined ? "" : String(value)}
          disabled={!editable}
          placeholder={field.type === "discord_channel" ? "Discord channel ID" : "Discord role ID"}
          onChange={(event) => onChange(event.currentTarget.value || null)}
        />
        <span className="muted">
          Live Discord resource selectors require a separate host resource contract; the current ID is preserved safely.
        </span>
      </div>
    );
  }

  if (field.type === "collection") {
    return <CollectionEditor field={field} value={value} />;
  }

  return (
    <div className="field">
      <label>{field.label}</label>
      <input
        value={String(value ?? "")}
        disabled={!editable}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      {field.description ? <span className="muted">{field.description}</span> : null}
    </div>
  );
}

export function SchemaRenderer({
  schema,
  config,
  onSaveDocument,
}: {
  schema: ManagementSchema;
  config: SkillConfiguration;
  onSaveDocument?: SaveDocumentAction;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Record<string, unknown>>(
    () => structuredClone(config.values),
  );
  const [reviewing, setReviewing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<ManagementSaveResult | null>(null);

  useEffect(() => {
    setDraft(structuredClone(config.values));
    setReviewing(false);
    setSaveResult(null);
  }, [config.revision]);

  const collectionDriven = schema.sections.some((section) =>
    section.fields.some((field) => field.type === "collection" && field.collection),
  );
  const documentWritable = Boolean(schema.document?.writePath && onSaveDocument);

  const editableFields = useMemo(
    () => schema.sections.flatMap((section) =>
      section.fields.filter((field) => field.type !== "collection"),
    ),
    [schema.sections],
  );

  const changedFields = useMemo(
    () => editableFields
      .map((field) => ({
        field,
        before: valueAtPath(config.values, field.configPath),
        after: valueAtPath(draft, field.configPath),
      }))
      .filter((change) => !valuesEqual(change.before, change.after)),
    [config.values, draft, editableFields],
  );

  const summary = collectionDriven
    ? "Schema v" + schema.version + " · collection management"
    : "Schema v" + schema.version + " · config revision " + config.revision;

  async function confirmSave() {
    if (!onSaveDocument || changedFields.length === 0) {
      return;
    }

    setSaving(true);
    setSaveResult(null);
    try {
      const result = await onSaveDocument(draft);
      setSaveResult(result);
      if (result.ok) {
        setReviewing(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="row">
        <span className="badge">{summary}</span>
        <span className="badge">{schema.writeContract}</span>
      </div>

      <div className="section">
        {schema.sections.map((section) => (
          <section className="form-section" key={section.id}>
            <h2>{section.title}</h2>
            {section.description ? <p className="muted">{section.description}</p> : null}
            <div className="fields">
              {section.fields.map((field) => {
                const value = valueAtPath(draft, field.configPath);
                return (
                  <GenericField
                    key={field.configPath}
                    field={field}
                    value={value}
                    editable={documentWritable && field.type !== "collection"}
                    onChange={(nextValue) => {
                      setDraft((current) =>
                        setValueAtPath(current, field.configPath, nextValue),
                      );
                      setSaveResult(null);
                    }}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {saveResult ? (
        <div className="card">
          <h2>{saveResult.ok ? "Saved" : saveResult.kind === "conflict" ? "Configuration changed" : "Save failed"}</h2>
          <p className="muted">{saveResult.message}</p>
          {!saveResult.ok && saveResult.kind === "conflict" ? (
            <button className="button primary" onClick={() => router.refresh()}>
              Reload current configuration
            </button>
          ) : null}
        </div>
      ) : null}

      {collectionDriven ? (
        <div className="card">
          <h2>Collection operations are schema-driven</h2>
          <p className="muted">
            Create, edit, activation and deletion are routed through the contracts declared by the Skill.
            This page contains no Recurring Posts-specific business logic.
          </p>
        </div>
      ) : !documentWritable ? (
        <div className="card">
          <h2>Read-only configuration</h2>
          <p className="muted">
            This Skill exposes readable fields but no generic document write binding.
          </p>
        </div>
      ) : reviewing ? (
        <div className="card">
          <h2>Review changes</h2>
          {changedFields.length === 0 ? (
            <p className="muted">No configuration values have changed.</p>
          ) : (
            <div className="section">
              {changedFields.map(({ field, before, after }) => (
                <div className="row" key={field.configPath}>
                  <strong>{field.label}</strong>
                  <span className="muted">
                    {displayValue(before)} → {displayValue(after)}
                  </span>
                </div>
              ))}
            </div>
          )}
          <p className="muted">
            Save uses config revision {config.revision}. If Discord or another web session changed
            the configuration after this page loaded, GamerHQ rejects this write instead of overwriting it.
          </p>
          <div className="actions">
            <button
              className="button primary"
              disabled={saving || changedFields.length === 0}
              onClick={confirmSave}
            >
              {saving ? "Saving..." : "Confirm save"}
            </button>
            <button className="button" disabled={saving} onClick={() => setReviewing(false)}>
              Back
            </button>
          </div>
        </div>
      ) : (
        <button
          className="button primary"
          disabled={changedFields.length === 0}
          onClick={() => setReviewing(true)}
        >
          Review {changedFields.length || ""} change{changedFields.length === 1 ? "" : "s"}
        </button>
      )}
    </>
  );
}
