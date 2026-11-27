import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { ExtensionRegistry } from "../../src/application/extensions/ExtensionRegistry.js";
import { ConfigLoader } from "../../src/bootstrap/ConfigLoader.js";
import { PluginHost } from "../../src/bootstrap/PluginHost.js";

test("rejects bad plugins individually, keeps prior and subsequent registrations, and passes options", async () => {
  const cwd = mkdtempSync(join(tmpdir(), "svg-plugins-"));
  try {
    const config = join(cwd, "plugins.config.json");
    const anchor = (name: string, contributes: object, body: string): void => {
      const dir = join(cwd, name);
      mkdirSync(dir);
      writeFileSync(join(dir, "package.json"), JSON.stringify({ name, main: "index.mjs", contributes }));
      writeFileSync(join(dir, "index.mjs"), body);
    };
    const register = (name: string): string =>
      `ctx.register("decorators", new (class { name = "${name}"; prepare() { return () => undefined; } })());`;
    const plugin = (body: string): string => `export default { activate(ctx, options) { ${body} } };`;
    anchor("first", { decorators: ["kept"] }, plugin(register("kept")));
    anchor("no-default", {}, "export const value = 1;");
    anchor("mismatch", { decorators: ["claimed"] }, plugin(register("actual")));
    anchor("wrong-category", { shapes: ["same-name"] }, plugin(register("same-name")));
    anchor("throws", { decorators: ["before-throw"] }, plugin(register("before-throw") + 'throw new Error("broken");'));
    anchor("duplicate", { decorators: ["before-duplicate", "kept"] },
      plugin(register("before-duplicate") + `try { ${register("kept")} } catch {}`));
    anchor("internal-duplicate", { decorators: ["twice"] }, plugin(register("twice") + register("twice")));
    anchor("dependency", {}, 'import "./missing.mjs"; export default {}');
    anchor("disabled", {}, 'throw new Error("must not evaluate");');
    anchor("last", { decorators: ["a", "z"] },
      plugin('if (options.color !== "blue") throw new Error("bad options");' + register("z") + register("a")));
    const names = ["first", "missing", "no-default", "mismatch", "wrong-category", "throws",
      "duplicate", "internal-duplicate", "dependency", "disabled", "last"];
    writeFileSync(config, JSON.stringify({ plugins: names.map((name) => ({
      module: `./${name}`, enabled: name !== "disabled", options: { color: "blue" },
    })) }));
    const registry = new ExtensionRegistry();
    const errors: string[] = [];
    const report = (message: string): void => { errors.push(message); };
    const loader = new ConfigLoader(new PluginHost(registry, report), report);
    await loader.load(config);
    assert.deepEqual(registry.list("decorators").map(({ name }) => name), ["kept", "z", "a"]);
    assert.deepEqual(errors.slice(0, 7), [
      "error: plugin not found: ./missing",
      "error: plugin has no default export: ./no-default",
      "error: plugin manifest mismatch: mismatch (declared: decorators/claimed, registered: decorators/actual)",
      "error: plugin manifest mismatch: wrong-category (declared: shapes/same-name, registered: decorators/same-name)",
      "error: plugin failed to activate: throws (broken)",
      "error: duplicate registration: decorators/kept",
      "error: duplicate registration: decorators/twice",
    ]);
    assert.equal(errors.length, 8);
    assert.match(errors[7] ?? "", /^error: plugin failed to activate: dependency .*missing\.mjs/u);

    for (const invalid of ["{", "[]", '{"plugins":[{"module":"./first","enabled":0}]}']) {
      errors.length = 0;
      writeFileSync(config, invalid);
      await loader.load(config);
      assert.deepEqual(errors, ["error: invalid plugin config"]);
      assert.equal(registry.list("decorators").length, 3);
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("the code assembly path also rolls back activation and manifest mismatch", () => {
  const registry = new ExtensionRegistry();
  const errors: string[] = [];
  const host = new PluginHost(registry, (message) => { errors.push(message); });
  host.load({
    activate(ctx) {
      ctx.register("decorators", { name: "temporary", prepare: () => () => undefined });
      throw new Error("test");
    },
  }, { name: "code", contributes: { decorators: ["temporary"] } });
  host.load({
    activate(ctx) {
      ctx.register("decorators", { name: "temporary", prepare: () => () => undefined });
    },
  }, { name: "mismatch" });
  assert.deepEqual(registry.list("decorators"), []);
  assert.deepEqual(errors, ["error: plugin failed to activate: code (test)",
    "error: plugin manifest mismatch: mismatch (declared: (none), registered: decorators/temporary)"]);
});

test("one plugin may publish multiple categories in any declaration order", () => {
  const registry = new ExtensionRegistry();
  const errors: string[] = [];
  const host = new PluginHost(registry, (message) => { errors.push(message); });
  host.load({
    activate(ctx) {
      ctx.register("decorators", { name: "label", prepare: () => () => undefined });
      ctx.register("attributes", { name: "attr", handles: () => false, apply() { /* unused */ } });
    },
  }, { name: "mixed", contributes: { attributes: ["attr"], decorators: ["label"] } });
  assert.deepEqual(errors, []);
  assert.equal(registry.get("decorators", "label")?.name, "label");
  assert.equal(registry.get("attributes", "attr")?.name, "attr");
});
