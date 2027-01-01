import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const COMMIT = "a".repeat(40);
const ACCESS = "host 192.0.2.1\nport 22\nhostkey ssh-ed25519 AAAA\n-----BEGIN OPENSSH PRIVATE KEY-----\nx\n-----END OPENSSH PRIVATE KEY-----\n";

/** Runs the client with a made-up ssh. `ssh` is the script that plays the server; $TRIES counts the connections. */
function release(ssh: string, operation = "deploy") {
  const folder = mkdtempSync(join(tmpdir(), "release-"));
  const program = (name: string, text: string) => {
    writeFileSync(join(folder, name), `#!/usr/bin/env bash\n${text}\n`);
    chmodSync(join(folder, name), 0o755);
  };
  program("ssh-keygen", "exit 0");
  program("ssh", `echo x >> "${folder}/tries"; TRIES=$(wc -l < "${folder}/tries"); ${ssh}`);
  const archive = join(folder, "image.tar.gz");
  writeFileSync(archive, Buffer.alloc(3_000_000, 1));
  const run = spawnSync("bash", ["scripts/website-release-client.sh", "staging", operation, COMMIT, archive], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${folder}:${process.env.PATH}`, RELEASE_ACCESS: ACCESS, UPLOAD_CHECK_SECONDS: "1", UPLOAD_MIN_BYTES: "2000000" },
  });
  const tries = existsSync(join(folder, "tries")) ? readFileSync(join(folder, "tries"), "utf8").trim().split("\n").length : 0;
  return { status: run.status, output: run.stdout + run.stderr, tries };
}

test("a fast upload needs one connection and prints the answer of the server", () => {
  const { status, output, tries } = release('echo "WEB_ACTIVE $(wc -c)"');
  assert.equal(status, 0);
  assert.match(output, /WEB_ACTIVE 3000000/);
  assert.equal(tries, 1);
});

test("a slow upload is cut off and sent again in full", () => {
  const { status, output, tries } = release('if [ "$TRIES" = 1 ]; then sleep 3; wc -c >/dev/null; echo checksum mismatch; exit 1; fi; echo "WEB_ACTIVE $(wc -c)"');
  assert.equal(status, 0, output);
  assert.match(output, /Too slow[\s\S]*WEB_ACTIVE 3000000/);
  assert.equal(tries, 2);
});

test("a refusal of the server is not repeated", () => {
  for (const ssh of ["cat >/dev/null; echo WEB_RELEASE_FAILED; exit 1", "echo WEB_RELEASE_FAILED; exit 1"]) {
    const { status, output, tries } = release(ssh);
    assert.equal(status, 1);
    assert.match(output, /WEB_RELEASE_FAILED[\s\S]*WEBSITE_RELEASE_FAILED/);
    assert.equal(tries, 1);
  }
});

test("other requests send no archive", () => {
  const { status, output } = release('echo "WEB_STATUS $(wc -c)"', "status");
  assert.equal(status, 0);
  assert.match(output, /WEB_STATUS 0/);
});
