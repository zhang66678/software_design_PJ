import type { Plugin } from "../../application/extensions/PluginContext.js";
import { ModifiedStar } from "./ModifiedStar.js";

export { default as manifest } from "./package.json" with { type: "json" };

export default {
  activate(context) {
    context.register("decorators", new ModifiedStar());
  },
} satisfies Plugin;
