import type { TreeDecorator } from "../../application/extensions/TreeDecorator.js";
import type { SvgDocument } from "../../domain/document/SvgDocument.js";
import type { Shape } from "../../domain/shapes/Shape.js";

export class ModifiedStar implements TreeDecorator {
  public readonly name = "modified-star";

  public prepare(current: SvgDocument, saved: SvgDocument | undefined): (shape?: Shape) => string | undefined {
    const currentRows = this.rows(current);
    const savedRows = saved === undefined ? new Map<string | undefined, string>() : this.rows(saved);
    return (shape) => currentRows.get(shape?.id) === savedRows.get(shape?.id) ? undefined : "*";
  }

  private rows(document: SvgDocument): Map<string | undefined, string> {
    const roots = document.getShapes();
    const rows = new Map<string | undefined, string>();
    rows.set(undefined, JSON.stringify([document.width, document.height, roots.map((shape) => shape.id)]));
    const visit = (shape: Shape, parentId?: string): void => {
      const { attributes, textContent } = shape.describe();
      const children = shape.getChildren();
      rows.set(shape.id, JSON.stringify([
        parentId, shape.kind, Object.entries(attributes).sort(), textContent, children.map((child) => child.id),
      ]));
      for (const child of children) {
        visit(child, shape.id);
      }
    };
    for (const root of roots) {
      visit(root);
    }
    return rows;
  }
}
