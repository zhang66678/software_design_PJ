import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const fixtures = join(root, "doc", "transcript");
const entry = join(root, "dist", "bootstrap", "Main.js");
const config = join(root, "plugins.config.json");
const [baseline, flag] = process.argv.slice(2);
if (!baseline || (flag !== undefined && flag !== "--record")) {
  throw new Error("usage: node scripts/verify-transcripts.mjs <built final Main.js> [--record]");
}

function run(main, cwd, input, args = []) {
  const result = spawnSync(process.execPath, [main, ...args], { cwd, input, timeout: 15_000 });
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stderr.toString("utf8"));
  return { stdout: result.stdout, stderr: result.stderr };
}

function hash(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function compare(name, output, expected) {
  assert.deepEqual(output.stdout, expected.stdout, `${name} stdout differs`);
  assert.deepEqual(output.stderr, expected.stderr, `${name} stderr differs`);
}

const workspace = mkdtempSync(join(tmpdir(), "svg-transcripts-"));
try {
  const cwd = join(workspace, "working-directory");
  mkdirSync(cwd);
  mkdirSync(join(cwd, "docs"));
  mkdirSync(join(cwd, "assets"));
  writeFileSync(join(cwd, ".hidden"), "");
  copyFileSync(join(fixtures, "other.svg"), join(cwd, "other.svg"));
  copyFileSync(join(fixtures, "other.svg"), join(cwd, "assets", "other.svg"));
  const emptyConfig = join(workspace, "no-extensions.json");
  writeFileSync(emptyConfig, '{"plugins":[]}');

  for (const [name, saved] of [
    ["cli-1", "demo.svg"],
    ["cli-2-box", "flowchart-box.svg"],
    ["cli-2-commands", undefined],
  ]) {
    const initialEntries = readdirSync(cwd);
    const input = readFileSync(join(fixtures, name + ".txt"));
    const first = run(entry, cwd, input);
    const firstSvg = saved === undefined ? undefined : readFileSync(join(cwd, saved));
    if (saved !== undefined) rmSync(join(cwd, saved));
    compare(name + " code and config", run(entry, cwd, input, ["--config", config]), first);
    if (saved !== undefined) {
      assert.deepEqual(readFileSync(join(cwd, saved)), firstSvg);
      rmSync(join(cwd, saved));
    }

    if (name === "cli-1") {
      const original = run(resolve(baseline), cwd, input);
      const originalSvg = readFileSync(join(cwd, saved));
      rmSync(join(cwd, saved));
      compare("Phase 1 built-ins only", run(entry, cwd, input, ["--no-plugins"]), original);
      assert.deepEqual(readFileSync(join(cwd, saved)), originalSvg);
      rmSync(join(cwd, saved));
      compare("Phase 1 empty config", run(entry, cwd, input, ["--config", emptyConfig]), original);
      assert.deepEqual(readFileSync(join(cwd, saved)), originalSvg);
      rmSync(join(cwd, saved));
      process.stdout.write("final, --no-plugins and empty config match byte for byte (stdout, stderr, SVG)\n");
    }
    if (name === "cli-2-box") {
      assert.equal(first.stderr.toString("utf8"), "");
      assert.match(first.stdout.toString("utf8"), /g#n2 \(box\)/u);
      assert.match(firstSvg?.toString("utf8") ?? "", /<g id="n2" data-kind="box">/u);
    }
    if (name === "cli-2-commands") {
      const listing = "[DIR]  assets\n[DIR]  docs\n[FILE]  .hidden\n[FILE]  other.svg";
      assert.equal(first.stdout.toString("utf8").split(listing).length - 1, 3);
      assert.equal(first.stderr.toString("utf8"), "");
    }

    assert.deepEqual(readdirSync(cwd), initialEntries);
    const streams = {
      stdout: first.stdout.toString("utf8"), stderr: first.stderr.toString("utf8"),
      ...(firstSvg === undefined ? {} : { savedSvg: saved, sha256: hash(firstSvg) }),
    };
    const expected = join(fixtures, name + ".expected.json");
    if (flag === "--record") {
      writeFileSync(expected, JSON.stringify(streams, null, 2) + "\n");
    }
    assert.deepEqual(streams, JSON.parse(readFileSync(expected, "utf8")));
    process.stdout.write(`${name}: code and config match byte for byte (stdout, stderr${saved ? ", SVG" : ""})\n`);
  }
} finally {
  rmSync(workspace, { recursive: true, force: true });
}
