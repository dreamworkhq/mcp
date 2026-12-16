import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveInstallId, stateDir } from "../src/install-id.js";

function installHome(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "dreamwork-install-id-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const key of ["DREAMWORK_TELEMETRY", "DO_NOT_TRACK"]) {
    const original = process.env[key];
    delete process.env[key];
    t.after(() => {
      if (original === undefined) delete process.env[key];
      else process.env[key] = original;
    });
  }
  return dir;
}

test("persists an install id and reuses it on the next call", (t) => {
  const dir = installHome(t);
  const id = resolveInstallId(dir);
  assert.ok(id.length > 0);
  assert.equal(readFileSync(join(stateDir(dir), "install-id"), "utf8").trim(), id);
  assert.equal(resolveInstallId(dir), id);
});

for (const [key, value] of [["DREAMWORK_TELEMETRY", "0"], ["DO_NOT_TRACK", "1"]] as const) {
  test(`${key}=${value} returns empty and writes nothing`, (t) => {
    const dir = installHome(t);
    process.env[key] = value;
    assert.equal(resolveInstallId(dir), "");
    assert.equal(existsSync(join(stateDir(dir), "install-id")), false);
  });
}

test("returns an id without persisting it when the state directory is unwritable", (t) => {
  const file = join(installHome(t), "not-a-dir");
  writeFileSync(file, "x");
  assert.ok(resolveInstallId(file).length > 0);
  assert.equal(existsSync(join(stateDir(file), "install-id")), false);
});
