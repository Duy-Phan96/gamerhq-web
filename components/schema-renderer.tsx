"use client";

import { useMemo, useState } from "react";
import type { ManagementField, ManagementSchema, SkillConfiguration } from "../lib/platform-types";

function fieldValue(config: SkillConfiguration, field: ManagementField) {
  return config.values[field.configPath];
}

function GenericField({
  field,
  config,
}: {
  field: ManagementField;
  config: SkillConfiguration;
}) {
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
        <input\n          type="number"\n          defaultValue={Number(value ?? 0)}\n          min={field.minimum ?? undefined}\n          max={field.maximum ?? undefined}\n        />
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
    const count = Array.isArray(value) ? value.length : 0;
    return (
      <div className="field">
        <label>{field.label}</label>
        <div className="collection">
          {count} item{count === 1 ? "" : "s"} · generic collection editor follows in a later schema revision.
        </div>
      </div>
    );
  }

  return (
    <div className="field">
      <label>{field.label}</label>
      <input defaultValue={String(value ?? "")} />
    </div>
  );
}

export function SchemaRenderer({
  schema,
  config,
}: {
  schema: ManagementSchema;
  config: SkillConfiguration;
}) {
  const [reviewing, setReviewing] = useState(false);
  const summary = useMemo(
    () => `Schema v${schema.version} · config revision ${config.revision}`,
    [schema.version, config.revision],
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

      {reviewing ? (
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
