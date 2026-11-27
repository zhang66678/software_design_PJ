import { ApplicationError } from "../../application/errors/ApplicationError.js";
import type { ShapeProvider } from "../../application/extensions/ShapeProvider.js";
import type { Shape } from "../../domain/shapes/Shape.js";

export class BuiltinShapeProvider implements ShapeProvider {
  public constructor(
    public readonly name: string,
    public readonly syntax: string,
    private readonly geometry: readonly string[],
    private readonly make: (id: string, args: readonly string[]) => Shape,
    private readonly hasText = false,
    public readonly allowUnknownKind = false,
  ) {}

  public get svgTag(): string {
    return this.name;
  }

  public create(id: string, parameters: readonly string[]): Shape {
    return this.make(id, parameters);
  }

  public fromSvg(
    id: string, attributes: Readonly<Record<string, string>>, textContent: string, children: readonly Shape[],
  ): Shape {
    const styles = ["fill", "stroke", "stroke-width"];
    const allowed = new Set(["id", ...this.geometry, ...styles]);
    for (const attribute of Object.keys(attributes)) {
      if (!allowed.has(attribute)) {
        throw new ApplicationError(`unsupported SVG attribute: ${attribute} on <${this.name}>`);
      }
    }
    if (!this.hasText && textContent.trim().length > 0) {
      throw new ApplicationError(`unexpected text in <${this.name}>`);
    }
    const parameters = this.geometry.map((name) => (attributes[name] ?? "0").trim().replace(/px$/u, ""));
    if (this.hasText) {
      parameters.push(textContent);
    }
    const shape = this.create(id, parameters);
    for (const attribute of styles) {
      const value = attributes[attribute];
      if (value !== undefined) {
        shape.set(attribute, attribute === "stroke-width" ? value.trim().replace(/px$/u, "") : value);
      }
    }

    return children.length === 0 ? shape : shape.withChildren(children);
  }
}
