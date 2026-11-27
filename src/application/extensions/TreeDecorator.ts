import type { SvgDocument } from "../../domain/document/SvgDocument.js";
import type { Shape } from "../../domain/shapes/Shape.js";

/** Receives detached render snapshots. A missing shape denotes the canvas row. */
export interface TreeDecorator {
  readonly name: string;
  prepare(current: SvgDocument, saved: SvgDocument | undefined): (shape?: Shape) => string | undefined;
}
