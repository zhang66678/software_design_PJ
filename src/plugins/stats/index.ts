import type { Plugin } from "../../application/extensions/PluginContext.js";
import { StatsCommand } from "./StatsCommand.js";

export { default as manifest } from "./package.json" with { type: "json" };

export default {
  activate(context) {
    context.register("commands", new StatsCommand());
  },
} satisfies Plugin;
