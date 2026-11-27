import assert from "node:assert/strict";
import { test } from "node:test";
import { CanvasCommand } from "../../src/application/commands/CanvasCommand.js";
import { CommandExecutor } from "../../src/application/commands/CommandExecutor.js";
import { DeleteCommand } from "../../src/application/commands/DeleteCommand.js";
import { SaveCommand } from "../../src/application/commands/SaveCommand.js";
import { SetCommand } from "../../src/application/commands/SetCommand.js";
import { EditorSession } from "../../src/application/session/EditorSession.js";
import { SvgDocument } from "../../src/domain/document/SvgDocument.js";
import { Group } from "../../src/domain/shapes/Group.js";
import { Rect } from "../../src/domain/shapes/Rect.js";
import { ModifiedStar } from "../../src/plugins/tree-star/ModifiedStar.js";
import { TestSvgStorage } from "../support/TestSvgStorage.js";

test("modified-star compares against the save point across saves, edits, undo and redo", () => {
  const session = new EditorSession();
  const executor = new CommandExecutor(session);
  const star = new ModifiedStar();
  const labels = (...ids: string[]): (string | undefined)[] => {
    const current = session.getDocument();
    const decorate = star.prepare(current, session.getSavedDocument());
    return [decorate(), ...ids.map((id) => decorate(current.getShape(id)))];
  };

  const doc = new SvgDocument();
  doc.add(new Group("g", [new Rect("r", 0, 0, 1, 1)]));
  executor.replaceDocument(doc);
  assert.deepEqual(labels("g", "r"), ["*", "*", "*"]);
  executor.execute(new SetCommand("r", "fill", "blue"));
  assert.deepEqual(labels("g", "r"), ["*", "*", "*"]);
  new SaveCommand(session, new TestSvgStorage(), "saved.svg").execute(executor);
  assert.deepEqual(labels("g", "r"), [undefined, undefined, undefined]);
  executor.execute(new SetCommand("r", "fill", "red"));
  assert.deepEqual(labels("g", "r"), [undefined, undefined, "*"]);
  executor.undo();
  assert.deepEqual(labels("g", "r"), [undefined, undefined, undefined]);
  executor.redo();
  assert.deepEqual(labels("g", "r"), [undefined, undefined, "*"]);

  executor.undo();
  executor.execute(new DeleteCommand("r"));
  assert.deepEqual(labels("g"), [undefined, "*"]);
  executor.undo();
  assert.deepEqual(labels("g", "r"), [undefined, undefined, undefined]);
  new CanvasCommand(session, 100, 100).execute(executor);
  assert.deepEqual(labels("g", "r"), ["*", undefined, undefined]);

  executor.replaceDocument(doc, "read.svg");
  assert.deepEqual(labels("g", "r"), [undefined, undefined, undefined]);
  executor.replaceDocument(new SvgDocument());
  assert.deepEqual(labels(), ["*"]);
});
