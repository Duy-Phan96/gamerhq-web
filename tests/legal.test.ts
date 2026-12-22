import assert from "node:assert/strict";
import test from "node:test";
import { readOperator } from "../lib/legal.ts";

const complete = {
  GAMERHQ_LEGAL_NAME: " Alex Example ", GAMERHQ_LEGAL_STREET: "Example Street 1", GAMERHQ_LEGAL_CITY: "12345 Example City",
  GAMERHQ_LEGAL_COUNTRY: "Germany", GAMERHQ_LEGAL_EMAIL: "hello@example.com", GAMERHQ_LEGAL_HOSTING: "Example Hosting, Germany",
};

test("legal pages exist only with every detail of the operator", () => {
  assert.equal(readOperator(complete)?.name, "Alex Example");
  assert.equal(readOperator({}), null);
  for (const key of Object.keys(complete)) assert.equal(readOperator({ ...complete, [key]: " " }), null, key);
  for (const email of ["hello", "a@b", "a b@example.com", "a@example.com?bcc=x@y.z\"", "<a@example.com>"]) {
    assert.equal(readOperator({ ...complete, GAMERHQ_LEGAL_EMAIL: email }), null, email);
  }
});
