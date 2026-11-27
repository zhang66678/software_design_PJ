import * as vscode from "vscode";
import { parseOutline, type OutlineElement } from "./parseOutline.js";

export class SvgSymbolProvider implements vscode.DocumentSymbolProvider {
  public provideDocumentSymbols(
    document: vscode.TextDocument, token: vscode.CancellationToken,
  ): vscode.DocumentSymbol[] {
    if (token.isCancellationRequested) {
      return [];
    }
    return parseOutline(document.getText()).map((node) => this.toSymbol(document, node));
  }

  private toSymbol(document: vscode.TextDocument, node: OutlineElement): vscode.DocumentSymbol {
    const symbol = new vscode.DocumentSymbol(
      node.label,
      "",
      node.children.length > 0 ? vscode.SymbolKind.Namespace : vscode.SymbolKind.Field,
      new vscode.Range(document.positionAt(node.start), document.positionAt(node.end)),
      new vscode.Range(document.positionAt(node.start + 1), document.positionAt(node.nameEnd)),
    );
    symbol.children = node.children.map((child) => this.toSymbol(document, child));
    return symbol;
  }
}
