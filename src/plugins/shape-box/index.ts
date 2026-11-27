import type { Plugin } from "../../application/extensions/PluginContext.js";
import { BoxAttributeHandler } from "./BoxAttributeHandler.js";
import { BoxProvider } from "./BoxProvider.js";
import { BoxTypeLabel } from "./BoxTypeLabel.js";

export { default as manifest } from "./package.json" with { type: "json" };

export default {
  activate(context, options) {
    let fill: string | undefined;
    if (options !== undefined) {
      if (typeof options !== "object" || options === null || !("fill" in options) || typeof options.fill !== "string") {
        throw new Error("box options must contain a string fill");
      }
      fill = options.fill;
    }
    context.register("shapes", new BoxProvider(fill));
    context.register("attributes", new BoxAttributeHandler());
    context.register("decorators", new BoxTypeLabel());
  },
} satisfies Plugin;
