import type { AttributeHandler } from "./AttributeHandler.js";
import type { Command } from "./Command.js";
import type { ShapeProvider } from "./ShapeProvider.js";
import type { TreeDecorator } from "./TreeDecorator.js";

export interface PluginContributions {
  readonly shapes: ShapeProvider;
  readonly commands: Command;
  readonly decorators: TreeDecorator;
  readonly attributes: AttributeHandler;
}

export type ExtensionCategory = keyof PluginContributions;

export interface PluginContext {
  register<K extends ExtensionCategory>(category: K, extension: PluginContributions[K]): void;
}

export interface Plugin {
  activate(context: PluginContext, options?: unknown): void;
}

export interface PluginManifest {
  readonly name: string;
  readonly contributes?: Readonly<Partial<Record<ExtensionCategory, readonly string[]>>>;
}
