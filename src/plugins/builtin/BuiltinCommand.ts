import type { CommandArguments } from "../../application/arguments/CommandArguments.js";
import type { Command as ExecutableCommand } from "../../application/commands/Command.js";
import type { Command } from "../../application/extensions/Command.js";

export class BuiltinCommand implements Command {
  public constructor(
    public readonly name: string,
    public readonly syntax: string,
    private readonly create: (args: CommandArguments, syntax: string) => ExecutableCommand,
  ) {}

  public parse(args: CommandArguments): ExecutableCommand {
    return this.create(args, this.syntax);
  }
}
