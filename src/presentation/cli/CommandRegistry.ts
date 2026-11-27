import { CommandArguments } from "../../application/arguments/CommandArguments.js";
import type { Command } from "../../application/commands/Command.js";
import type { ExtensionRegistry } from "../../application/extensions/ExtensionRegistry.js";
import type { ShapeFactory } from "../../application/factories/ShapeFactory.js";
import { PresentationError } from "../errors/PresentationError.js";

export class CommandRegistry {
  public constructor(
    private readonly extensions: ExtensionRegistry,
    private readonly factory: Pick<ShapeFactory, "syntaxes">,
  ) {}

  public parse(tokens: readonly string[]): Command {
    const name = tokens[0];
    if (name === undefined) {
      throw new PresentationError("empty command");
    }
    const command = this.extensions.get("commands", name);
    if (command === undefined) {
      throw new PresentationError(`unknown command: ${name}`);
    }
    return command.parse(new CommandArguments(tokens.slice(1)));
  }

  public help(): string {
    return [
      "Commands:",
      ...this.extensions.list("commands").map(({ syntax }) => `  ${syntax}`),
      "",
      "Shape creation:",
      ...this.factory.syntaxes.map((syntax) => `  ${syntax}`),
      "  All types support the suffix: in <containerId>",
    ].join("\n");
  }
}
