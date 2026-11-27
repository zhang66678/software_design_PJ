# Lab 1 Phase 2 实验报告

张书玮 · 24302010045

[原项目仓库](https://github.com/zhang66678/software_design_PJ) · [Phase 1 基线](https://github.com/zhang66678/software_design_PJ/tree/final) · [Phase 2 提交](https://github.com/zhang66678/software_design_PJ/tree/p2) · [配置装配证明分支](https://github.com/zhang66678/software_design_PJ/tree/p2-config-demo)

## VSCode 扩展

[安装、启动与复现步骤](../vscode-extension/README.md)提供独立的 Node.js 构建和 Extension Development Host 启动方式。[实践记录](vscode/README.md)包含 VSCode 1.147.0 上的文件徽标、点击定位、实时编辑和未闭合 XML 截图，以及宿主职责、Decorator 和 Adapter 对照、Phase 1 代码复用评估。

## CLI 架构演进

- [重构前模块依赖图](architecture.puml)保留 Phase 1 的结构。CLI 命令集中在 `CommandRegistry` 列表中，图形创建、属性映射和读回规则集中在 `ShapeFactory`。
- [重构后模块依赖图](architecture-p2.puml)展示四个接口和注册表的位置。表示层消费命令、形状语法和树标签，应用层消费图形提供器和属性行为。命令执行、Composite 图形模型与快照历史保持原有职责。
- `src/bootstrap` 装配内置项和可选项，`ConfigLoader` 使用配置项定位模块，`PluginHost.load` 校验并发布贡献。可选插件依赖 `src/application` 公开扩展契约、命令协议和 `src/domain` 领域抽象。内核和渲染器中搜索插件实现类名无引用。
- `src/plugins/builtin` 提供原十九条命令和六种图形。领域层保留 `Group`、`Rect`、`Text` 等类型供 Composite 和公共领域行为复用。新增图形通过注册的 provider 接入，形状工厂从注册表读取当前集合。现有命令实现继续作为具体用例运行。
- 未来可以通过注册新增图形、命令、树标签和语义属性。当前仍沿用同一套 SVG 编解码、快照历史和 REPL，无额外扩展接口。

## 扩展点清单

所有类别均预约稳定的 `name`。装配契约错误由 `PluginHost.load` 向标准错误报告，失败插件的暂存项不会发布。同类别重名报 `error: duplicate registration: <category>/<name>`。下列命令运行时错误由 `CliLoop.run` 统一格式化为 `error:`，随后继续处理输入。

### ShapeProvider

- 职责与位置。[`ShapeProvider.ts`](../src/application/extensions/ShapeProvider.ts)声明类型名、SVG 标签、语法、创建和读回。[`ShapeFactory.ts`](../src/application/factories/ShapeFactory.ts)的 `create`、`fromSvg` 调用提供器，`syntaxes` 供 `help` 使用。[`SvgCodec.ts`](../src/infrastructure/svg/SvgCodec.ts)的 `restore` 把解析好的子树交给工厂，`element` 根据类型和 kind 写标记。
- 实现与缺省。[`BuiltinShapeProvider`](../src/plugins/builtin/BuiltinShapeProvider.ts)实例提供 rect、circle、ellipse、line、text、g。[`BoxProvider`](../src/plugins/shape-box/BoxProvider.ts)负责 `box`。关闭可选插件后六种内置图形可用，`create box` 报未知图形类型，已存 SVG 的 box 降级为 `g`。
- 违约。工厂的 `validate` 检查生成图形的 id、kind、SVG 标签，错误报 `error: invalid shape from provider: <name>`。标签与已注册 kind 不符、文档内 id 重复、复合部件缺失分别由工厂、文档和 `Box` 构造验证，整条创建或读取失败。
- 验证。[`Box.test.ts`](../tests/plugins/Box.test.ts)验证注册、创建、子部件冲突和不变量。[`Phase2.test.ts`](../tests/integration/Phase2.test.ts)验证保存、复原、降级和读取失败后的历史。

### Command

- 职责与位置。[`Command.ts`](../src/application/extensions/Command.ts)提供命令名、语法及 `parse`。[`CommandRegistry.ts`](../src/presentation/cli/CommandRegistry.ts)的 `parse` 查注册表并传 `CommandArguments`，`help` 读取语法。[`CliLoop.ts`](../src/presentation/cli/CliLoop.ts)的 `run` 调用返回的命令对象。
- 实现与缺省。内置表包含 `BuiltinCommand` 实例。[`StatsCommand`](../src/plugins/stats/StatsCommand.ts)和 [`DirCommand`](../src/plugins/dir/DirCommand.ts)是独立插件。禁用任一插件，`help` 中对应命令消失，执行时出现 `error: unknown command: <name>`。两条命令均不会记录编辑历史。
- 违约。命令插件自行用 `CommandArguments.expectCount` 校验参数，`stats extra` 和 `dir extra` 报 `error: usage: <name>`。命令的执行异常走 REPL 错误路径。命令插件只有执行编辑用例时才调用 `CommandExecutor.execute`。
- 验证。[`StatsCommand.test.ts`](../tests/plugins/StatsCommand.test.ts)验证 DFS 及顺序。[`DirCommand.test.ts`](../tests/plugins/DirCommand.test.ts)验证适配器与历史。[`Phase2.test.ts`](../tests/integration/Phase2.test.ts)分别启用、禁用两个命令。

### TreeDecorator

- 职责与位置。[`TreeDecorator.ts`](../src/application/extensions/TreeDecorator.ts)的 `prepare` 接收用于展示的当前和已保存文档，返回每一行的标签函数。[`TreeCommand.ts`](../src/presentation/commands/TreeCommand.ts)的 `execute` 准备这些函数，[`DocumentFormatter.ts`](../src/presentation/formatters/DocumentFormatter.ts)的 `suffix` 只负责按顺序组合，根行传入 `undefined`。
- 实现与缺省。[`BoxTypeLabel`](../src/plugins/shape-box/BoxTypeLabel.ts)追加 `(box)`，[`ModifiedStar`](../src/plugins/tree-star/ModifiedStar.ts)追加 `*`。无标签时回到 Phase 1 的字节输出。
- 违约。返回 `undefined` 表示不显示。空白、非字符串或带换行的返回值触发 `error: invalid tree decorator label`。渲染使用会话快照的副本，失败不会改动文档或历史。
- 验证。[`ModifiedStar.test.ts`](../tests/plugins/ModifiedStar.test.ts)覆盖初始状态、保存、再编辑、undo、redo、删除、画布改尺寸和读入。`Box.test.ts` 单测类型标签，`Phase2.test.ts` 验证 `(box) *` 并存。

### AttributeHandler

- 职责与位置。[`AttributeHandler.ts`](../src/application/extensions/AttributeHandler.ts)声明只读匹配和同步修改契约。[`SetCommand.ts`](../src/application/commands/SetCommand.ts)的 `apply` 定位形状、筛选处理器、执行转发或调用图形原有 `set`。
- 实现与缺省。[`BoxAttributeHandler`](../src/plugins/shape-box/BoxAttributeHandler.ts)用 `Box` 的公开方法分别变更内部矩形的填充和文字内容。无匹配时按 Phase 1 白名单处理，普通矩形的 `fill` 可用，未定义的 `label` 报 `error: unknown attribute: label`。
- 违约。多命中报 `error: attribute handler conflict: <kind>/<attr>`；修改途中抛错由 REPL 报出原错误，候选文档丢弃，既有 undo 和 redo 均保留。
- 验证。`Box.test.ts` 覆盖两次独立属性编辑、一次修改多个部件、逐步撤销重做、多命中及部分修改后抛错。

## `dir` 的 Adapter

[`DirectoryAccess`](../src/plugins/dir/DirectoryAccess.ts)是 Target，为命令提供 `currentPath` 和非递归的 `list`。[`NodeDirectoryAccess`](../src/plugins/dir/NodeDirectoryAccess.ts)是 Adapter，将 Node 的 `process.cwd()` 和 `fs.readdirSync({ withFileTypes: true })` 映射成统一的目录项。Node 的进程接口与文件系统是 Adaptee，`DirCommand` 是 Client。测试替身实现同一接口。代码和配置装配都通过插件的 `activate` 组合相同的命令和 Adapter。

分组用目录在前，两个组分别按名称 UTF-16 码元升序。点开头的名称保留，`.` 与 `..` 过滤，符号链接和其他特殊项按 `[FILE]` 展示，直接子项的目标不会被遍历。读写 SVG 保持进程工作目录。目录读取失败报 `error: cannot read directory: <path>`，REPL 继续运行。

## 两种装配方式

Node.js 24、npm 11。在仓库根执行 `npm ci`，然后用任一种方式启动。

```sh
npm run cli
npm run cli -- --config plugins.config.json
npm run cli -- --no-plugins
```

- 代码方式由 [`Main.loadCodePlugins`](../src/bootstrap/Main.ts)显式导入实例与清单，调用 `host.load(plugin, manifest, options)`。配置方式由 [`ConfigLoader.load`](../src/bootstrap/ConfigLoader.ts)按配置数组顺序定位插件并执行相同的 `host.load`。默认内置项在前，随后加载 `stats`、`dir`、`shape-box`、`tree-star`。
- [配置文件](../plugins.config.json)顶层是 `plugins` 数组，每项包含非空 `module`，可选布尔值 `enabled` 与任意 JSON `options`。`enabled: false` 跳过解析和执行。`options` 原样交给 `activate`，由插件解释。样例中的 box 使用 `{ "fill": "#4a90d9" }`。
- 相对模块路径以配置文件所在目录为基准。编译结果的插件入口与各自的 `package.json` 位于 `dist/plugins`。安装到 `node_modules` 的包可用包名，解析使用该配置位置的 Node `createRequire().resolve`，入口按其文件 URL 动态导入，插件包应提供可解析的主入口。查找的最近 `package.json` 给出 `name` 与 `contributes`。后者的 `shapes`、`commands`、`decorators`、`attributes` 缺省为空。
- 配置不可读、语法或结构不合法时，报告 `error: invalid plugin config` 并保留内置项。缺模块、缺默认导出、清单不一致、模块求值或激活失败分别报告相应错误。[`PluginLoading.test.ts`](../tests/bootstrap/PluginLoading.test.ts)覆盖这些路径、依赖缺失、跨类别注册、重复和回滚。

## ADR

### 01 属性扩展点与事务

用 `Shape` 代替单独的 id 入参。框架定位一次，处理器通过领域对象的公开只读信息匹配，具体行为通过 `Box.setFrameFill` 和 `Box.setLabel` 操作子部件。禁止处理器在 `handles` 中修改状态，`apply` 只同步改动传入的候选子树。允许一次 apply 修改多个部件。多处理器同时匹配时一律拒绝，规则与激活顺序无关。任一支持者抛错均结束该命令，不再进入 Phase 1 回退。

`CommandExecutor.execute` 从历史前快照恢复出候选文档，执行成功后生成整份 after 快照，恢复会话并记录一个历史项。中途失败不发布候选文档，也不会清空 redo。测试先建立非空 undo/redo，再模拟同时修改文字和填充后抛错，并核对历史可继续使用。

### 02 Box 读回、id 与结构边界

`Box` 是带 kind 的 `Group`。SVG 形态始终为 `g`，序列化加上 `data-kind="box"`，标准 SVG 渲染器可读取其内部图形。没有专用提供器时，普通分组提供器允许忽略未知 kind，保留所有子节点和样式。已安装 provider 时，缺失或错误类型的必要部件拒绝整次读取，尤其不会合成临时部件。重复 id 在 SVG 预扫描阶段即拒绝，两种装配都适用。

创建时派生 `<id>-rect` 和 `<id>-label`，文本起点 `(x+20, y+h/2+5)` 沿用课例坐标。文档验证整个新子树的全局 id；有冲突时不插入任何节点。允许嵌套、整体移动缩放、收编和删除。重建容器时由 `Box.withChildren` 重新验证必需部件，因此删除、移走或单独收编它们会失败。可对其修改几何和内容；复合对象禁止 `ungroup`。

### 03 `modified-star` 的保存点

选用内容比较。会话用成功读取或保存时的快照作为基准。新建画布尚无保存点，画布和新节点立即标星。每行比较自身类型、显式属性、文本、父 id 和直属子节点顺序，画布比较尺寸及根级节点顺序。叶子属性变化不会让祖先逐层标星；增删、移入移出或排序可令直属父节点因结构变化标星。成功保存后清空可见星号，再编辑后 undo 回到保存点即消失。祖先及同级顺序的变化由当前与保存快照重算。

排序遵循注册顺序。当前组合先 `(box)` 后 `*`，以空格分隔。标签插件无需识别其他标签。星号插件无跨执行的缓存，每次 `prepare` 构造局部行索引。Phase 1 的文件操作历史屏障仍适用。

### 04 清单比对与发布

配置格式先一次性校验。每个启用的插件单独解析和求值。同步 `activate` 只收到暂存注册能力。装配比较每一类别和名字的集合，全部符合后才把暂存贡献按注册顺序刊入活动表，重复或错项即放弃该插件。内置项和之前已通过的插件仍在，后续项继续加载。固定排序只用于比较清单，保留运行时注册顺序。

首次端到端运行发现，多类别清单的声明端全局排序、实际端按类别分段排序，会拒绝有效的 box。`PluginHost.load` 改为对双方的完整集合用同一顺序比较，并加跨类别成功注册测试。加载器先解析入口，再进行动态 import，从而区分顶层模块找不到和模块内部依赖失败。

## 过程与可复验结果

- `f1ed085` 完成 VSCode 实践，`0f9541c` 提取框架接口并首次生成指标，`683280c` 接入 stats 和 dir，`a1f816d` 通过代码装配接入 box，`6ef7106` 在 `p2-config-demo` 证明只改配置也能接入同一个 box 包，`826a2d6` 完成星号标签，`p2` 指向收尾提交。
- 人工检查了两种 box 接入方式的改动边界。代码提交新增 box 运行源码，只修改 `Main.ts`；配置提交新增同一包，只修改 `plugins.config.json`。两者都新增单测与插件清单，未改依赖或锁文件。星号标签提交沿用同样的内核差异检查。
- VSCode 第一轮试跑纠正了大纲点击转入图片预览的问题。原生 Outline 使用文本编辑器关联、元素完整区间及标签名选择区间。实测点击定位、实时改名、未闭合 XML 时清空、撤销后恢复。
- Node.js 24 上 `npm run check` 通过 319 项 CLI 测试，含 Phase 1 的 304 项回归。扩展目录的 `npm test` 通过 2 项解析、偏移和编辑恢复测试。
- [典型基础会话](transcript/cli-1.txt)、[两节点 box 会话](transcript/cli-2-box.txt)和 [stats/dir 会话](transcript/cli-2-commands.txt)分别保存命令和注释，对应目录含各自预期输出 JSON（保留 stdout/stderr 和生成 SVG 的 SHA-256）及外部 SVG。回放时对象顺序、选项和初始文件均相同。`dir` 的三个输出来自同一个固定临时目录，回放输出保留在父进程中。
- [Git 指标](../docs/metrics/report.md)由 [生成脚本](../scripts/metrics.mjs)读取 Git 对象。用 `node scripts/metrics.mjs final p2` 重新计算，VSCode 单列。

### 差异验证

在仓库根执行。先确认这些目录存在，再运行差异命令。

```sh
git ls-tree -d p2 src/application src/domain src/infrastructure src/presentation src/bootstrap src/plugins
git diff --name-status a1f816d^ a1f816d
git diff --name-status 6ef7106^ 6ef7106
git diff a1f816d^ a1f816d -- src/application src/domain src/infrastructure src/presentation src/plugins ':(exclude)src/plugins/shape-box/**'
git diff 6ef7106^ 6ef7106 -- src/application src/domain src/infrastructure src/presentation src/bootstrap src/plugins ':(exclude)src/plugins/shape-box/**'
git diff 826a2d6^ 826a2d6 -- src/application src/domain src/infrastructure src/presentation src/plugins ':(exclude)src/plugins/tree-star/**'
rg -n "import|require|switch" src/bootstrap/ConfigLoader.ts
```

三个受限差异均为空。配置加载器的 import 仅指向标准库、扩展契约和装配宿主，只有一个以解析后的文件 URL 为参数的动态 import。

### 字节回放

在仓库根编译 p2，并在单独工作树中编译 `final`。Windows、Linux 和 macOS 均可在路径有空格时用引号括住参数。

```sh
npm ci
npm run check
git worktree add --detach ../pj1-baseline-final final
npm --prefix ../pj1-baseline-final ci
npm --prefix ../pj1-baseline-final run build
node scripts/verify-transcripts.mjs ../pj1-baseline-final/dist/bootstrap/Main.js
```

验证程序比较两种装配的 stdout、stderr 和 SVG 字节。基础会话额外用 `--no-plugins` 与空配置逐字节对照 `final`。
