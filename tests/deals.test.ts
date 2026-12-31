import assert from "node:assert/strict";
import test from "node:test";
import { parseDeals, runningDeals } from "../lib/public-data.ts";

const deal = {
  id: "0f3a", title: "Mouse", category: "Mouse & Keyboard", partner: "Instant Gaming", price: 10, regularPrice: 40, currency: "EUR",
  discount: 75, note: null, url: "https://example.com/mouse", postedAt: "2027-01-15T08:00:00Z", endsAt: "2027-01-31T23:00:00Z",
};

test("deals keep their fields, without the shop's picture and without unsafe links", () => {
  const more = { ...deal, id: "2", price: null, regularPrice: null, discount: null, endsAt: null };
  assert.deepEqual(parseDeals({ deals: [{ ...deal, image: "https://shop.example/a.png" }, more] }), [deal, more]);
  for (const url of ["http://example.com", "javascript:alert(1)", "https://a:b@example.com", null]) assert.deepEqual(parseDeals({ deals: [{ ...deal, url }] }), []);
  assert.deepEqual(parseDeals({ deals: [] }), []);
  assert.equal(parseDeals({}), null);
});

test("the app gets one category or all, and never a deal that has ended", () => {
  const game = { ...deal, id: "2", category: "Games", endsAt: null };
  const ids = (category: string | null, at: string) => runningDeals([deal, game], category, Date.parse(at)).map(({ id }) => id);
  assert.deepEqual(ids(null, "2027-01-20T00:00:00Z"), ["0f3a", "2"]);
  assert.deepEqual(ids("Mouse & Keyboard", "2027-01-20T00:00:00Z"), ["0f3a"]);
  assert.deepEqual(ids("Other", "2027-01-20T00:00:00Z"), []);
  assert.deepEqual(ids(null, "2027-02-01T00:00:00Z"), ["2"]);
});
