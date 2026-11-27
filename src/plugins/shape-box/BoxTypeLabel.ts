import type { TreeDecorator } from "../../application/extensions/TreeDecorator.js";
import type { Shape } from "../../domain/shapes/Shape.js";

export class BoxTypeLabel implements TreeDecorator {
  public readonly name = "box-type-label";

  public prepare(): (shape?: Shape) => string | undefined {
    return (shape) => shape?.kind === "box" ? "(box)" : undefined;
  }
}
