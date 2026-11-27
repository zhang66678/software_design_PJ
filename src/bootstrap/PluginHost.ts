import { ApplicationError } from "../application/errors/ApplicationError.js";
import { ExtensionRegistry, extensionCategories } from "../application/extensions/ExtensionRegistry.js";
import type { Plugin, PluginContext, PluginManifest } from "../application/extensions/PluginContext.js";

export function errorReason(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).replace(/[\r\n]+/gu, " ").trim();
}

export class PluginHost {
  public constructor(
    private readonly extensions: ExtensionRegistry,
    private readonly report: (message: string) => void,
  ) {}

  public load(plugin: Plugin, manifest: PluginManifest, options?: unknown): void {
    const staged = new ExtensionRegistry();
    let open = true;
    let registrationError: unknown;
    const context: PluginContext = {
      register: (category, extension) => {
        try {
          if (!open) {
            throw new ApplicationError("plugin registration is closed");
          }
          if (this.extensions.get(category, extension.name) !== undefined) {
            throw new ApplicationError(`duplicate registration: ${category}/${extension.name}`);
          }
          staged.register(category, extension);
        } catch (error) {
          registrationError = error;
          throw error;
        }
      },
    };

    try {
      plugin.activate(context, options);
    } catch (error) {
      this.reportFailure(manifest.name, registrationError ?? error);
      return;
    } finally {
      open = false;
    }
    if (registrationError !== undefined) {
      this.reportFailure(manifest.name, registrationError);
      return;
    }

    const declared = extensionCategories.flatMap((category) =>
      [...new Set(manifest.contributes?.[category] ?? [])].map((name) => `${category}/${name}`)).sort();
    const registered = extensionCategories.flatMap((category) =>
      staged.list(category).map(({ name }) => `${category}/${name}`)).sort();
    if (JSON.stringify(declared) !== JSON.stringify(registered)) {
      const display = (names: readonly string[]): string => names.join(", ") || "(none)";
      this.report(`error: plugin manifest mismatch: ${manifest.name} (declared: ${display(declared)}, registered: ${display(registered)})`);
      return;
    }
    for (const category of extensionCategories) {
      for (const extension of staged.list(category)) {
        this.extensions.register(category, extension);
      }
    }
  }

  private reportFailure(name: string, error: unknown): void {
    const reason = errorReason(error);
    this.report(reason.startsWith("duplicate registration:")
      ? `error: ${reason}`
      : `error: plugin failed to activate: ${name} (${reason})`);
  }
}
