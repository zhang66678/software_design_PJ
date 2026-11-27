import { PresentationError } from "../errors/PresentationError.js";
import type { SvgDocument } from "../../domain/document/SvgDocument.js";
import type { Shape } from "../../domain/shapes/Shape.js";
import type { ShapeDescription } from "../../domain/shapes/ShapeDescription.js";

type Label = (shape?: Shape) => string | undefined;

export class DocumentFormatter {
  readonly #styleNames = new Set(["fill", "stroke", "stroke-width"]);

  public tree(document: SvgDocument, id?: string, labels: readonly Label[] = []): string {
    if (id !== undefined) {
      const shape = document.getShape(id);
      return [this.inline(shape.describe()) + this.suffix(labels, shape), ...this.branches(shape.getChildren(), labels)].join("\n");
    }

    return [`svg (${document.width}x${document.height})` + this.suffix(labels), ...this.branches(document.getShapes(), labels)].join("\n");
  }

  public show(document: SvgDocument, id: string): string {
    const description = document.getShape(id).describe();
    const parent = document.getParent(id);
    const parentLabel = parent === undefined ? "svg" : `${parent.type}#${parent.id}`;
    const lines = [`${description.type}#${description.id}  parent=${parentLabel}`];
    const geometry = this.attributes(description, false);
    const content = description.textContent === undefined ? "" : `text=${JSON.stringify(description.textContent)}`;
    const style = this.attributes(description, true);
    for (const attributes of [geometry, content, style]) {
      if (attributes.length > 0) {
        lines.push(`  ${attributes}`);
      }
    }

    return lines.join("\n");
  }

  private branches(shapes: readonly Shape[], labels: readonly Label[], prefix = ""): string[] {
    const lines: string[] = [];
    for (const [index, shape] of shapes.entries()) {
      const last = index === shapes.length - 1;
      lines.push(`${prefix}${last ? "└── " : "├── "}${this.inline(shape.describe())}${this.suffix(labels, shape)}`);
      lines.push(...this.branches(shape.getChildren(), labels, `${prefix}${last ? "    " : "│   "}`));
    }

    return lines;
  }

  private suffix(labels: readonly Label[], shape?: Shape): string {
    const suffixes: string[] = [];
    for (const label of labels) {
      const value = label(shape);
      if (value !== undefined) {
        if (typeof value !== "string" || value.trim() === "" || /[\r\n]/u.test(value)) {
          throw new PresentationError("invalid tree decorator label");
        }
        suffixes.push(value);
      }
    }
    return suffixes.length === 0 ? "" : ` ${suffixes.join(" ")}`;
  }

  private inline(description: ShapeDescription): string {
    const attributes = [
      this.attributes(description, false),
      description.textContent === undefined ? "" : JSON.stringify(description.textContent),
      this.attributes(description, true),
    ].filter((value) => value.length > 0);

    return [`${description.type}#${description.id}`, ...attributes].join("  ");
  }

  private attributes(description: ShapeDescription, style: boolean): string {
    return Object.entries(description.attributes)
      .filter(([name]) => this.#styleNames.has(name) === style)
      .map(([name, value]) => `${name}=${this.value(value)}`)
      .join(" ");
  }

  private value(value: string | number): string {
    if (typeof value === "string" && (value.length === 0 || /[\s"\\]/u.test(value))) {
      return JSON.stringify(value);
    }

    return String(value);
  }
}
