import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execPath } from "node:process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const entry = fileURLToPath(new URL("../../src/bootstrap/Main.js", import.meta.url));

function run(cwd: string, commands: string, args: readonly string[] = []) {
  const result = spawnSync(execPath, [entry, ...args], { cwd, input: commands, encoding: "utf8", timeout: 10_000 });
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stderr);
  return result;
}

test("box writes standard SVG, reads the specialization, and degrades to g without its plugin", () => {
  const cwd = mkdtempSync(join(tmpdir(), "svg-box-roundtrip-"));
  try {
    const created = run(cwd, [
      "init", 'create box n1 120 100 160 60 "开始"', "set n1 fill #f5a623",
      'create box nested 150 200 120 45 "嵌套" in n1', "stats", "tree", "save box.svg", "",
    ].join("\n"));
    assert.equal(created.stderr, "");
    assert.match(created.stdout, /rect: 2 {2}text: 2 {2}\(total 4, containers 2\)/u);
    assert.match(created.stdout, /g#n1 \(box\) \*/u);
    const stored = readFileSync(join(cwd, "box.svg"), "utf8");
    assert.match(stored, /<g id="n1" data-kind="box">/u);
    assert.match(stored, /<rect id="n1-rect" fill="#f5a623" x="120"/u);
    assert.match(stored, /<g id="nested" data-kind="box">/u);
    const loaded = run(cwd, 'read box.svg\ntree n1\nset n1 label "改名"\nshow n1-label\n');
    assert.equal(loaded.stderr, "");
    assert.match(loaded.stdout, /g#n1 \(box\)\n/u);
    assert.doesNotMatch(loaded.stdout, /\(box\) \*/u);
    assert.match(loaded.stdout, /text="改名"/u);

    const fallback = run(cwd, "read box.svg\ntree n1\nset n1 label x\nsave fallback.svg\n", ["--no-plugins"]);
    assert.match(fallback.stdout, /g#n1\n/u);
    assert.equal(fallback.stderr, "error: unknown attribute: label\n");
    assert.equal(readFileSync(join(cwd, "fallback.svg"), "utf8"), stored.replaceAll(' data-kind="box"', ""));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("malformed and duplicate-id box reads keep the previous document and its redo stack", () => {
  const cwd = mkdtempSync(join(tmpdir(), "svg-box-invalid-"));
  try {
    const wrap = (elements: string): string => `<svg width="100" height="100">${elements}</svg>`;
    writeFileSync(join(cwd, "missing.svg"), wrap('<g id="bad" data-kind="box"><rect id="bad-rect"/></g>'));
    writeFileSync(join(cwd, "duplicate.svg"), wrap('<rect id="bad-rect"/><g id="bad" data-kind="box">' +
      '<rect id="bad-rect"/><text id="bad-label">x</text></g>'));
    const result = run(cwd, "init\ncreate rect keep 0 0 10 10\nset keep fill blue\nundo\n" +
      "read missing.svg\nread duplicate.svg\nredo\nshow keep\n");
    assert.equal(result.stderr, "error: box bad requires rect#bad-rect and text#bad-label as direct children\n" +
      "error: id already exists: bad-rect\n");
    assert.match(result.stdout, /redone: rect#keep updated: fill="blue"/u);
    assert.match(result.stdout, /fill=blue/u);
    const noPlugin = run(cwd, "init\nread duplicate.svg\ntree\n", ["--no-plugins"]);
    assert.equal(noPlugin.stderr, "error: id already exists: bad-rect\n");
    assert.match(noPlugin.stdout, /svg \(800x600\)/u);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("stats and dir can be enabled independently while invalid config still starts the baseline", () => {
  const cwd = mkdtempSync(join(tmpdir(), "svg-config-selection-"));
  try {
    const config = join(cwd, "case.json");
    const specifier = (name: string): string => fileURLToPath(new URL(`../../src/plugins/${name}/index.js`, import.meta.url));
    const options = ["--config", config];
    const commands = "dir\ninit\nstats\nhelp\n";
    writeFileSync(config, JSON.stringify({ plugins: [
      { module: specifier("stats") }, { module: specifier("dir"), enabled: false },
    ] }));
    const statsOnly = run(cwd, commands, options);
    assert.equal(statsOnly.stderr, "error: unknown command: dir\n");
    assert.match(statsOnly.stdout, /\(total 0, containers 0\)/u);
    assert.match(statsOnly.stdout, /\n {2}stats\n/u);
    assert.doesNotMatch(statsOnly.stdout, /\n {2}dir\n/u);

    writeFileSync(config, JSON.stringify({ plugins: [{ module: specifier("dir") }] }));
    const dirOnly = run(cwd, commands, options);
    assert.equal(dirOnly.stderr, "error: unknown command: stats\n");
    assert.match(dirOnly.stdout, /\[FILE\] {2}case\.json/u);
    assert.match(dirOnly.stdout, /\n {2}dir\n/u);
    assert.doesNotMatch(dirOnly.stdout, /\n {2}stats\n/u);

    writeFileSync(config, "[");
    const invalid = run(cwd, commands, options);
    assert.equal(invalid.stderr, "error: invalid plugin config\nerror: unknown command: dir\nerror: unknown command: stats\n");
    assert.match(invalid.stdout, /canvas 800x600 created/u);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
