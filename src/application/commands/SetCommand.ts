import type { SvgDocument } from "../../domain/document/SvgDocument.js";
import { ApplicationError } from "../errors/ApplicationError.js";
import type { AttributeHandler } from "../extensions/AttributeHandler.js";
import { EditCommand } from "./EditCommand.js";

export class SetCommand extends EditCommand {
  readonly #id: string;
  readonly #attribute: string;
  readonly #value: string;

  public constructor(
    id: string, attribute: string, value: string,
    private readonly handlers: readonly AttributeHandler[] = [],
  ) {
    super();
    this.#id = id;
    this.#attribute = attribute;
    this.#value = value;
  }

  public override apply(document: SvgDocument): string {
    const shape = document.getShape(this.#id);
    const matches = this.handlers.filter((handler) => handler.handles(shape, this.#attribute));
    if (matches.length > 1) {
      throw new ApplicationError(`attribute handler conflict: ${shape.kind}/${this.#attribute}`);
    }
    const handler = matches[0];
    if (handler === undefined) {
      shape.set(this.#attribute, this.#value);
    } else {
      handler.apply(shape, this.#attribute, this.#value);
    }
    return `${shape.kind}#${shape.id} updated: ${this.#attribute}=${JSON.stringify(this.#value)}`;
  }
}
