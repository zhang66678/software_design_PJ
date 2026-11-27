# PJ1 SVG Tools

在 VSCode 的 Explorer 中标记 SVG 文件，并在原生 Outline 中显示 SVG 元素。

## 本地运行

1. 使用 Node.js 24 和 VSCode 1.85 或更新版本。在本目录运行 `npm ci`、`npm test`。
2. 在本目录运行 `code --extensionDevelopmentPath="<本目录绝对路径>" "<本目录绝对路径>/demo"`。新窗口是 Extension Development Host。
3. 在 Explorer 查看 `example.svg` 的 `[]`。普通文本和 `samples.svg/` 目录没有标记。
4. 打开 `example.svg` 的源码编辑器。插件为 `.svg` 提供文本编辑器的默认关联；如果已有用户设置选择了图像预览，在 **Reopen Editor With…** 中为 SVG 选择 **Text Editor**（用于大纲定位）。展开 Explorer 底部的 **Outline**，点击 `rect#start` 可定位到第 4 行。
5. 将 `id="start"` 改为 `id="start2"`，无需保存即可观察大纲更新。暂时删去闭合标签，待大纲清空后撤销修改，大纲恢复。
