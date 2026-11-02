"use client";

import { createElement as h, useId } from "react";
import type { ChangeEvent } from "react";
import type { ManagementField } from "../lib/platform-types.ts";

/** Shared document/collection input; weekday semantics stay in the Skill. */
export function OptionInput({ field, value, onChange, disabled = false }: {
  field: ManagementField;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
}) {
  const id = useId();
  if (field.type === "select") {
    return h("div", { className: "field" },
      h("label", { htmlFor: id }, field.label),
      h("select", { id, value: String(value ?? ""), disabled,
        onChange: (event: ChangeEvent<HTMLSelectElement>) => onChange(event.currentTarget.value) },
        (field.options ?? []).map(option => h("option", { key: option.value, value: option.value }, option.label))));
  }
  const selected = Array.isArray(value) ? value.map(String) : [];
  return h("fieldset", { className: "field multi-choice", disabled },
    h("legend", null, field.label),
    (field.options ?? []).map(option => h("label", { key: option.value, className: "choice" },
      h("input", { type: "checkbox", checked: selected.includes(option.value),
        onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.checked
          ? [...selected, option.value] : selected.filter(item => item !== option.value)) }), option.label)));
}
