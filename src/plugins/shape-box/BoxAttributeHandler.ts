import { ApplicationError } from "../../application/errors/ApplicationError.js";
import type { AttributeHandler } from "../../application/extensions/AttributeHandler.js";
import type { Shape } from "../../domain/shapes/Shape.js";
import { Box } from "./Box.js";

export class BoxAttributeHandler implements AttributeHandler {
  public readonly name = "box-attributes";

  public handles(shape: Shape, attribute: string): boolean {
    return shape instanceof Box && (attribute === "fill" || attribute === "label");
  }

  public apply(shape: Shape, attribute: string, value: string): void {
    if (!(shape instanceof Box)) {
      throw new ApplicationError("box attribute handler requires a box");
    }
    switch (attribute) {
      case "fill":
        shape.setFrameFill(value);
        break;
      case "label":
        shape.setLabel(value);
        break;
      default:
        throw new ApplicationError(`unknown attribute: ${attribute}`);
    }
  }
}
