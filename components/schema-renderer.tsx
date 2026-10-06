"use client";

import { useMemo, useState } from "react";
import type {
  ManagementCollectionSchema,
  ManagementField,
  ManagementSchema,
  SkillConfiguration,
} from "../lib/platform-types";

function valueAtPath(value: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, part) => {
    if (!current || typeof current !== "object") return undefined;
    return (current as Record<string, unknown>)[part];
  }, value);
}

function fieldValue(config: SkillConfiguration, field: ManagementField) {
  const nested = valueAtPath(config.values, field.configPath);
  return nested === undefined ? config.values[field.configPath] : nested;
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
        <select defaultValue="">
          <option value="">Select a channel</option>
          <option value="general">#general</option>
          <option value="announcements">#announcements</option>
        </select>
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

function GenericField({ field, config }: { field: ManagementField; config: SkillConfiguration }) {
  const value = fieldValue(config, field);

  if (field.type === "boolean") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <label className="checkbox">
          <input type="checkbox" defaultChecked={Boolean(value)} />
          <span>{Boolean(value) ? "Enabled" : "Disabled"}</span>
        </label>
      </div>
    );
  }

  if (field.type === "integer") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <input type="number" defaultValue={Number(value ?? 0)} min={field.minimum ?? undefined} max={field.maximum ?? undefined} />
      </div>
    );
  }

  if (field.type === "long_text") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <textarea defaultValue={String(value ?? "")} />
      </div>
    );
  }

  if (field.type === "discord_channel") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <select defaultValue={String(value ?? "")}>
          <option value="">Select a channel</option>
          <option value="achievements">#🏆・achievements</option>
          <option value="general">#general</option>
        </select>
      </div>
    );
  }

  if (field.type === "collection") {
    return <CollectionEditor field={field} value={value} />;
  }

  return (
    <div className="field">
      <label>{field.label}</label>
      <input defaultValue={String(value ?? "")} />
    </div>
  );
}

export function SchemaRenderer({ schema, config }: { schema: ManagementSchema; config: SkillConfiguration }) {
  const [reviewing, setReviewing] = useState(false);
  const collectionDriven = schema.sections.some((section) =>
    section.fields.some((field) => field.type === "collection" && field.collection),
  );
  const summary = useMemo(
    () => collectionDriven
      ? "Schema v" + schema.version + " · collection management"
      : "Schema v" + schema.version + " · config revision " + config.revision,
    [schema.version, config.revision, collectionDriven],
  );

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
              {section.fields.map((field) => (
                <GenericField key={field.configPath} field={field} config={config} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {collectionDriven ? (
        <div className="card">
          <h2>Collection operations are schema-driven</h2>
          <p className="muted">
            Create, edit, activation and deletion are routed through the contracts declared by the Skill.
            This page contains no Recurring Posts-specific business logic.
          </p>
        </div>
      ) : reviewing ? (
        <div className="card">
          <h2>Review changes</h2>
          <p className="muted">
            The real host call will submit the complete validated draft with expectedRevision={config.revision}.
            A stale revision must be rejected instead of overwriting a newer Discord or web edit.
          </p>
          <div className="actions">
            <button className="button primary">Confirm save (prototype)</button>
            <button className="button" onClick={() => setReviewing(false)}>Back</button>
          </div>
        </div>
      ) : (
        <button className="button primary" onClick={() => setReviewing(true)}>Review changes</button>
      )}
    </>
  );
}
