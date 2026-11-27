import assert from "node:assert/strict";
import { test } from "node:test";
import { parseOutline } from "./parseOutline.js";

const source = '<svg>\r\n  <g id="outer"><g id="inner"><rect\r\n id="start"/></g><text>😀</text></g>\r\n</svg>';

test("builds a native-symbol tree including anonymous nodes and exact source offsets", () => {
  const [root] = parseOutline(source);
  assert.ok(root);
  const [outer] = root.children;
  assert.ok(outer);
  const [inner, note] = outer.children;
  assert.ok(inner);
  const [rect] = inner.children;
  assert.ok(rect);
  assert.deepEqual([root.label, outer.label, inner.label, rect.label, note?.label],
    ["svg", "g#outer", "g#inner", "rect#start", "text"]);
  assert.equal(source.slice(rect.start + 1, rect.nameEnd), "rect");
  assert.equal(source.slice(rect.start, rect.end), '<rect\r\n id="start"/>');
  assert.equal(source.slice(note?.start, note?.end), "<text>😀</text>");
  assert.equal(root.end, source.length);
});

test("reparses the edited buffer and recovers after malformed XML", () => {
  assert.equal(parseOutline(source.replace("outer", "edited"))[0]?.children[0]?.label, "g#edited");
  for (const malformed of ["<svg><g>", "<svg><g></svg>", "<svg/><svg/>", "<html/>"]) {
    assert.deepEqual(parseOutline(malformed), []);
  }
  assert.equal(parseOutline(source)[0]?.label, "svg");
});
