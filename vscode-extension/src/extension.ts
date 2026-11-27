import * as vscode from "vscode";
import { SvgFileDecorationProvider } from "./SvgFileDecorationProvider.js";
import { SvgSymbolProvider } from "./SvgSymbolProvider.js";

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.window.registerFileDecorationProvider(new SvgFileDecorationProvider()),
    vscode.languages.registerDocumentSymbolProvider(
      [{ pattern: "**/*.[sS][vV][gG]" }],
      new SvgSymbolProvider(),
    ),
  );
}
