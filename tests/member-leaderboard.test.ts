import assert from "node:assert/strict";
import test from "node:test";
import { getMemberBoard, saveSection } from "../lib/member-profile.ts";
import { parseMemberBoard, parseRows } from "../lib/member-leaderboard.ts";

const row = { place: 1, name: "Nova", rank: "Gold III", level: 13, isMe: false };

test("only rows with a name and level are used, and XP or IDs never reach the page", () => {
  const body = { visible: true, place: 2, entries: [{ ...row, totalXp: 5, id: "1" }, { ...row, place: 2, isMe: true }, { ...row, name: null }, null, { name: "x" }] };
  assert.deepEqual(parseMemberBoard(body), { visible: true, place: 2, entries: [row, { ...row, place: 2, isMe: true }] });
  assert.equal(parseMemberBoard({ entries: [] }), null);
  assert.equal(parseMemberBoard({ visible: true }), null);
});

test("an older bot sends no places", () => {
  assert.deepEqual(parseRows([{ name: "Nova", rank: null, level: 3, totalXp: 9 }]), [{ place: 1, name: "Nova", rank: null, level: 3, isMe: false }]);
});

test("the member list needs the member's own sign-in", async () => {
  const settings = { url: "http://bot", secret: "s" };
  const seen: string[] = [];
  const bot = (status: number, body: unknown) => (async (url: URL, init: RequestInit) => {
    seen.push(`${url.pathname} ${new Headers(init.headers).get("X-Discord-Access-Token")}`);
    return Response.json(body, { status });
  }) as unknown as typeof fetch;
  const answer = await getMemberBoard("token", settings, bot(200, { visible: false, place: null, entries: [row] }));
  assert.deepEqual(answer, { state: "ok", board: { visible: false, place: null, entries: [row] } });
  assert.deepEqual(await getMemberBoard("token", settings, bot(403, { code: "not_a_member" })), { state: "refused", code: "not_a_member" });
  assert.deepEqual(seen, Array(2).fill("/public/v1/me/leaderboard token"));
});

test("hiding also ends the public entry, showing again does not bring it back", async () => {
  const settings = { url: "http://bot", secret: "s" };
  let sent: string[] = [];
  const bot = (refused?: string) => (async (url: URL, init: RequestInit) => {
    const section = url.pathname.split("/").at(-1)!;
    sent.push(`${section} ${init.body}`);
    return section === refused ? Response.json({ code: "too_many" }, { status: 429 }) : Response.json({ saved: true });
  }) as unknown as typeof fetch;
  assert.equal((await saveSection("card", '{"visible":false}', "t", settings, bot())).ok, true);
  assert.deepEqual(sent, ['leaderboard {"visible":false}', 'card {"visible":false}']);
  sent = [];
  assert.deepEqual(await saveSection("card", '{"visible":false}', "t", settings, bot("leaderboard")), { ok: false, code: "too_many" });
  assert.deepEqual(sent, ['leaderboard {"visible":false}']);
  sent = [];
  await saveSection("card", '{"visible":true}', "t", settings, bot());
  assert.deepEqual(sent, ['card {"visible":true}']);
});
