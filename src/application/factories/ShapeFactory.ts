import type { Shape } from "../../domain/shapes/Shape.js";
import { ApplicationError } from "../errors/ApplicationError.js";
import type { ExtensionRegistry } from "../extensions/ExtensionRegistry.js";
import type { ShapeProvider } from "../extensions/ShapeProvider.js";

export class ShapeFactory {
  public constructor(private readonly extensions: ExtensionRegistry) {}

  public get syntaxes(): readonly string[] {
    return this.extensions.list("shapes").map((provider) => provider.syntax);
  }

  public create(type: string, id: string, parameters: readonly string[]): Shape {
    const provider = this.provider(type);
    return this.validate(provider, id, provider.create(id, parameters));
  }

  public fromSvg(
    type: string, id: string, attributes: Readonly<Record<string, string>>,
    textContent: string, children: readonly Shape[],
  ): Shape {
    const { "data-kind": kind, ...ordinary } = attributes;
    const specialized = kind === undefined ? undefined : this.extensions.get("shapes", kind);
    if (specialized !== undefined && specialized.svgTag !== type) {
      throw new ApplicationError(`invalid SVG tag <${type}> for shape kind ${kind}`);
    }
    const provider = specialized ?? this.provider(type);
    if (kind !== undefined && specialized === undefined && !provider.allowUnknownKind) {
      throw new ApplicationError(`unsupported SVG attribute: data-kind on <${type}>`);
    }
    return this.validate(provider, id, provider.fromSvg(id, ordinary, textContent, children));
  }

  private provider(type: string): ShapeProvider {
    const provider = this.extensions.get("shapes", type);
    if (provider === undefined) {
      throw new ApplicationError(`unknown shape type: ${type} (is the plugin loaded?)`);
    }
    return provider;
  }

  private validate(provider: ShapeProvider, id: string, shape: Shape): Shape {
    if (shape.id !== id || shape.type !== provider.svgTag || shape.kind !== provider.name) {
      throw new ApplicationError(`invalid shape from provider: ${provider.name}`);
    }
    return shape;
  }
}
