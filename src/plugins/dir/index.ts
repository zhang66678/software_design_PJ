import type { Plugin } from "../../application/extensions/PluginContext.js";
import { DirCommand } from "./DirCommand.js";
import { NodeDirectoryAccess } from "./NodeDirectoryAccess.js";

export { default as manifest } from "./package.json" with { type: "json" };

export default {
  activate(context) {
    context.register("commands", new DirCommand(new NodeDirectoryAccess()));
  },
} satisfies Plugin;
