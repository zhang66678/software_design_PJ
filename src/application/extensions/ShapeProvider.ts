import type { Shape } from "../../domain/shapes/Shape.js";

export interface ShapeProvider {
  readonly name: string;
  readonly svgTag: string;
  readonly syntax: string;
  readonly allowUnknownKind?: boolean;
  create(id: string, parameters: readonly string[]): Shape;
  fromSvg(id: string, attributes: Readonly<Record<string, string>>, text: string, children: readonly Shape[]): Shape;
}
