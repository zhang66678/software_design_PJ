import type { CommandArguments } from "../../application/arguments/CommandArguments.js";
import { Command as ExecutableCommand } from "../../application/commands/Command.js";
import { ApplicationError } from "../../application/errors/ApplicationError.js";
import type { Command } from "../../application/extensions/Command.js";
import type { DirectoryAccess } from "./DirectoryAccess.js";

export class DirCommand extends ExecutableCommand implements Command {
  public readonly name = "dir";
  public readonly syntax = "dir";

  public constructor(private readonly directory: DirectoryAccess) {
    super();
  }

  public parse(args: CommandArguments): ExecutableCommand {
    args.expectCount(0, 0, this.syntax);
    return this;
  }

  public override execute(): string {
    const path = this.directory.currentPath();
    try {
      const entries = this.directory.list(path).filter(({ name }) => name !== "." && name !== "..");
      entries.sort((a, b) => {
        if (a.kind !== b.kind) {
          return a.kind === "directory" ? -1 : 1;
        }
        return a.name < b.name ? -1 : Number(a.name > b.name);
      });
      return entries.length === 0 ? "(empty directory)" : entries
        .map(({ kind, name }) => `${kind === "directory" ? "[DIR]" : "[FILE]"}  ${name}`).join("\n");
    } catch {
      throw new ApplicationError(`cannot read directory: ${path}`);
    }
  }
}
