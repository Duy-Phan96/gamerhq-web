import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { DESIGNED, OPEN_ACHIEVEMENTS, designedPicture, withKeys } from "../lib/achievement-pictures.ts";

const folder = new URL("../public/achievements/", import.meta.url);
const SIZE = 384;
const MOST_BYTES = 60_000;

/** Width and height of a WebP file, or null. */
function webpSize(file: Buffer): [number, number] | null {
  if (file.length < 30 || file.toString("latin1", 0, 4) !== "RIFF" || file.toString("latin1", 8, 12) !== "WEBP") return null;
  const kind = file.toString("latin1", 12, 16);
  if (kind === "VP8X") return [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1];
  if (kind === "VP8L") return [(file.readUInt32LE(21) & 0x3fff) + 1, ((file.readUInt32LE(21) >>> 14) & 0x3fff) + 1];
  return kind === "VP8 " ? [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff] : null;
}

test("a designed picture is used once it is there, never for an achievement that is not open", () => {
  assert.equal(designedPicture("Voice Regular", ["voice-regular"]), "/achievements/voice-regular.webp");
  assert.equal(designedPicture("Voice Regular", []), null);
  assert.equal(designedPicture("Something hidden", ["something-hidden"]), null);
});

test("the folder holds exactly the listed pictures, in the agreed format", () => {
  const files = existsSync(folder) ? readdirSync(folder) : [];
  assert.deepEqual(files.sort(), DESIGNED.map((key) => `${key}.webp`).sort());
  for (const name of files) {
    assert.ok(OPEN_ACHIEVEMENTS.some((open) => `${open}.webp` === name), `${name} does not belong to an open achievement`);
    const file = readFileSync(new URL(name, folder));
    assert.deepEqual(webpSize(file), [SIZE, SIZE], name);
    assert.ok(file.length <= MOST_BYTES, `${name} has ${file.length} bytes`);
  }
});

test("the app gets a key for open achievements only", () => {
  const given = [{ name: "Voice Regular", times: 1 }, { name: "Something hidden", times: 1 }, { name: "Dailies", times: 1 }];
  assert.deepEqual(withKeys(given), [{ ...given[0], key: "voice-regular" }, given[1], given[2]]);
  assert.deepEqual(withKeys([{ name: "Voice Regular", secret: true }]), [{ name: "Voice Regular", secret: true }]);
});
