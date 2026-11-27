import { readdirSync } from "node:fs";
import process from "node:process";
import type { DirectoryAccess, DirectoryEntry } from "./DirectoryAccess.js";

export class NodeDirectoryAccess implements DirectoryAccess {
  public currentPath(): string {
    return process.cwd();
  }

  public list(path: string): readonly DirectoryEntry[] {
    return readdirSync(path, { withFileTypes: true }).map((entry) => ({
      name: entry.name,
      kind: entry.isDirectory() ? "directory" : "file",
    }));
  }
}
