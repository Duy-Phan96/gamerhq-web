import assert from "node:assert/strict";
import test from "node:test";
import { coversIn, keepWarm, warmUp } from "../lib/warm-up.ts";

const answers = (pages: Record<string, string | number>, asked: string[]) => (async (url: string) => {
  const path = url.replace("http://site", "");
  asked.push(path);
  const answer = pages[path] ?? 502;
  return new Response(typeof answer === "string" ? answer : "", { status: typeof answer === "string" ? 200 : answer });
}) as unknown as typeof fetch;

test("finds every cover of a page once", () => {
  assert.deepEqual(coversIn('<img src="/covers/big/co1" srcset="/covers/small/co1 90w, /covers/big/co1 264w">'), ["/covers/big/co1", "/covers/small/co1"]);
  assert.deepEqual(coversIn("<p>No cover</p>"), []);
});

test("opens the pages and their covers, also when one cover fails", async () => {
  const asked: string[] = [];
  const load = answers({ "/": "/covers/big/co1 /covers/big/co2", "/games": "/covers/small/co3", "/covers/big/co2": "x", "/covers/small/co3": "x" }, asked);
  await warmUp("http://site", true, load);
  assert.deepEqual(asked.sort(), ["/", "/covers/big/co1", "/covers/big/co2", "/covers/small/co3", "/games"]);
});

test("later rounds leave the covers out, and a page that fails is reported", async () => {
  const asked: string[] = [];
  await warmUp("http://site", false, answers({ "/": "/covers/big/co1", "/games": "" }, asked));
  assert.deepEqual(asked.sort(), ["/", "/games"]);
  await assert.rejects(warmUp("http://site", true, answers({ "/": "" }, [])), /\/games answered 502/);
});

test("tries again soon until the first round worked, then every four minutes", async () => {
  const waits: number[] = [];
  const rounds: boolean[] = [];
  const results = [false, true, false];
  await new Promise<void>((end) => {
    keepWarm("http://site", async (_origin, covers) => {
      rounds.push(covers);
      if (!results[rounds.length - 1]) throw new Error("away");
    }, (next, ms) => {
      waits.push(ms);
      if (rounds.length < results.length) void next(); else end();
    });
  });
  assert.deepEqual(rounds, [true, true, false]);
  assert.deepEqual(waits, [1_000, 5_000, 240_000, 240_000]);
});
