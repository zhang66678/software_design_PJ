import assert from "node:assert/strict";
import { test } from "node:test";
import { CommandExecutor } from "../../src/application/commands/CommandExecutor.js";
import { SetCommand } from "../../src/application/commands/SetCommand.js";
import type { AttributeHandler } from "../../src/application/extensions/AttributeHandler.js";
import { EditorSession } from "../../src/application/session/EditorSession.js";
import { SvgDocument } from "../../src/domain/document/SvgDocument.js";
import { Group } from "../../src/domain/shapes/Group.js";
import { Rect } from "../../src/domain/shapes/Rect.js";
import { Box } from "../../src/plugins/shape-box/Box.js";
import { BoxAttributeHandler } from "../../src/plugins/shape-box/BoxAttributeHandler.js";
import { BoxProvider } from "../../src/plugins/shape-box/BoxProvider.js";
import { BoxTypeLabel } from "../../src/plugins/shape-box/BoxTypeLabel.js";
import plugin from "../../src/plugins/shape-box/index.js";

const parameters = ["120", "100", "160", "60", "开始"];

test("box registers its independent shape, label and attribute contributions", () => {
  const actual: string[] = [];
  plugin.activate({ register(category, extension) { actual.push(`${category}/${extension.name}`); } },
    { fill: "#345678" });
  assert.deepEqual(actual, ["shapes/box", "attributes/box-attributes", "decorators/box-type-label"]);
  const box = new BoxProvider("#345678").create("n1", parameters);
  assert.equal(box.kind, "box");
  assert.equal(box.type, "g");
  assert.equal(box.getChildren()[0]?.describe().attributes.fill, "#345678");
  assert.deepEqual(box.getChildren()[1]?.describe().attributes, { x: 140, y: 135 });
  const label = new BoxTypeLabel().prepare();
  assert.equal(label(box), "(box)");
  assert.equal(label(new Group("g")), undefined);
  assert.equal(label(), undefined);
});

test("box supports composite operations while rejecting loss of required parts", () => {
  const provider = new BoxProvider();
  const doc = new SvgDocument();
  doc.add(new Group("g"));
  doc.add(provider.create("n1", parameters), "g");
  doc.add(provider.create("n2", parameters), "n1");
  doc.getShape("n1").move(10, 20);
  assert.equal(doc.getShape("n2-label").describe().attributes.y, 155);
  assert.equal(doc.getShape("n1-rect").describe().attributes.x, 130);
  const invariant = /box n1 requires rect#n1-rect and text#n1-label/u;
  assert.throws(() => doc.ungroup("n1"), /cannot ungroup composite shape/u);
  assert.throws(() => doc.remove("n1-rect"), invariant);
  assert.throws(() => doc.addTo("g", "n1-label"), invariant);
  assert.throws(() => doc.group("parts", ["n1-label"]), invariant);
  assert.throws(() => provider.fromSvg("bad", {}, "", []), /box bad requires/u);
  assert.throws(() => provider.fromSvg("bad", {}, "", [
    new Rect("bad-rect", 0, 0, 1, 1), new Rect("bad-label", 0, 0, 1, 1),
  ]), /box bad requires/u);
  assert.equal(doc.getParent("n1-label")?.id, "n1");
  assert.equal(doc.clone().getShape("n2").kind, "box");

  const collision = doc.clone();
  collision.add(new Rect("new-rect", 0, 0, 1, 1));
  assert.throws(() => collision.add(provider.create("new", parameters)), /id already exists: new-rect/u);
  assert.throws(() => collision.getShape("new"), /no such shape/u);
  const removed = doc.remove("n1");
  assert.equal(removed.kind, "box");
  assert.throws(() => doc.getShape("n2-label"), /no such shape/u);
});

test("box attributes are separate undo units, and ordinary attributes keep the Phase 1 fallback", () => {
  const session = new EditorSession();
  const executor = new CommandExecutor(session);
  const doc = new SvgDocument();
  doc.add(new BoxProvider().create("n1", parameters));
  doc.add(new Rect("plain", 0, 0, 1, 1));
  executor.replaceDocument(doc);
  const handlers = [new BoxAttributeHandler()];
  executor.execute(new SetCommand("n1", "fill", "#f5a623", handlers));
  executor.execute(new SetCommand("n1", "label", "处理数据 v2", handlers));
  const frame = (): string | number | undefined => session.getDocument().getShape("n1-rect").describe().attributes.fill;
  const label = (): string | undefined => session.getDocument().getShape("n1-label").describe().textContent;
  assert.equal(label(), "处理数据 v2");
  assert.equal(frame(), "#f5a623");
  executor.undo();
  assert.equal(label(), "开始");
  assert.equal(frame(), "#f5a623");
  executor.undo();
  assert.equal(frame(), "#4a90d9");
  executor.redo();
  assert.equal(frame(), "#f5a623");
  assert.equal(label(), "开始");
  executor.redo();
  assert.equal(label(), "处理数据 v2");
  executor.execute(new SetCommand("plain", "fill", "red", handlers));
  assert.equal(session.getDocument().getShape("plain").describe().attributes.fill, "red");
  assert.throws(() => executor.execute(new SetCommand("plain", "label", "x", handlers)), /unknown attribute: label/u);
  assert.throws(() => executor.execute(new SetCommand("n1", "label", "x")), /unknown attribute: label/u);
});

test("partial handler failure and ambiguous matches preserve both history stacks", () => {
  const session = new EditorSession();
  const executor = new CommandExecutor(session);
  const doc = new SvgDocument();
  doc.add(new BoxProvider().create("n1", parameters));
  executor.replaceDocument(doc);
  const first = new BoxAttributeHandler();
  executor.execute(new SetCommand("n1", "fill", "red", [first]));
  executor.execute(new SetCommand("n1", "label", "before failure", [first]));
  executor.undo();
  const before = session.capture();
  const both: AttributeHandler = {
    name: "both",
    handles: () => true,
    apply(shape, _attribute, value) {
      assert.ok(shape instanceof Box);
      shape.setFrameFill("blue");
      shape.setLabel(value);
      if (value === "fail") throw new Error("failed after both changes");
    },
  };
  assert.throws(() => executor.execute(new SetCommand("n1", "label", "new", [first, both])),
    /attribute handler conflict: box\/label/u);
  assert.throws(() => executor.execute(new SetCommand("n1", "label", "fail", [both])), /failed after both changes/u);
  assert.equal(session.capture(), before);
  executor.redo();
  assert.equal(session.getDocument().getShape("n1-label").describe().textContent, "before failure");
  executor.undo();
  const combined = session.capture();
  executor.execute(new SetCommand("n1", "label", "both changed", [both]));
  assert.equal(session.getDocument().getShape("n1-rect").describe().attributes.fill, "blue");
  assert.equal(session.getDocument().getShape("n1-label").describe().textContent, "both changed");
  executor.undo();
  assert.equal(session.capture(), combined);
  executor.redo();
  assert.equal(session.getDocument().getShape("n1-rect").describe().attributes.fill, "blue");
  assert.equal(session.getDocument().getShape("n1-label").describe().textContent, "both changed");
});
