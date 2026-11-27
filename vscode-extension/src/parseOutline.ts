import { SaxesParser } from "saxes";

export interface OutlineElement {
  readonly label: string;
  readonly start: number;
  readonly nameEnd: number;
  end: number;
  readonly children: OutlineElement[];
}

export function parseOutline(source: string): readonly OutlineElement[] {
  const roots: OutlineElement[] = [];
  const stack: OutlineElement[] = [];
  const parser = new SaxesParser({ xmlns: true });
  let start = 0;
  parser.on("opentagstart", () => {
    start = source.lastIndexOf("<", parser.position - 1);
  });
  parser.on("opentag", (tag) => {
    const parent = stack.at(-1);
    if (parent === undefined && (tag.local !== "svg" ||
      (tag.uri !== "" && tag.uri !== "http://www.w3.org/2000/svg"))) {
      throw new Error("Expected SVG root");
    }
    const id = tag.attributes.id?.value;
    const node: OutlineElement = {
      label: id ? `${tag.name}#${id}` : tag.name,
      start,
      nameEnd: start + 1 + tag.name.length,
      end: parser.position,
      children: [],
    };
    (parent?.children ?? roots).push(node);
    stack.push(node);
  });
  parser.on("closetag", () => {
    const node = stack.pop();
    if (node !== undefined) {
      node.end = parser.position;
    }
  });
  try {
    parser.write(source).close();
    return roots;
  } catch {
    // Incomplete XML is expected while the document is being edited.
    return [];
  }
}
