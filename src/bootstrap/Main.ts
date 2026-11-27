import process from "node:process";
import { CommandExecutor } from "../application/commands/CommandExecutor.js";
import { ExtensionRegistry } from "../application/extensions/ExtensionRegistry.js";
import { ShapeFactory } from "../application/factories/ShapeFactory.js";
import { EditorSession } from "../application/session/EditorSession.js";
import { NodeTerminal } from "../infrastructure/terminal/NodeTerminal.js";
import { NodeSvgStorage } from "../infrastructure/storage/NodeSvgStorage.js";
import { SvgCodec } from "../infrastructure/svg/SvgCodec.js";
import { builtinCommands } from "../plugins/builtin/builtinCommands.js";
import { builtinShapeProviders } from "../plugins/builtin/builtinShapeProviders.js";
import dir, { manifest as dirManifest } from "../plugins/dir/index.js";
import box, { manifest as boxManifest } from "../plugins/shape-box/index.js";
import stats, { manifest as statsManifest } from "../plugins/stats/index.js";
import star, { manifest as starManifest } from "../plugins/tree-star/index.js";
import { CliLoop } from "../presentation/cli/CliLoop.js";
import { CommandRegistry } from "../presentation/cli/CommandRegistry.js";
import { Tokenizer } from "../presentation/cli/Tokenizer.js";
import { DocumentFormatter } from "../presentation/formatters/DocumentFormatter.js";
import { ErrorFormatter } from "../presentation/formatters/ErrorFormatter.js";
import { ConfigLoader } from "./ConfigLoader.js";
import { PluginHost } from "./PluginHost.js";

export class Main {
  public async run(args: readonly string[]): Promise<void> {
    const report = (message: string): void => { process.stderr.write(`${message}\n`); };
    const extensions = new ExtensionRegistry();
    const host = new PluginHost(extensions, report);
    for (const provider of builtinShapeProviders()) {
      extensions.register("shapes", provider);
    }

    const session = new EditorSession();
    const executor = new CommandExecutor(session);
    const factory = new ShapeFactory(extensions);
    const storage = new NodeSvgStorage(new SvgCodec(factory));
    const formatter = new DocumentFormatter();
    const registry = new CommandRegistry(extensions, factory);
    for (const command of builtinCommands(factory, session, formatter, storage, registry, extensions)) {
      extensions.register("commands", command);
    }

    if (args[0] === "--config" && args.length === 2 && args[1] !== undefined) {
      await new ConfigLoader(host, report).load(args[1]);
    } else if (args.length === 0) {
      this.loadCodePlugins(host);
    } else if (args.length !== 1 || args[0] !== "--no-plugins") {
      report("error: usage: svg-editor [--no-plugins | --config <path>]");
    }
    const loop = new CliLoop(new NodeTerminal(), new Tokenizer(), registry, executor, new ErrorFormatter());
    await loop.run();
  }

  private loadCodePlugins(host: PluginHost): void {
    host.load(stats, statsManifest);
    host.load(dir, dirManifest);
    host.load(box, boxManifest, { fill: "#4a90d9" });
    host.load(star, starManifest);
  }
}

new Main().run(process.argv.slice(2)).catch((error: unknown) => {
  process.stderr.write(`${new ErrorFormatter().format(error)}\n`);
  process.exitCode = 1;
});
