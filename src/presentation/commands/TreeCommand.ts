import { Command } from "../../application/commands/Command.js";
import type { TreeDecorator } from "../../application/extensions/TreeDecorator.js";
import type { EditorSession } from "../../application/session/EditorSession.js";
import type { DocumentFormatter } from "../formatters/DocumentFormatter.js";

export class TreeCommand extends Command {
  readonly #session: EditorSession;
  readonly #formatter: DocumentFormatter;
  readonly #id: string | undefined;

  public constructor(
    session: EditorSession, formatter: DocumentFormatter, id?: string,
    private readonly decorators: readonly TreeDecorator[] = [],
  ) {
    super();
    this.#session = session;
    this.#formatter = formatter;
    this.#id = id;
  }

  public override execute(): string {
    const document = this.#session.getDocument();
    const saved = this.decorators.length === 0 ? undefined : this.#session.getSavedDocument();
    const labels = this.decorators.map((decorator) => decorator.prepare(document, saved));
    return this.#formatter.tree(document, this.#id, labels);
  }
}
