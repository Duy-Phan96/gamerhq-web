import assert from "node:assert/strict";
import test from "node:test";
import { donationLink } from "../lib/donations.ts";

test("without a known address there is no way to donate", () => {
  for (const value of [undefined, "", " ", "true", "http://ko-fi.com/example", "https://ko-fi.com/", "https://ko-fi.com.evil.example/a", "https://user@ko-fi.com/a", "https://www.paypal.com/signin", "javascript:alert(1)"]) {
    assert.equal(donationLink(value), null, String(value));
  }
  assert.equal(donationLink("https://ko-fi.com/example"), "https://ko-fi.com/example");
  assert.equal(donationLink("https://www.paypal.com/donate/?hosted_button_id=ABC"), "https://www.paypal.com/donate/?hosted_button_id=ABC");
});
