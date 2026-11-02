import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { OptionInput } from "../components/option-input.ts";
import type { ManagementField } from "../lib/platform-types.ts";

test("weekday selector renders seven independent labelled controls and selected values", () => {
  const field: ManagementField = { key: "weekdays", configPath: "weekdays", label: "Recurring weekdays", type: "multi_select",
    options: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((label, index) =>
      ({ label, value: String(index) })) };
  const html = renderToStaticMarkup(createElement(OptionInput, { field, value: ["0", "2", "4"], onChange: () => {} }));
  assert.equal((html.match(/type="checkbox"/g) ?? []).length, 7);
  assert.equal((html.match(/checked=""/g) ?? []).length, 3);
  assert.match(html, /<legend>Recurring weekdays<\/legend>/);
  assert.match(html, /<label[^>]*><input[^>]*\/>Monday<\/label>/);
  assert.doesNotMatch(html, /<select/);
  const disabled = renderToStaticMarkup(createElement(OptionInput, { field, value: [], disabled: true, onChange: () => {} }));
  assert.match(disabled, /<fieldset[^>]*disabled=""/);
});

test("event type select renders exactly the schema's primary choices with an associated label", () => {
  const field: ManagementField = { key: "kind", configPath: "kind", label: "Event type", type: "select",
    options: [{ value: "once", label: "One-time Event" }, { value: "recurring", label: "Recurring Event" }] };
  const html = renderToStaticMarkup(createElement(OptionInput, { field, value: "recurring", onChange: () => {} }));
  assert.equal((html.match(/<option/g) ?? []).length, 2);
  assert.match(html, /value="recurring" selected=""/);
  const labelId = /<label for="([^"]+)"/.exec(html)?.[1];
  assert.ok(labelId);
  assert.ok(html.includes(`id="${labelId}"`));
});
