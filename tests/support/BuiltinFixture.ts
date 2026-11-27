import { ExtensionRegistry } from "../../src/application/extensions/ExtensionRegistry.js";
import { ShapeFactory } from "../../src/application/factories/ShapeFactory.js";
import type { SvgStorage } from "../../src/application/ports/SvgStorage.js";
import type { EditorSession } from "../../src/application/session/EditorSession.js";
import { SvgCodec } from "../../src/infrastructure/svg/SvgCodec.js";
import { builtinCommands } from "../../src/plugins/builtin/builtinCommands.js";
import { builtinShapeProviders } from "../../src/plugins/builtin/builtinShapeProviders.js";
import { CommandRegistry } from "../../src/presentation/cli/CommandRegistry.js";
import { DocumentFormatter } from "../../src/presentation/formatters/DocumentFormatter.js";

export function builtinExtensions(): ExtensionRegistry {
  const extensions = new ExtensionRegistry();
  for (const provider of builtinShapeProviders()) {
    extensions.register("shapes", provider);
  }
  return extensions;
}

export function builtinFactory(): ShapeFactory {
  return new ShapeFactory(builtinExtensions());
}

export function builtinCodec(): SvgCodec {
  return new SvgCodec(builtinFactory());
}

export function builtinRegistry(session: EditorSession, storage: SvgStorage): CommandRegistry {
  const extensions = builtinExtensions();
  const factory = new ShapeFactory(extensions);
  const registry = new CommandRegistry(extensions, factory);
  for (const command of builtinCommands(factory, session, new DocumentFormatter(), storage, registry, extensions)) {
    extensions.register("commands", command);
  }
  return registry;
}
