import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { CommandArguments } from "../../src/application/arguments/CommandArguments.js";
import { CommandExecutor } from "../../src/application/commands/CommandExecutor.js";
import { SetCommand } from "../../src/application/commands/SetCommand.js";
import { EditorSession } from "../../src/application/session/EditorSession.js";
import { SvgDocument } from "../../src/domain/document/SvgDocument.js";
import { Rect } from "../../src/domain/shapes/Rect.js";
import { DirCommand } from "../../src/plugins/dir/DirCommand.js";
import type { DirectoryEntry } from "../../src/plugins/dir/DirectoryAccess.js";
import { NodeDirectoryAccess } from "../../src/plugins/dir/NodeDirectoryAccess.js";

test("dir works independently with a fake filesystem and stable ordering", () => {
  const entries: DirectoryEntry[] = [
    { name: "z.svg", kind: "file" }, { name: "plugins", kind: "directory" },
    { name: ".", kind: "directory" }, { name: "..", kind: "directory" },
    { name: ".hidden", kind: "file" }, { name: "docs", kind: "directory" },
    { name: "A.svg", kind: "file" },
  ];
  const command = new DirCommand({
    currentPath: () => "/launch",
    list(path) {
      assert.equal(path, "/launch");
      return entries;
    },
  });
  const sorted = "[DIR]  docs\n[DIR]  plugins\n[FILE]  .hidden\n[FILE]  A.svg\n[FILE]  z.svg";
  assert.equal(command.execute(), sorted);
  entries.reverse();
  assert.equal(command.execute(), sorted);
  entries.length = 0;
  assert.equal(command.execute(), "(empty directory)");
  assert.throws(() => command.parse(new CommandArguments(["other"])), /usage: dir/u);
});

test("dir succeeds or fails without changing document, save point, redo or undo", () => {
  const session = new EditorSession();
  const executor = new CommandExecutor(session);
  const path = "/launch";
  let fail = false;
  const command = new DirCommand({
    currentPath: () => path,
    list() {
      if (fail) throw new Error("EACCES");
      return [];
    },
  });
  assert.equal(command.parse(new CommandArguments([])).execute(executor), "(empty directory)");
  const doc = new SvgDocument();
  doc.add(new Rect("r", 0, 0, 2, 2));
  executor.replaceDocument(doc, "/work/input.svg");
  assert.equal(command.execute(), "(empty directory)");
  assert.throws(() => executor.undo(), /undo not allowed after io command/u);
  executor.execute(new SetCommand("r", "fill", "blue"));
  executor.undo();
  const before = session.capture();
  assert.equal(command.execute(), "(empty directory)");
  fail = true;
  assert.throws(() => command.execute(), /cannot read directory: \/launch/u);
  assert.equal(session.capture(), before);
  assert.equal(session.getSavedDocument()?.getShape("r").describe().attributes.fill, undefined);
  assert.match(executor.redo(), /^redone:/u);
  assert.equal(session.getDocument().getShape("r").describe().attributes.fill, "blue");
  assert.match(executor.undo(), /^undone:/u);
  assert.equal(session.getDocument().getShape("r").describe().attributes.fill, undefined);
});

test("dir combines with the Node adapter against a real fixed directory", () => {
  const path = mkdtempSync(join(tmpdir(), "svg-dir-"));
  try {
    const adapter = new NodeDirectoryAccess();
    const command = new DirCommand({ currentPath: () => path, list: (dir) => adapter.list(dir) });
    assert.equal(command.execute(), "(empty directory)");
    mkdirSync(join(path, "docs"));
    mkdirSync(join(path, "docs", "not-direct"));
    writeFileSync(join(path, "b.svg"), "");
    writeFileSync(join(path, ".a"), "");
    assert.equal(command.execute(), "[DIR]  docs\n[FILE]  .a\n[FILE]  b.svg");
    assert.throws(() => new DirCommand({
      currentPath: () => join(path, "absent"), list: (dir) => adapter.list(dir),
    }).execute(), /cannot read directory: .*absent/u);
  } finally {
    rmSync(path, { recursive: true, force: true });
  }
});
