import type { Shape } from "../../domain/shapes/Shape.js";

export interface AttributeHandler {
  readonly name: string;
  /** Only inspect the shape during matching. */
  handles(shape: Shape, attribute: string): boolean;
  /** Modify the edit candidate synchronously through the public shape API. */
  apply(shape: Shape, attribute: string, value: string): void;
}
