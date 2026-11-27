import { CommandArguments } from "../../application/arguments/CommandArguments.js";
import { ApplicationError } from "../../application/errors/ApplicationError.js";
import type { ShapeProvider } from "../../application/extensions/ShapeProvider.js";
import { Rect } from "../../domain/shapes/Rect.js";
import type { Shape } from "../../domain/shapes/Shape.js";
import { Style } from "../../domain/shapes/Style.js";
import { Text } from "../../domain/shapes/Text.js";
import { Box } from "./Box.js";

export class BoxProvider implements ShapeProvider {
  public readonly name = "box";
  public readonly svgTag = "g";
  public readonly syntax = 'create box <id> <x> <y> <w> <h> "label"';
  readonly #initialStyle: Style;

  public constructor(fill = "#4a90d9") {
    this.#initialStyle = new Style({ fill });
  }

  public create(id: string, parameters: readonly string[]): Box {
    const args = new CommandArguments(parameters);
    args.expectCount(5, 5, this.syntax);
    const x = args.numberAt(0, "x");
    const y = args.numberAt(1, "y");
    const width = args.numberAt(2, "width");
    const height = args.numberAt(3, "height");
    return new Box(id, [
      new Rect(`${id}-rect`, x, y, width, height, this.#initialStyle),
      new Text(`${id}-label`, x + 20, y + height / 2 + 5, args.stringAt(4, "label")),
    ]);
  }

  public fromSvg(
    id: string, attributes: Readonly<Record<string, string>>, text: string, children: readonly Shape[],
  ): Box {
    if (text.trim() !== "") {
      throw new ApplicationError("unexpected text in <g>");
    }
    const box = new Box(id, children);
    for (const [name, value] of Object.entries(attributes)) {
      if (name !== "id") {
        if (!["fill", "stroke", "stroke-width"].includes(name)) {
          throw new ApplicationError(`unsupported SVG attribute: ${name} on <g>`);
        }
        box.set(name, name === "stroke-width" ? value.trim().replace(/px$/u, "") : value);
      }
    }
    return box;
  }
}
