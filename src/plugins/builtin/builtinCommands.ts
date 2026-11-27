import { AddToCommand } from "../../application/commands/AddToCommand.js";
import { BackCommand } from "../../application/commands/BackCommand.js";
import { CanvasCommand } from "../../application/commands/CanvasCommand.js";
import { CreateCommand } from "../../application/commands/CreateCommand.js";
import { DeleteCommand } from "../../application/commands/DeleteCommand.js";
import { FrontCommand } from "../../application/commands/FrontCommand.js";
import { GroupCommand } from "../../application/commands/GroupCommand.js";
import { InitCommand } from "../../application/commands/InitCommand.js";
import { MoveCommand } from "../../application/commands/MoveCommand.js";
import { ReadCommand } from "../../application/commands/ReadCommand.js";
import { RedoCommand } from "../../application/commands/RedoCommand.js";
import { ScaleCommand } from "../../application/commands/ScaleCommand.js";
import { SaveCommand } from "../../application/commands/SaveCommand.js";
import { SetCommand } from "../../application/commands/SetCommand.js";
import { UndoCommand } from "../../application/commands/UndoCommand.js";
import { UngroupCommand } from "../../application/commands/UngroupCommand.js";
import type { ShapeFactory } from "../../application/factories/ShapeFactory.js";
import type { SvgStorage } from "../../application/ports/SvgStorage.js";
import type { EditorSession } from "../../application/session/EditorSession.js";
import { HelpCommand } from "../../presentation/commands/HelpCommand.js";
import { ShowCommand } from "../../presentation/commands/ShowCommand.js";
import { TreeCommand } from "../../presentation/commands/TreeCommand.js";
import type { DocumentFormatter } from "../../presentation/formatters/DocumentFormatter.js";
import type { ExtensionRegistry } from "../../application/extensions/ExtensionRegistry.js";
import type { CommandRegistry } from "../../presentation/cli/CommandRegistry.js";
import { BuiltinCommand } from "./BuiltinCommand.js";

export function builtinCommands(
  factory: ShapeFactory,
  session: EditorSession,
  formatter: DocumentFormatter,
  storage: SvgStorage,
  registry: CommandRegistry,
  extensions: ExtensionRegistry,
): readonly BuiltinCommand[] {
  return [
    new BuiltinCommand("init", "init [w] [h]", (args, syntax) => {
      args.expectCount(0, 2, syntax);
      const width = args.optionalAt(0) === undefined ? undefined : args.numberAt(0, "width");
      const height = args.optionalAt(1) === undefined ? undefined : args.numberAt(1, "height");
      return new InitCommand(width, height);
    }),
    new BuiltinCommand("canvas", "canvas [w] [h]", (args, syntax) => {
      args.expectCount(0, 2, syntax);
      const width = args.optionalAt(0) === undefined ? undefined : args.numberAt(0, "width");
      const height = args.optionalAt(1) === undefined ? undefined : args.numberAt(1, "height");
      return new CanvasCommand(session, width, height);
    }),
    new BuiltinCommand("read", "read <file.svg>", (args, syntax) => {
      args.expectCount(1, 1, syntax);
      return new ReadCommand(storage, args.stringAt(0, "file path"));
    }),
    new BuiltinCommand("save", "save [file.svg]", (args, syntax) => {
      args.expectCount(0, 1, syntax);
      return new SaveCommand(session, storage, args.optionalAt(0));
    }),
    new BuiltinCommand("create", "create <type> <id> [params...] [in <containerId>]", (args, syntax) => {
      args.expectCount(2, Infinity, syntax);
      let parameters = args.slice(2);
      let containerId: string | undefined;
      if (parameters.at(-2) === "in") {
        containerId = parameters.at(-1);
        parameters = parameters.slice(0, -2);
      }
      return new CreateCommand(factory, args.stringAt(0, "type"), args.stringAt(1, "id"), parameters, containerId);
    }),
    new BuiltinCommand("delete", "delete <id>", (args, syntax) => {
      args.expectCount(1, 1, syntax);
      return new DeleteCommand(args.stringAt(0, "id"));
    }),
    new BuiltinCommand("addto", "addto <gid> <id>", (args, syntax) => {
      args.expectCount(2, 2, syntax);
      return new AddToCommand(args.stringAt(0, "container id"), args.stringAt(1, "id"));
    }),
    new BuiltinCommand("group", "group <newGid> <id1> <id2>...", (args, syntax) => {
      args.expectCount(2, Infinity, syntax);
      return new GroupCommand(args.stringAt(0, "new group id"), args.slice(1));
    }),
    new BuiltinCommand("ungroup", "ungroup <gid>", (args, syntax) => {
      args.expectCount(1, 1, syntax);
      return new UngroupCommand(args.stringAt(0, "group id"));
    }),
    new BuiltinCommand("front", "front <id>", (args, syntax) => {
      args.expectCount(1, 1, syntax);
      return new FrontCommand(args.stringAt(0, "id"));
    }),
    new BuiltinCommand("back", "back <id>", (args, syntax) => {
      args.expectCount(1, 1, syntax);
      return new BackCommand(args.stringAt(0, "id"));
    }),
    new BuiltinCommand("move", "move <id> <dx> <dy>", (args, syntax) => {
      args.expectCount(3, 3, syntax);
      return new MoveCommand(args.stringAt(0, "id"), args.numberAt(1, "dx"), args.numberAt(2, "dy"));
    }),
    new BuiltinCommand("scale", "scale <id> <factor>", (args, syntax) => {
      args.expectCount(2, 2, syntax);
      return new ScaleCommand(args.stringAt(0, "id"), args.numberAt(1, "factor"));
    }),
    new BuiltinCommand("set", "set <id> <attr> <value>", (args, syntax) => {
      args.expectCount(3, 3, syntax);
      return new SetCommand(
        args.stringAt(0, "id"), args.stringAt(1, "attribute"), args.stringAt(2, "value"),
        extensions.list("attributes"),
      );
    }),
    new BuiltinCommand("tree", "tree [id]", (args, syntax) => {
      args.expectCount(0, 1, syntax);
      return new TreeCommand(session, formatter, args.optionalAt(0), extensions.list("decorators"));
    }),
    new BuiltinCommand("show", "show <id>", (args, syntax) => {
      args.expectCount(1, 1, syntax);
      return new ShowCommand(session, formatter, args.stringAt(0, "id"));
    }),
    new BuiltinCommand("help", "help", (args, syntax) => {
      args.expectCount(0, 0, syntax);
      return new HelpCommand(registry);
    }),
    new BuiltinCommand("undo", "undo", (args, syntax) => {
      args.expectCount(0, 0, syntax);
      return new UndoCommand();
    }),
    new BuiltinCommand("redo", "redo", (args, syntax) => {
      args.expectCount(0, 0, syntax);
      return new RedoCommand();
    }),
  ];
}
