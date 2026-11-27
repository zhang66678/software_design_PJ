export interface DirectoryEntry {
  readonly name: string;
  readonly kind: "directory" | "file";
}

export interface DirectoryAccess {
  currentPath(): string;
  list(path: string): readonly DirectoryEntry[];
}
