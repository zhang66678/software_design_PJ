# CLI 重构指标

按 CLI 运行源码统计。VSCode 扩展单列。排除测试、配置、依赖包和构建产物。

行数按物理行计。圈复杂度按有实现的函数与方法各加 1，再为条件、循环、非默认 case、catch、三元表达式和短路运算各加 1。具体口径见生成脚本。

## 分类合计

- 内核。行数 2331 → 2214（增量 -117），圈复杂度 467 → 458（增量 -9）。
- 装配处。行数 29 → 244（增量 215），圈复杂度 2 → 79（增量 77）。
- 插件。行数 0 → 591（增量 591），圈复杂度 0 → 124（增量 124）。
- VSCode 扩展（单列）。行数 0 → 107（增量 107），圈复杂度 0 → 25（增量 25）。

## 内核文件明细

- `src/application/arguments/CommandArguments.ts`。CommandArguments · 命令参数校验。行数 46 → 46，圈复杂度 12 → 12（0）。
- `src/application/commands/AddToCommand.ts`。AddToCommand · 命令用例。行数 19 → 19，圈复杂度 2 → 2（0）。
- `src/application/commands/BackCommand.ts`。BackCommand · 命令用例。行数 16 → 16，圈复杂度 2 → 2（0）。
- `src/application/commands/CanvasCommand.ts`。CanvasCommand · 命令用例。行数 26 → 26，圈复杂度 6 → 6（0）。
- `src/application/commands/Command.ts`。Command · 命令用例。行数 5 → 5，圈复杂度 0 → 0（0）。
- `src/application/commands/CommandExecutor.ts`。CommandExecutor · 命令用例。行数 47 → 59，圈复杂度 6 → 9（3）。
- `src/application/commands/CreateCommand.ts`。CreateCommand · 命令用例。行数 34 → 34，圈复杂度 3 → 3（0）。
- `src/application/commands/DeleteCommand.ts`。DeleteCommand · 命令用例。行数 16 → 16，圈复杂度 2 → 2（0）。
- `src/application/commands/EditCommand.ts`。EditCommand · 命令用例。行数 11 → 11，圈复杂度 1 → 1（0）。
- `src/application/commands/FrontCommand.ts`。FrontCommand · 命令用例。行数 16 → 16，圈复杂度 2 → 2（0）。
- `src/application/commands/GroupCommand.ts`。GroupCommand · 命令用例。行数 18 → 18，圈复杂度 2 → 2（0）。
- `src/application/commands/InitCommand.ts`。InitCommand · 命令用例。行数 20 → 20，圈复杂度 2 → 2（0）。
- `src/application/commands/MoveCommand.ts`。MoveCommand · 命令用例。行数 26 → 26，圈复杂度 3 → 3（0）。
- `src/application/commands/ReadCommand.ts`。ReadCommand · 命令用例。行数 25 → 25，圈复杂度 4 → 4（0）。
- `src/application/commands/RedoCommand.ts`。RedoCommand · 命令用例。行数 8 → 8，圈复杂度 1 → 1（0）。
- `src/application/commands/SaveCommand.ts`。SaveCommand · 命令用例。行数 34 → 35，圈复杂度 6 → 6（0）。
- `src/application/commands/ScaleCommand.ts`。ScaleCommand · 命令用例。行数 19 → 19，圈复杂度 2 → 2（0）。
- `src/application/commands/SetCommand.ts`。SetCommand · 命令用例。行数 21 → 35，圈复杂度 2 → 5（3）。
- `src/application/commands/UndoCommand.ts`。UndoCommand · 命令用例。行数 8 → 8，圈复杂度 1 → 1（0）。
- `src/application/commands/UngroupCommand.ts`。UngroupCommand · 命令用例。行数 16 → 16，圈复杂度 2 → 2（0）。
- `src/application/errors/ApplicationError.ts`。ApplicationError · 分层错误类型。行数 6 → 6，圈复杂度 1 → 1（0）。
- `src/application/extensions/AttributeHandler.ts`。AttributeHandler · 扩展接口、协议或注册表，新增。行数 0 → 9，圈复杂度 0 → 0（0）。
- `src/application/extensions/Command.ts`。Command · 扩展接口、协议或注册表，新增。行数 0 → 8，圈复杂度 0 → 0（0）。
- `src/application/extensions/ExtensionRegistry.ts`。ExtensionRegistry · 扩展接口、协议或注册表，新增。行数 0 → 29，圈复杂度 0 → 6（6）。
- `src/application/extensions/PluginContext.ts`。PluginContext · 扩展接口、协议或注册表，新增。行数 0 → 26，圈复杂度 0 → 0（0）。
- `src/application/extensions/ShapeProvider.ts`。ShapeProvider · 扩展接口、协议或注册表，新增。行数 0 → 10，圈复杂度 0 → 0（0）。
- `src/application/extensions/TreeDecorator.ts`。TreeDecorator · 扩展接口、协议或注册表，新增。行数 0 → 8，圈复杂度 0 → 0（0）。
- `src/application/factories/ShapeFactory.ts`。ShapeFactory · 依据注册项创建和读回图形。行数 145 → 48，圈复杂度 31 → 18（-13）。
- `src/application/history/CommandHistory.ts`。CommandHistory · 快照与撤销重做记录。行数 53 → 53，圈复杂度 8 → 8（0）。
- `src/application/history/DocumentSnapshot.ts`。DocumentSnapshot · 快照与撤销重做记录。行数 13 → 13，圈复杂度 2 → 2（0）。
- `src/application/history/HistoryEntry.ts`。HistoryEntry · 快照与撤销重做记录。行数 28 → 28，圈复杂度 3 → 3（0）。
- `src/application/ports/SvgStorage.ts`。SvgStorage · 外部 I/O 接口。行数 11 → 11，圈复杂度 0 → 0（0）。
- `src/application/session/EditorSession.ts`。EditorSession · 当前文档、文件路径和保存点。行数 37 → 47，圈复杂度 7 → 9（2）。
- `src/domain/document/SvgDocument.ts`。SvgDocument · 文档层级与全局 id。行数 226 → 229，圈复杂度 65 → 66（1）。
- `src/domain/errors/DomainError.ts`。DomainError · 分层错误类型。行数 6 → 6，圈复杂度 1 → 1（0）。
- `src/domain/shapes/Circle.ts`。Circle · 图形、样式与公开描述。行数 60 → 60，圈复杂度 11 → 11（0）。
- `src/domain/shapes/Ellipse.ts`。Ellipse · 图形、样式与公开描述。行数 67 → 67，圈复杂度 12 → 12（0）。
- `src/domain/shapes/Group.ts`。Group · 图形、样式与公开描述。行数 72 → 72，圈复杂度 20 → 20（0）。
- `src/domain/shapes/Line.ts`。Line · 图形、样式与公开描述。行数 64 → 64，圈复杂度 10 → 10（0）。
- `src/domain/shapes/Rect.ts`。Rect · 图形、样式与公开描述。行数 105 → 105，圈复杂度 16 → 16（0）。
- `src/domain/shapes/Shape.ts`。Shape · 图形、样式与公开描述。行数 105 → 113，圈复杂度 21 → 23（2）。
- `src/domain/shapes/ShapeDescription.ts`。ShapeDescription · 图形、样式与公开描述。行数 8 → 8，圈复杂度 0 → 0（0）。
- `src/domain/shapes/Style.ts`。Style · 图形、样式与公开描述。行数 80 → 80，圈复杂度 21 → 21（0）。
- `src/domain/shapes/Text.ts`。Text · 图形、样式与公开描述。行数 65 → 65，圈复杂度 12 → 12（0）。
- `src/infrastructure/storage/NodeSvgStorage.ts`。NodeSvgStorage · SVG 文件存储适配。行数 52 → 52，圈复杂度 7 → 7（0）。
- `src/infrastructure/svg/SvgCodec.ts`。SvgCodec · SVG XML 编解码。行数 197 → 198，圈复杂度 68 → 69（1）。
- `src/infrastructure/terminal/NodeTerminal.ts`。NodeTerminal · 交互终端适配。行数 43 → 43，圈复杂度 10 → 10（0）。
- `src/presentation/cli/CliLoop.ts`。CliLoop · CLI 分词、循环或分派。行数 47 → 47，圈复杂度 5 → 5（0）。
- `src/presentation/cli/CommandRegistry.ts`。CommandRegistry · CLI 分词、循环或分派。行数 218 → 35，圈复杂度 30 → 7（-23）。
- `src/presentation/cli/Tokenizer.ts`。Tokenizer · CLI 分词、循环或分派。行数 48 → 48，圈复杂度 14 → 14（0）。
- `src/presentation/commands/HelpCommand.ts`。HelpCommand · 命令用例。行数 15 → 15，圈复杂度 2 → 2（0）。
- `src/presentation/commands/ShowCommand.ts`。ShowCommand · 命令用例。行数 20 → 20，圈复杂度 2 → 2（0）。
- `src/presentation/commands/TreeCommand.ts`。TreeCommand · 命令用例。行数 20 → 27，圈复杂度 2 → 4（2）。
- `src/presentation/errors/PresentationError.ts`。PresentationError · 分层错误类型。行数 6 → 6，圈复杂度 1 → 1（0）。
- `src/presentation/formatters/DocumentFormatter.ts`。DocumentFormatter · 将模型或异常转成终端文本。行数 69 → 86，圈复杂度 21 → 28（7）。
- `src/presentation/formatters/ErrorFormatter.ts`。ErrorFormatter · 将模型或异常转成终端文本。行数 7 → 7，圈复杂度 3 → 3（0）。
- `src/presentation/ports/Terminal.ts`。Terminal · 外部 I/O 接口。行数 7 → 7，圈复杂度 0 → 0（0）。

## 装配处文件明细

- `src/bootstrap/ConfigLoader.ts`。配置验证、模块查找和求值，新增。行数 0 → 109，圈复杂度 0 → 44（44）。
- `src/bootstrap/Main.ts`。启动入口和组合根。行数 29 → 64，圈复杂度 2 → 12（10）。
- `src/bootstrap/PluginHost.ts`。激活暂存、清单比对、原子发布，新增。行数 0 → 71，圈复杂度 0 → 23（23）。

## 插件文件明细

- `src/plugins/builtin/BuiltinCommand.ts`。builtin 插件的 BuiltinCommand，新增。行数 0 → 15，圈复杂度 0 → 2（2）。
- `src/plugins/builtin/BuiltinShapeProvider.ts`。builtin 插件的 BuiltinShapeProvider，新增。行数 0 → 50，圈复杂度 0 → 15（15）。
- `src/plugins/builtin/builtinCommands.ts`。builtin 插件的 builtinCommands，新增。行数 0 → 127，圈复杂度 0 → 25（25）。
- `src/plugins/builtin/builtinShapeProviders.ts`。builtin 插件的 builtinShapeProviders，新增。行数 0 → 91，圈复杂度 0 → 11（11）。
- `src/plugins/dir/DirCommand.ts`。dir 插件的 DirCommand，新增。行数 0 → 36，圈复杂度 0 → 13（13）。
- `src/plugins/dir/DirectoryAccess.ts`。dir 插件的 DirectoryAccess，新增。行数 0 → 9，圈复杂度 0 → 0（0）。
- `src/plugins/dir/NodeDirectoryAccess.ts`。dir 插件的 NodeDirectoryAccess，新增。行数 0 → 16，圈复杂度 0 → 4（4）。
- `src/plugins/dir/index.ts`。dir 插件的 激活入口，新增。行数 0 → 11，圈复杂度 0 → 1（1）。
- `src/plugins/shape-box/Box.ts`。shape-box 插件的 Box，新增。行数 0 → 42，圈复杂度 0 → 10（10）。
- `src/plugins/shape-box/BoxAttributeHandler.ts`。shape-box 插件的 BoxAttributeHandler，新增。行数 0 → 28，圈复杂度 0 → 7（7）。
- `src/plugins/shape-box/BoxProvider.ts`。shape-box 插件的 BoxProvider，新增。行数 0 → 50，圈复杂度 0 → 8（8）。
- `src/plugins/shape-box/BoxTypeLabel.ts`。shape-box 插件的 BoxTypeLabel，新增。行数 0 → 10，圈复杂度 0 → 3（3）。
- `src/plugins/shape-box/index.ts`。shape-box 插件的 激活入口，新增。行数 0 → 21，圈复杂度 0 → 6（6）。
- `src/plugins/stats/StatsCommand.ts`。stats 插件的 StatsCommand，新增。行数 0 → 32，圈复杂度 0 → 7（7）。
- `src/plugins/stats/index.ts`。stats 插件的 激活入口，新增。行数 0 → 10，圈复杂度 0 → 1（1）。
- `src/plugins/tree-star/ModifiedStar.ts`。tree-star 插件的 ModifiedStar，新增。行数 0 → 33，圈复杂度 0 → 10（10）。
- `src/plugins/tree-star/index.ts`。tree-star 插件的 激活入口，新增。行数 0 → 10，圈复杂度 0 → 1（1）。

## VSCode 扩展（单列）文件明细

- `vscode-extension/src/SvgFileDecorationProvider.ts`。SvgFileDecorationProvider 的编辑器扩展实现，新增。行数 0 → 20，圈复杂度 0 → 6（6）。
- `vscode-extension/src/SvgSymbolProvider.ts`。SvgSymbolProvider 的编辑器扩展实现，新增。行数 0 → 25，圈复杂度 0 → 6（6）。
- `vscode-extension/src/extension.ts`。注册 Explorer 装饰和 Outline 符号提供器，新增。行数 0 → 13，圈复杂度 0 → 1（1）。
- `vscode-extension/src/parseOutline.ts`。parseOutline 的编辑器扩展实现，新增。行数 0 → 49，圈复杂度 0 → 12（12）。
