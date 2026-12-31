import assert from "node:assert/strict";
import test from "node:test";
import { deletionMail, readOperator } from "../lib/legal.ts";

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

test("phone and tax number are optional", () => {
  assert.deepEqual([readOperator(complete)?.phone, readOperator(complete)?.vatId], [null, null]);
  const full = readOperator({ ...complete, GAMERHQ_LEGAL_PHONE: " +49 30 000000 ", GAMERHQ_LEGAL_VAT_ID: "DE000000000" });
  assert.deepEqual([full?.phone, full?.vatId], ["+49 30 000000", "DE000000000"]);
});

test("the deletion email goes to the operator and asks for the Discord name", () => {
  const mail = new URL(deletionMail("hello@example.com"));
  assert.equal(mail.pathname, "hello@example.com");
  assert.match(mail.searchParams.get("body") ?? "", /My Discord username:/);
});
