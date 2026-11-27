# VSCode 扩展实践

启动、构建及复现步骤见 [扩展说明](../../vscode-extension/README.md)。演示工作区用的是 [示例](../../vscode-extension/demo/example.svg) 的临时副本。

![文件标记和源代码定位](badge-and-outline.jpg)

VSCode 1.147.0 Extension Development Host。Explorer 中只有 `example.svg` 带 `[]`，普通文件 `notes.txt` 和后缀同为 `.svg` 的目录 `samples.svg/` 均没有标记。大纲中有嵌套分组和无 id 的 `text`。点击 `rect#start` 后，状态栏显示第 4 行。

![编辑过程中的不完整 XML](incomplete-xml.jpg)

删去根闭合标签的 `>` 后，原生大纲显示无符号。撤销这一步即可恢复大纲。解析测试另外验证了未保存的 id 变更、换行、选择偏移和非法 XML。

![未保存的 id 变更实时反映到大纲](live-edit.jpg)

把示例中的 `start` 改为 `start2` 时，文件标签仍标记为未保存，大纲已显示 `rect#start2`。演示前后磁盘上的示例 SVG 的 SHA-256 一致。

## 注册与控制流

`activate` 创建两个实现并将注册句柄交给 `ExtensionContext.subscriptions`。Explorer 决定何时请求装饰和如何合成徽标，由 `SvgFileDecorationProvider` 根据 URI、文件类型和取消信号返回 `FileDecoration`。编辑器管理文本版本和 Outline 刷新，调用 `SvgSymbolProvider.provideDocumentSymbols` 获取文本快照的符号树，使用 `selectionRange` 导航。扩展负责解析、层级、标签和坐标。

经典 Decorator 通常包装同一 Component 接口，转发核心行为并叠加职责。本例里 VSCode 把原文件项与插件返回的展示元数据组合，只在视图中追加徽标。Provider 无需包装 Explorer 项，也不参与文件读取和重命名。适配器对应关系在符号提供器更直接：VSCode 寻找 `DocumentSymbolProvider`，适配器把 Saxes 的元素事件和 UTF-16 偏移转换成带 `Range` 的 `DocumentSymbol`；文件装饰的提供器也把文件状态映射为 UI 所需的值。

## Phase 1 复用评估与修正

复用 Phase 1 已验证的 Saxes XML 解析器。Phase 1 的 `SvgCodec.decode` 会补 id、检查画布和属性白名单，且领域树 `Shape.walk` 没有源区间。因此扩展保留解析事件提供的真实位置，直接构造符号树，原样展示无 id 标签，也能显示 CLI 白名单之外的 SVG 标签。

最初只注册了符号提供器。实测虽然看到了大纲，点击符号却重新打开了图片预览。扩展补充 SVG 的默认文本编辑器关联后，再次实测定位到第 4 行。用户自行配置的编辑器关联仍可覆盖默认值。
