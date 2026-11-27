import * as vscode from "vscode";

export class SvgFileDecorationProvider implements vscode.FileDecorationProvider {
  public async provideFileDecoration(
    uri: vscode.Uri, token: vscode.CancellationToken,
  ): Promise<vscode.FileDecoration | undefined> {
    if (!/\.svg$/iu.test(uri.path) || token.isCancellationRequested) {
      return undefined;
    }
    try {
      const { type } = await vscode.workspace.fs.stat(uri);
      if (!token.isCancellationRequested && (type & vscode.FileType.File) !== 0) {
        return new vscode.FileDecoration("[]", "SVG file");
      }
    } catch {
      // Explorer can ask after a file was removed or became inaccessible.
    }
    return undefined;
  }
}
