import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { extensionCategories } from "../application/extensions/ExtensionRegistry.js";
import type { Plugin, PluginManifest } from "../application/extensions/PluginContext.js";
import { PluginHost, errorReason } from "./PluginHost.js";

interface ConfigEntry {
  readonly module: string;
  readonly enabled?: boolean;
  readonly options?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEntry(value: unknown): value is ConfigEntry {
  return isRecord(value) && typeof value.module === "string" && value.module.trim() !== "" &&
    (value.enabled === undefined || typeof value.enabled === "boolean") &&
    Object.keys(value).every((key) => ["module", "enabled", "options"].includes(key));
}

function isManifest(value: unknown): value is PluginManifest {
  if (!isRecord(value) || typeof value.name !== "string" || value.name.trim() === "") {
    return false;
  }
  const { contributes } = value;
  return contributes === undefined || (isRecord(contributes) &&
    Object.entries(contributes).every(([category, names]) =>
      extensionCategories.some((known) => known === category) && Array.isArray(names) &&
      names.every((name: unknown) => typeof name === "string" && name.trim() !== "")));
}

export class ConfigLoader {
  public constructor(
    private readonly host: PluginHost,
    private readonly report: (message: string) => void,
  ) {}

  public async load(path: string): Promise<void> {
    const absolute = resolve(path);
    let entries: readonly ConfigEntry[];
    try {
      const config: unknown = JSON.parse(readFileSync(absolute, "utf8"));
      if (!isRecord(config) || Object.keys(config).length !== 1 ||
        !Array.isArray(config.plugins) || !config.plugins.every(isEntry)) {
        throw new Error("invalid config");
      }
      entries = config.plugins;
    } catch {
      this.report("error: invalid plugin config");
      return;
    }

    const resolveModule = createRequire(absolute).resolve;
    for (const entry of entries) {
      if (entry.enabled !== false) {
        await this.loadEntry(entry, resolveModule);
      }
    }
  }

  private async loadEntry(entry: ConfigEntry, resolveModule: (specifier: string) => string): Promise<void> {
    let file: string;
    let name = entry.module;
    try {
      file = resolveModule(entry.module);
    } catch (error) {
      this.report(isRecord(error) && error.code === "MODULE_NOT_FOUND"
        ? `error: plugin not found: ${entry.module}`
        : `error: plugin failed to activate: ${name} (${errorReason(error)})`);
      return;
    }

    try {
      const pkg = this.readManifest(file);
      name = pkg.name;
      const imported: { default?: Plugin } = await import(pathToFileURL(file).href);
      if (imported.default === undefined) {
        this.report(`error: plugin has no default export: ${entry.module}`);
        return;
      }
      this.host.load(imported.default, pkg, entry.options);
    } catch (error) {
      this.report(`error: plugin failed to activate: ${name} (${errorReason(error)})`);
    }
  }

  private readManifest(file: string): PluginManifest {
    let directory = dirname(file);
    while (true) {
      try {
        const manifest: unknown = JSON.parse(readFileSync(join(directory, "package.json"), "utf8"));
        if (!isManifest(manifest)) {
          throw new Error("invalid plugin manifest");
        }
        return manifest;
      } catch (error) {
        const parent = dirname(directory);
        if (!isRecord(error) || error.code !== "ENOENT" || parent === directory) {
          throw error;
        }
        directory = parent;
      }
    }
  }
}
