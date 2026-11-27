import type { CommandArguments } from "../arguments/CommandArguments.js";
import type { Command as ExecutableCommand } from "../commands/Command.js";

export interface Command {
  readonly name: string;
  readonly syntax: string;
  parse(args: CommandArguments): ExecutableCommand;
}
