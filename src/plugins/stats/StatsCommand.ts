import type { CommandArguments } from "../../application/arguments/CommandArguments.js";
import { Command as ExecutableCommand } from "../../application/commands/Command.js";
import type { Command } from "../../application/extensions/Command.js";
import type { SvgDocument } from "../../domain/document/SvgDocument.js";

export class StatsCommand extends ExecutableCommand implements Command {
  public readonly name = "stats";
  public readonly syntax = "stats";

  public parse(args: CommandArguments): ExecutableCommand {
    args.expectCount(0, 0, this.syntax);
    return this;
  }

  public override execute(source: { getDocument(): SvgDocument }): string {
    const counts = new Map<string, number>();
    let total = 0;
    let containers = 0;
    for (const root of source.getDocument().getShapes()) {
      for (const shape of root.walk()) {
        if (shape.isContainer) {
          containers++;
        } else {
          counts.set(shape.kind, (counts.get(shape.kind) ?? 0) + 1);
          total++;
        }
      }
    }
    return [...[...counts].map(([type, count]) => `${type}: ${count}`), `(total ${total}, containers ${containers})`]
      .join("  ");
  }
}
