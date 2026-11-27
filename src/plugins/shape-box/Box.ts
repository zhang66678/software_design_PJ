import { DomainError } from "../../domain/errors/DomainError.js";
import { Group } from "../../domain/shapes/Group.js";
import { Rect } from "../../domain/shapes/Rect.js";
import type { Shape } from "../../domain/shapes/Shape.js";
import type { Style } from "../../domain/shapes/Style.js";
import { Text } from "../../domain/shapes/Text.js";

export class Box extends Group {
  readonly #frame: Rect;
  readonly #label: Text;

  public constructor(id: string, children: readonly Shape[], style?: Style) {
    super(id, children, style);
    const rect = children.find((child) => child.id === `${id}-rect`);
    const label = children.find((child) => child.id === `${id}-label`);
    if (!(rect instanceof Rect) || !(label instanceof Text)) {
      throw new DomainError(`box ${id} requires rect#${id}-rect and text#${id}-label as direct children`);
    }
    this.#frame = rect;
    this.#label = label;
  }

  public override get kind(): "box" {
    return "box";
  }

  public override get canUngroup(): boolean {
    return false;
  }

  public override withChildren(children: readonly Shape[]): Box {
    return new Box(this.id, children, this.copyStyle());
  }

  public setFrameFill(value: string): void {
    this.#frame.set("fill", value);
  }

  public setLabel(value: string): void {
    this.#label.set("text", value);
  }
}
