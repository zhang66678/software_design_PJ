import { ApplicationError } from "../errors/ApplicationError.js";
import type { ExtensionCategory, PluginContext, PluginContributions } from "./PluginContext.js";

export const extensionCategories = ["shapes", "commands", "decorators", "attributes"] as const;

export class ExtensionRegistry implements PluginContext {
  readonly #extensions: { [K in ExtensionCategory]: Map<string, PluginContributions[K]> } = {
    shapes: new Map(), commands: new Map(), decorators: new Map(), attributes: new Map(),
  };

  public register<K extends ExtensionCategory>(category: K, extension: PluginContributions[K]): void {
    const map = this.#extensions[category];
    if (typeof extension.name !== "string" || extension.name.trim().length === 0) {
      throw new ApplicationError(`invalid registration: ${category}`);
    }
    if (map.has(extension.name)) {
      throw new ApplicationError(`duplicate registration: ${category}/${extension.name}`);
    }
    map.set(extension.name, extension);
  }

  public get<K extends ExtensionCategory>(category: K, name: string): PluginContributions[K] | undefined {
    return this.#extensions[category].get(name);
  }

  public list<K extends ExtensionCategory>(category: K): readonly PluginContributions[K][] {
    return [...this.#extensions[category].values()];
  }
}
