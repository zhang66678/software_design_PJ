import { Circle } from "../../domain/shapes/Circle.js";
import { Ellipse } from "../../domain/shapes/Ellipse.js";
import { Group } from "../../domain/shapes/Group.js";
import { Line } from "../../domain/shapes/Line.js";
import { Rect } from "../../domain/shapes/Rect.js";
import { Style } from "../../domain/shapes/Style.js";
import { Text } from "../../domain/shapes/Text.js";
import { CommandArguments } from "../../application/arguments/CommandArguments.js";

import { BuiltinShapeProvider } from "./BuiltinShapeProvider.js";

export function builtinShapeProviders(): readonly BuiltinShapeProvider[] {
  return [
    new BuiltinShapeProvider("rect", "create rect <id> <x> <y> <w> <h> [fill]", ["x", "y", "width", "height"], createRect),
    new BuiltinShapeProvider("circle", "create circle <id> <cx> <cy> <r> [fill]", ["cx", "cy", "r"], createCircle),
    new BuiltinShapeProvider("ellipse", "create ellipse <id> <cx> <cy> <rx> <ry> [fill]", ["cx", "cy", "rx", "ry"], createEllipse),
    new BuiltinShapeProvider("line", "create line <id> <x1> <y1> <x2> <y2> [stroke]", ["x1", "y1", "x2", "y2"], createLine),
    new BuiltinShapeProvider("text", 'create text <id> <x> <y> "content"', ["x", "y"], createText, true),
    new BuiltinShapeProvider("g", "create g <id>", [], createGroup, false, true),
  ];
}

function createRect(id: string, parameters: readonly string[]): Rect {
  const args = new CommandArguments(parameters);
  args.expectCount(4, 5, "create rect <id> <x> <y> <w> <h> [fill]");
  const fill = args.optionalAt(4);

  return new Rect(
    id,
    args.numberAt(0, "x"),
    args.numberAt(1, "y"),
    args.numberAt(2, "width"),
    args.numberAt(3, "height"),
    new Style(fill === undefined ? {} : { fill }),
  );
}

function createCircle(id: string, parameters: readonly string[]): Circle {
  const args = new CommandArguments(parameters);
  args.expectCount(3, 4, "create circle <id> <cx> <cy> <r> [fill]");
  const fill = args.optionalAt(3);

  return new Circle(
    id,
    args.numberAt(0, "cx"),
    args.numberAt(1, "cy"),
    args.numberAt(2, "r"),
    new Style(fill === undefined ? {} : { fill }),
  );
}

function createEllipse(id: string, parameters: readonly string[]): Ellipse {
  const args = new CommandArguments(parameters);
  args.expectCount(4, 5, "create ellipse <id> <cx> <cy> <rx> <ry> [fill]");
  const fill = args.optionalAt(4);

  return new Ellipse(
    id,
    args.numberAt(0, "cx"),
    args.numberAt(1, "cy"),
    args.numberAt(2, "rx"),
    args.numberAt(3, "ry"),
    new Style(fill === undefined ? {} : { fill }),
  );
}

function createLine(id: string, parameters: readonly string[]): Line {
  const args = new CommandArguments(parameters);
  args.expectCount(4, 5, "create line <id> <x1> <y1> <x2> <y2> [stroke]");
  const stroke = args.optionalAt(4);

  return new Line(
    id,
    args.numberAt(0, "x1"),
    args.numberAt(1, "y1"),
    args.numberAt(2, "x2"),
    args.numberAt(3, "y2"),
    new Style(stroke === undefined ? {} : { stroke }),
  );
}

function createText(id: string, parameters: readonly string[]): Text {
  const args = new CommandArguments(parameters);
  args.expectCount(3, 3, 'create text <id> <x> <y> "content"');
  return new Text(id, args.numberAt(0, "x"), args.numberAt(1, "y"), args.stringAt(2, "content"));
}

function createGroup(id: string, parameters: readonly string[]): Group {
  new CommandArguments(parameters).expectCount(0, 0, "create g <id>");
  return new Group(id);
}
