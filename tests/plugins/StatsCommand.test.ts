import assert from "node:assert/strict";
import { test } from "node:test";
import { CommandArguments } from "../../src/application/arguments/CommandArguments.js";
import { SvgDocument } from "../../src/domain/document/SvgDocument.js";
import { Circle } from "../../src/domain/shapes/Circle.js";
import { Group } from "../../src/domain/shapes/Group.js";
import { Rect } from "../../src/domain/shapes/Rect.js";
import { Text } from "../../src/domain/shapes/Text.js";
import { StatsCommand } from "../../src/plugins/stats/StatsCommand.js";

test("stats counts leaves in first-encounter order and excludes the SVG root", () => {
  const command = new StatsCommand();
  const doc = new SvgDocument();
  const getDocument = (): SvgDocument => doc;
  assert.equal(command.execute({ getDocument }), "(total 0, containers 0)");
  doc.add(new Group("outer", [
    new Text("label", 0, 0, "label"),
    new Group("inner", [new Circle("c", 0, 0, 1), new Rect("rect", 0, 0, 5, 5)]),
    new Text("last", 0, 0, "after"),
  ]));
  assert.equal(command.execute({ getDocument }), "text: 2  circle: 1  rect: 1  (total 4, containers 2)");
  assert.throws(() => command.parse(new CommandArguments(["extra"])), /usage: stats/u);
});
