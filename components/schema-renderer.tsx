"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  DiscordChannelResource,
  DiscordRoleResource,
  ManagementCollectionActionResult,
  ManagementCollectionOperationName,
  ManagementCollectionSchema,
  ManagementField,
  ManagementSaveResult,
  ManagementScheduleHints,
  ManagementSchema,
  SkillConfiguration,
} from "../lib/platform-types";
import { collectionDraftReviewed, collectionPreview, collectionRevisionPayload } from "../lib/collection-review";
import { OptionInput } from "./option-input";

type SaveDocumentAction = (
  draft: Record<string, unknown>,
) => Promise<ManagementSaveResult>;

type CollectionAction = (
  collectionPath: string,
  operation: ManagementCollectionOperationName,
  payload: Record<string, unknown>,
) => Promise<ManagementCollectionActionResult>;

function OperationPreview({ data }: { data: Record<string, unknown> }) {
  const preview = collectionPreview(data);
  const state = data.state && typeof data.state === "object" ? data.state as Record<string, unknown> : null;
  const chat = state?.chat && typeof state.chat === "object" ? state.chat as Record<string, unknown> : null;
  const guildId = String(data.guildId ?? "");
  const channelId = String(chat?.channelId ?? "");
  const history = data.history && typeof data.history === "object" ? data.history as Record<string, unknown> : null;
  const occurrences = Array.isArray(history?.occurrences) ? history.occurrences as Record<string, unknown>[] : [];
  const nextSession = valueAtPath(state, "nextSession");
  const registered = valueAtPath(nextSession, "registered");
  const capacity = valueAtPath(state, "config.maxPlayers");
  const session = data.occurrence && typeof data.occurrence === "object" ? data.occurrence as Record<string, unknown> : null;
  const participants = session?.participants;
  return <>
    {preview.summary ? <p>{preview.summary}</p> : null}
    {preview.firstOccurrence ? <p>First event <time dateTime={preview.firstOccurrence.iso}>{preview.firstOccurrence.label}</time></p> : null}
    {preview.nextOccurrence ? <p>Next session <time dateTime={preview.nextOccurrence.iso}>{preview.nextOccurrence.label}</time></p> : null}
    {preview.upcomingOccurrences.length > 1 ? <details><summary>Upcoming sessions</summary><ul>
      {preview.upcomingOccurrences.map(item => <li key={item.iso}><time dateTime={item.iso}>{item.label}</time></li>)}
    </ul></details> : null}
    {preview.retention ? <p>{preview.retention}</p> : null}
    {state ? <div>
      <p>Status: {String(state.status ?? "Unknown")}</p>
      <p>Event members · {Array.isArray(state.members) ? state.members.length : "Unavailable"}</p>
      <p>Pending invitations · {Array.isArray(state.invited) ? state.invited.length : "Unavailable"}</p>
      {typeof registered === "number" && typeof capacity === "number" ? <p>Next session · {registered}/{capacity} registered</p> : null}
      <p>Event members register for future sessions. Invitations do not reserve a place.</p>
      {/^\d+$/.test(guildId) && /^\d+$/.test(channelId) ?
        <a className="button" href={`https://discord.com/channels/${guildId}/${channelId}`} target="_blank" rel="noreferrer">Open event chat</a>
        : valueAtPath(state, "config.chatEnabled") === false ? <p className="muted">Event chat is off.</p>
        : <p className="muted">Event chat synchronization is pending.</p>}
    </div> : null}
    {session ? <p>Session · {String(session.status)} · {Array.isArray(participants) ? participants.length :
      typeof participants === "string" && participants ? participants.split(",").length : 0} registered</p> : null}
    {history ? <div><h4>Session history</h4>{history.truncated === true ? <p>Showing recent sessions. Earlier records are retained.</p> : null}
      {occurrences.length ? <div className="collection"><table><thead><tr><th>Start</th><th>Status</th><th>Registered</th><th>Attended</th></tr></thead>
        <tbody>{occurrences.map(row => <tr key={String(row.id)}>
          <td>{typeof row.startAt === "number" ? new Date(row.startAt * 1000).toLocaleString() : "Unknown"}</td>
          <td>{String(row.status)}</td><td>{Array.isArray(row.participants) ? row.participants.length : 0}</td>
          <td>{Array.isArray(row.attendance) ? row.attendance.length : 0}</td></tr>)}</tbody></table></div> : <p>No occurrence history yet.</p>}
    </div> : null}
    {!history && !state && !session && !preview.summary && !preview.retention && !preview.firstOccurrence && !preview.nextOccurrence
      ? <details><summary>Details</summary><pre className="collection">{JSON.stringify(data, null, 2)}</pre></details> : null}
  </>;
}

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


function defaultValueForField(field: ManagementField): unknown {
  if (field.type === "boolean") return false;
  if (field.type === "integer") return field.minimum ?? 0;
  if (field.type === "schedule") return { type: "interval", seconds: 3600 };
  if (field.type === "multi_select") return [];
  if (field.type === "select") return field.options?.[0]?.value ?? "";
  return "";
}

function buildItemDraft(
  fields: ManagementField[],
  source?: Record<string, unknown>,
) {
  let draft: Record<string, unknown> = {};
  for (const field of fields) {
    const existing = source ? valueAtPath(source, field.configPath) : undefined;
    draft = setValueAtPath(
      draft,
      field.configPath,
      existing === undefined ? defaultValueForField(field) : existing,
    );
  }
  return draft;
}

const FALLBACK_SCHEDULE_HINTS: ManagementScheduleHints = {
  interval: {
    label: "Interval",
    fields: {
      seconds: {
        label: "Every N minutes",
        required: true,
        minimumInput: 1,
        inputUnit: "minutes",
        payloadUnit: "seconds",
      },
    },
  },
  daily: {
    label: "Daily",
    fields: {
      hour: { label: "Hour", required: true, min: 0, max: 23 },
      minute: { label: "Minute", required: true, min: 0, max: 59 },
      timezone: { label: "Timezone", required: true, help: "Use an IANA timezone." },
    },
  },
  weekly: {
    label: "Weekly",
    fields: {
      weekday: {
        label: "Day",
        required: true,
        options: [
          { value: 0, label: "Monday" },
          { value: 1, label: "Tuesday" },
          { value: 2, label: "Wednesday" },
          { value: 3, label: "Thursday" },
          { value: 4, label: "Friday" },
          { value: 5, label: "Saturday" },
          { value: 6, label: "Sunday" },
        ],
      },
      hour: { label: "Hour", required: true, min: 0, max: 23 },
      minute: { label: "Minute", required: true, min: 0, max: 59 },
      timezone: { label: "Timezone", required: true, help: "Use an IANA timezone." },
    },
  },
};

function defaultScheduleForMode(
  mode: string,
  hints: ManagementScheduleHints,
): Record<string, unknown> {
  const modeHint = hints[mode];
  const preset = modeHint?.presets?.[0]?.schedule;
  if (preset) {
    return structuredClone(preset);
  }

  const next: Record<string, unknown> = { type: mode };
  for (const [key, field] of Object.entries(modeHint?.fields ?? {})) {
    if (field.options?.length) {
      next[key] = field.options[0].value;
      continue;
    }
    if (field.minimumInput !== undefined) {
      next[key] =
        field.inputUnit === "minutes" && field.payloadUnit === "seconds"
          ? field.minimumInput * 60
          : field.minimumInput;
      continue;
    }
    if (field.min !== undefined) {
      next[key] = field.min;
      continue;
    }
    next[key] = key === "timezone" ? "UTC" : "";
  }
  return next;
}

function ScheduleInput({
  value,
  onChange,
  hints,
}: {
  value: unknown;
  onChange: (value: Record<string, unknown>) => void;
  hints?: ManagementScheduleHints;
}) {
  const scheduleHints =
    hints && Object.keys(hints).length > 0 ? hints : FALLBACK_SCHEDULE_HINTS;
  const modes = Object.entries(scheduleHints);
  const fallbackMode = modes[0]?.[0] ?? "interval";
  const schedule =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : defaultScheduleForMode(fallbackMode, scheduleHints);
  const type =
    typeof schedule.type === "string" && scheduleHints[schedule.type]
      ? schedule.type
      : fallbackMode;
  const activeHint = scheduleHints[type] ?? {};

  function updateField(key: string, nextValue: unknown) {
    onChange({ ...schedule, type, [key]: nextValue });
  }

  return (
    <div className="fields">
      <div className="field">
        <label>Type</label>
        <select
          value={type}
          onChange={(event) =>
            onChange(defaultScheduleForMode(event.currentTarget.value, scheduleHints))
          }
        >
          {modes.map(([mode, modeHint]) => (
            <option key={mode} value={mode}>
              {modeHint.label ?? mode}
            </option>
          ))}
        </select>
      </div>

      {activeHint.presets?.length ? (
        <div className="field" style={{ gridColumn: "1 / -1" }}>
          <label>Quick choices</label>
          <div className="actions">
            {activeHint.presets.map((preset) => (
              <button
                className="button"
                key={preset.label}
                type="button"
                onClick={() => onChange(structuredClone(preset.schedule))}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {Object.entries(activeHint.fields ?? {}).map(([key, fieldHint]) => {
        const rawValue = schedule[key];

        if (fieldHint.options?.length) {
          return (
            <div className="field" key={key}>
              <label>{fieldHint.label ?? key}</label>
              <select
                value={String(rawValue ?? fieldHint.options[0]?.value ?? "")}
                onChange={(event) => {
                  const option = fieldHint.options?.find(
                    (candidate) => String(candidate.value) === event.currentTarget.value,
                  );
                  updateField(key, option?.value ?? event.currentTarget.value);
                }}
              >
                {fieldHint.options.map((option) => (
                  <option key={String(option.value)} value={String(option.value)}>
                    {option.label}
                  </option>
                ))}
              </select>
              {fieldHint.help ? <span className="muted">{fieldHint.help}</span> : null}
            </div>
          );
        }

        const unitConverted =
          fieldHint.inputUnit === "minutes" && fieldHint.payloadUnit === "seconds";
        const numeric =
          typeof rawValue === "number" ||
          fieldHint.min !== undefined ||
          fieldHint.max !== undefined ||
          fieldHint.minimumInput !== undefined;

        if (numeric) {
          const displayNumber = unitConverted
            ? Math.round(Number(rawValue ?? 0) / 60)
            : Number(rawValue ?? fieldHint.minimumInput ?? fieldHint.min ?? 0);
          return (
            <div className="field" key={key}>
              <label>{fieldHint.label ?? key}</label>
              <input
                type="number"
                min={fieldHint.minimumInput ?? fieldHint.min}
                max={fieldHint.max}
                value={displayNumber}
                onChange={(event) => {
                  const entered = Number(event.currentTarget.value);
                  updateField(key, unitConverted ? entered * 60 : entered);
                }}
              />
              {fieldHint.help ? <span className="muted">{fieldHint.help}</span> : null}
            </div>
          );
        }

        return (
          <div className="field" key={key}>
            <label>{fieldHint.label ?? key}</label>
            <input
              value={String(rawValue ?? "")}
              onChange={(event) => updateField(key, event.currentTarget.value)}
            />
            {fieldHint.help ? <span className="muted">{fieldHint.help}</span> : null}
          </div>
        );
      })}
    </div>
  );
}

function DiscordResourceSelect({
  field,
  value,
  onChange,
  disabled = false,
  channels,
  roles,
}: {
  field: ManagementField;
  value: unknown;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  channels: DiscordChannelResource[];
  roles: DiscordRoleResource[];
}) {
  const current = value === null || value === undefined ? "" : String(value);
  const channelMode = field.type === "discord_channel";
  const known = channelMode
    ? channels.some((item) => item.id === current)
    : roles.some((item) => item.id === current);

  const channelGroups = useMemo(() => {
    const sorted = [...channels].sort((left, right) => {
      const leftCategory = left.categoryName ?? "";
      const rightCategory = right.categoryName ?? "";
      const categoryOrder = leftCategory.localeCompare(rightCategory);
      if (categoryOrder !== 0) return categoryOrder;
      if (left.position !== right.position) return left.position - right.position;
      return left.name.localeCompare(right.name);
    });

    const grouped = new Map<string, DiscordChannelResource[]>();
    for (const channel of sorted) {
      const key = channel.categoryName ?? "No category";
      const group = grouped.get(key) ?? [];
      group.push(channel);
      grouped.set(key, group);
    }
    return Array.from(grouped.entries());
  }, [channels]);

  const sortedRoles = useMemo(
    () =>
      [...roles].sort((left, right) => {
        if (left.position !== right.position) return right.position - left.position;
        return left.name.localeCompare(right.name);
      }),
    [roles],
  );

  return (
    <div className="field">
      <label>{field.label}</label>
      <select
        value={current}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value || null)}
      >
        <option value="">{channelMode ? "Select a channel" : "Select a role"}</option>
        {current && !known ? (
          <option value={current}>Unavailable ({current})</option>
        ) : null}
        {channelMode
          ? channelGroups.map(([categoryName, categoryChannels]) => (
              <optgroup key={categoryName} label={categoryName}>
                {categoryChannels.map((channel) => (
                  <option key={channel.id} value={channel.id}>
                    {"#" + channel.name + (channel.kind ? " · " + channel.kind : "")}
                  </option>
                ))}
              </optgroup>
            ))
          : sortedRoles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name +
                  (role.isDefault ? " (@everyone)" : "") +
                  (role.managed ? " (managed)" : "")}
              </option>
            ))}
      </select>
      {field.description ? <span className="muted">{field.description}</span> : null}
      <span className="muted">
        {channelMode
          ? "Channels are grouped by category and shown in Discord order."
          : "Roles are shown from highest to lowest Discord position."}
      </span>
    </div>
  );
}

function GenericItemInput({
  field,
  value,
  onChange,
  discordChannels,
  discordRoles,
  scheduleHints,
}: {
  field: ManagementField;
  value: unknown;
  onChange: (value: unknown) => void;
  discordChannels: DiscordChannelResource[];
  discordRoles: DiscordRoleResource[];
  scheduleHints?: ManagementScheduleHints;
}) {
  if (field.type === "select" || field.type === "multi_select") {
    return <OptionInput field={field} value={value} onChange={onChange} />;
  }
  if (field.type === "boolean") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
          <span>{Boolean(value) ? "Enabled" : "Disabled"}</span>
        </label>
      </div>
    );
  }

  if (field.type === "integer") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <input
          type="number"
          value={String(value ?? "")}
          min={field.minimum ?? undefined}
          max={field.maximum ?? undefined}
          onChange={(event) => onChange(Number(event.currentTarget.value))}
        />
      </div>
    );
  }

  if (field.type === "long_text") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <textarea
          value={String(value ?? "")}
          placeholder={field.description ?? undefined}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      </div>
    );
  }

  if (field.type === "discord_channel" || field.type === "discord_role") {
    return (
      <DiscordResourceSelect
        field={field}
        value={value}
        onChange={onChange}
        channels={discordChannels}
        roles={discordRoles}
      />
    );
  }

  if (field.type === "schedule") {
    return (
      <div className="field" style={{ gridColumn: "1 / -1" }}>
        <label>{field.label}</label>
        <ScheduleInput
          value={value}
          hints={scheduleHints}
          onChange={(schedule) => onChange(schedule)}
        />
      </div>
    );
  }

  return (
    <div className="field">
      <label>{field.label}</label>
      <input
        value={String(value ?? "")}
        placeholder={field.description ?? undefined}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </div>
  );
}

function CollectionEditor({
  field,
  value,
  onAction,
  discordChannels,
  discordRoles,
  scheduleHints,
}: {
  field: ManagementField;
  value: unknown;
  onAction?: CollectionAction;
  discordChannels: DiscordChannelResource[];
  discordRoles: DiscordRoleResource[];
  scheduleHints?: ManagementScheduleHints;
}) {
  const router = useRouter();
  const collection = field.collection as ManagementCollectionSchema | undefined | null;
  const items = Array.isArray(value) ? value : [];
  const [editor, setEditor] = useState<{
    mode: "create" | "edit";
    itemId?: unknown;
    revisionPayload?: Record<string, unknown>;
    requestId?: string;
    draft: Record<string, unknown>;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [reviewedDraft, setReviewedDraft] = useState<string | null>(null);
  const [result, setResult] = useState<ManagementCollectionActionResult | null>(null);
  const [deleteState, setDeleteState] = useState<{
    itemId: unknown;
    title: string;
    preview?: Record<string, unknown>;
    revisionPayload?: Record<string, unknown>;
  } | null>(null);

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

  const collectionSchema = collection;
  const ops = collectionSchema.operations;
  const cancelsSession = ops.deleteContract === "event-manager.occurrences-delete.v1";

  function identityPayload(itemId: unknown) {
    return { [collectionSchema.itemIdPayloadKey]: itemId };
  }

  function revisionPayload(source: Record<string, unknown>) {
    try {
      return collectionRevisionPayload(collectionSchema, source);
    } catch {
      setResult({ ok: false, kind: "error", message: "Reload this item before changing it; its revision is unavailable." });
      return null;
    }
  }

  async function execute(
    operation: ManagementCollectionOperationName,
    payload: Record<string, unknown>,
  ) {
    if (!onAction) {
      return {
        ok: false,
        kind: "unsupported",
        message: "Live collection actions are not connected.",
      } satisfies ManagementCollectionActionResult;
    }

    setPending(true);
    setResult(null);
    try {
      const next = await onAction(field.configPath, operation, payload);
      setResult(next);
      if (next.ok && ["create", "update", "setActive", "delete"].includes(operation)) {
        setEditor(null);
        if (operation === "delete") setDeleteState(null);
        router.refresh();
      }
      return next;
    } finally {
      setPending(false);
    }
  }

  async function previewDraft() {
    if (!editor || !ops.validateContract) return;
    const payload = {
      ...(editor.mode === "edit" && editor.itemId !== undefined
        ? identityPayload(editor.itemId)
        : {}),
      ...editor.draft,
      ...editor.revisionPayload,
    };
    const draftSnapshot = JSON.stringify(editor.draft);
    const validated = await execute("validate", payload);
    setReviewedDraft(validated.ok ? draftSnapshot : null);
  }

  async function saveDraft() {
    if (!editor) return;
    if (!collectionDraftReviewed(collectionSchema.previewRequired, editor.draft, reviewedDraft)) return;
    const payload = {
      ...(editor.mode === "edit" && editor.itemId !== undefined
        ? identityPayload(editor.itemId)
        : {}),
      ...editor.draft,
      ...editor.revisionPayload,
      ...(editor.mode === "create" && collectionSchema.createRequestIdKey
        ? { [collectionSchema.createRequestIdKey]: editor.requestId } : {}),
    };
    await execute(editor.mode === "create" ? "create" : "update", payload);
  }

  async function beginEdit(
    itemId: unknown,
    fallback: Record<string, unknown>,
  ) {
    setReviewedDraft(null);
    if (!ops.getContract) {
      const revision = revisionPayload(fallback);
      if (!revision) return;
      setEditor({
        mode: "edit",
        itemId,
        draft: buildItemDraft(collectionSchema.itemFields, fallback),
        revisionPayload: revision,
      });
      return;
    }

    const fetched = await execute("get", identityPayload(itemId));
    if (!fetched.ok || !fetched.data) {
      return;
    }

    const candidate = collectionSchema.itemReadPath
      ? valueAtPath(fetched.data, collectionSchema.itemReadPath)
      : fetched.data;
    const source =
      candidate && typeof candidate === "object" && !Array.isArray(candidate)
        ? (candidate as Record<string, unknown>)
        : fallback;

    const revision = revisionPayload(source);
    if (!revision) return;
    setEditor({
      mode: "edit",
      itemId,
      draft: buildItemDraft(collectionSchema.itemFields, source),
      revisionPayload: revision,
    });
  }

  async function beginDelete(itemId: unknown, title: string) {
    if (!ops.deletePreviewContract) {
      setDeleteState({ itemId, title });
      return;
    }
    const preview = await execute("deletePreview", identityPayload(itemId));
    if (preview.ok) {
      const revision = revisionPayload(preview.data ?? {});
      if (!revision) return;
      setDeleteState({ itemId, title, preview: preview.data,
        revisionPayload: revision });
    }
  }

  return (
    <div className="field" style={{ gridColumn: "1 / -1" }}>
      <div className="row">
        <div>
          <label>{field.label}</label>
          <div className="muted">
            {items.length}{collectionSchema.maxItems ? " / " + collectionSchema.maxItems : ""} configured
          </div>
        </div>
        {ops.createContract ? <button
          className="button primary"
          disabled={!onAction || pending}
          onClick={() => {
            setReviewedDraft(null);
            setEditor((current) =>
              current?.mode === "create"
                ? null
                : { mode: "create", draft: buildItemDraft(collectionSchema.itemFields), requestId: crypto.randomUUID() },
            );
          }}
        >
          {editor?.mode === "create" ? "Close" : "Create"}
        </button> : null}
      </div>

      {editor ? (
        <div className="card section">
          <div className="row">
            <div>
              <div className="eyebrow">{editor.mode === "create" ? "Create" : "Edit"}</div>
              <h3>{editor.mode === "create" ? "New item" : "Edit item"}</h3>
            </div>
          </div>

          <div className="fields">
            {collectionSchema.itemFields.map((itemField) => (
              <GenericItemInput
                key={itemField.configPath}
                field={itemField}
                value={valueAtPath(editor.draft, itemField.configPath)}
                onChange={(nextValue) =>
                  setEditor((current) =>
                    current
                      ? {
                          ...current,
                          draft: setValueAtPath(current.draft, itemField.configPath, nextValue),
                        }
                      : current,
                  )
                }
                discordChannels={discordChannels}
                discordRoles={discordRoles}
                scheduleHints={scheduleHints}
              />
            ))}
          </div>

          <div className="actions section">
            {ops.validateContract ? (
              <button className="button" disabled={pending} onClick={previewDraft}>
                {pending ? "Working..." : "Preview / Validate"}
              </button>
            ) : null}
            <button
              className="button primary"
              disabled={pending || (editor.mode === "edit" && !ops.updateContract) ||
                !collectionDraftReviewed(collectionSchema.previewRequired, editor.draft, reviewedDraft)}
              onClick={saveDraft}
            >
              {pending
                ? "Saving..."
                : editor.mode === "create"
                  ? "Confirm creation"
                  : "Confirm changes"}
            </button>
            <button className="button" disabled={pending} onClick={() => setEditor(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {result ? (
        <div className="card section">
          <strong>{result.ok ? "Done" : "Could not complete operation"}</strong>
          <p className="muted">{result.message}</p>
          {result.ok && result.data ? (
            <OperationPreview data={result.data} />
          ) : null}
        </div>
      ) : null}

      {deleteState ? (
        <div className="card section">
          <h3>{cancelsSession ? "Cancel" : "Delete"} {deleteState.title}?</h3>
          <p className="muted">
            Review the retention details below before confirming.
          </p>
          {deleteState.preview ? (
            <OperationPreview data={deleteState.preview} />
          ) : null}
          <div className="actions">
            <button
              className="button primary"
              disabled={pending || !ops.deleteContract}
              onClick={() => execute("delete", { ...identityPayload(deleteState.itemId), ...deleteState.revisionPayload })}
            >
              {pending ? "Saving..." : cancelsSession ? "Confirm session cancellation" : "Confirm delete"}
            </button>
            <button className="button" disabled={pending} onClick={() => setDeleteState(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div className="section">
        {items.length === 0 ? (
          <div className="collection">No items configured yet.</div>
        ) : (
          <div className="grid">
            {items.map((item, index) => {
              const itemRecord =
                item && typeof item === "object" && !Array.isArray(item)
                  ? (item as Record<string, unknown>)
                  : {};
              const itemId = valueAtPath(itemRecord, collectionSchema.itemIdPath);
              const title = String(valueAtPath(itemRecord, collectionSchema.titlePath) ?? "Item " + (index + 1));
              const status = collectionSchema.statusPath
                ? String(valueAtPath(itemRecord, collectionSchema.statusPath) ?? "")
                : "";
              const summary = collectionSchema.summaryPath
                ? String(valueAtPath(itemRecord, collectionSchema.summaryPath) ?? "")
                : "";
              const active = Boolean(valueAtPath(itemRecord, "active"));

              return (
                <div className="card" key={String(itemId ?? index)}>
                  <div className="row">
                    <strong>{title}</strong>
                    {status ? <span className={"badge " + (active ? "success" : "warning")}>{status}</span> : null}
                  </div>
                  {summary ? <p className="muted">{summary}</p> : null}
                  <div className="actions">
                    {ops.getContract && itemId !== undefined ? <button className="button" disabled={pending}
                      onClick={() => execute("get", identityPayload(itemId))}>Details and history</button> : null}
                    {ops.getContract && ops.updateContract && itemId !== undefined ? (
                      <button
                        className="button"
                        disabled={pending}
                        onClick={() => beginEdit(itemId, itemRecord)}
                      >
                        Edit
                      </button>
                    ) : null}
                    {ops.setActiveContract && itemId !== undefined ? (
                      <button
                        className="button"
                        disabled={pending}
                        onClick={() => {
                          const revision = revisionPayload(itemRecord);
                          if (!revision) return;
                          execute("setActive", {
                            ...identityPayload(itemId),
                            ...revision,
                            active: !active,
                          });
                        }}
                      >
                        {active ? "Pause" : "Resume"}
                      </button>
                    ) : null}
                    {ops.deleteContract && itemId !== undefined &&
                        (!cancelsSession || status === "scheduled" || status === "active") ? (
                      <button
                        className="button"
                        disabled={pending}
                        onClick={() => beginDelete(itemId, title)}
                      >
                        {cancelsSession ? "Cancel session" : "Delete"}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function GenericField({
  field,
  value,
  editable,
  onChange,
  onCollectionAction,
  discordChannels,
  discordRoles,
  collectionScheduleHints,
}: {
  field: ManagementField;
  value: unknown;
  editable: boolean;
  onChange: (value: unknown) => void;
  onCollectionAction?: CollectionAction;
  discordChannels: DiscordChannelResource[];
  discordRoles: DiscordRoleResource[];
  collectionScheduleHints: Record<string, ManagementScheduleHints>;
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

  if (field.type === "select" || field.type === "multi_select") {
    return <OptionInput field={field} value={value} onChange={onChange} disabled={!editable} />;
  }

  if (field.type === "discord_channel" || field.type === "discord_role") {
    return (
      <DiscordResourceSelect
        field={field}
        value={value}
        disabled={!editable}
        onChange={onChange}
        channels={discordChannels}
        roles={discordRoles}
      />
    );
  }

  if (field.type === "collection") {
    return (
      <CollectionEditor
        field={field}
        value={value}
        onAction={onCollectionAction}
        discordChannels={discordChannels}
        discordRoles={discordRoles}
        scheduleHints={collectionScheduleHints[field.configPath]}
      />
    );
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
  onCollectionAction,
  discordChannels = [],
  discordRoles = [],
  collectionScheduleHints = {},
}: {
  schema: ManagementSchema;
  config: SkillConfiguration;
  onSaveDocument?: SaveDocumentAction;
  onCollectionAction?: CollectionAction;
  discordChannels?: DiscordChannelResource[];
  discordRoles?: DiscordRoleResource[];
  collectionScheduleHints?: Record<string, ManagementScheduleHints>;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Record<string, unknown>>(
    () => structuredClone(config.values),
  );
  const [reviewing, setReviewing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<ManagementSaveResult | null>(null);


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
                    onCollectionAction={onCollectionAction}
                    discordChannels={discordChannels}
                    discordRoles={discordRoles}
                    collectionScheduleHints={collectionScheduleHints}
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
