import { execFileSync } from "node:child_process";
import process from "node:process";
import ts from "typescript";

const [before = "final", after = "p2"] = process.argv.slice(2);
const groups = ["内核", "装配处", "插件", "VSCode 扩展（单列）"];
const decisions = new Set([
  ts.SyntaxKind.IfStatement, ts.SyntaxKind.ForStatement, ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.ForOfStatement, ts.SyntaxKind.WhileStatement, ts.SyntaxKind.DoStatement,
  ts.SyntaxKind.CaseClause, ts.SyntaxKind.CatchClause, ts.SyntaxKind.ConditionalExpression,
]);
const shortCircuit = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.AmpersandAmpersandEqualsToken,
  ts.SyntaxKind.BarBarEqualsToken, ts.SyntaxKind.QuestionQuestionEqualsToken,
]);

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" });
}

function group(path) {
  if (path.startsWith("vscode-extension/")) return groups[3];
  if (path.startsWith("src/bootstrap/")) return groups[1];
  if (path.startsWith("src/plugins/")) return groups[2];
  return groups[0];
}

function measure(path, source) {
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  let complexity = 0;
  function visit(node) {
    if ((ts.isFunctionLike(node) && node.body) || decisions.has(node.kind) ||
      (ts.isBinaryExpression(node) && shortCircuit.has(node.operatorToken.kind))) {
      complexity++;
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return { lines: source === "" ? 0 : source.split(/\r?\n/u).length - Number(source.endsWith("\n")), complexity };
}

function collect(ref) {
  return new Map(git("ls-tree", "-rz", "--name-only", ref, "--", "src", "vscode-extension/src")
    .split("\0").filter((path) => path.endsWith(".ts") && !path.endsWith(".test.ts"))
    .map((path) => [path, measure(path, git("show", `${ref}:${path}`))]));
}

function total(files, category) {
  let lines = 0;
  let complexity = 0;
  for (const [path, value] of files) {
    if (group(path) === category) {
      lines += value.lines;
      complexity += value.complexity;
    }
  }
  return { lines, complexity };
}

function duty(path) {
  if (path.startsWith("vscode-extension/")) return "编辑器宿主接入与 SVG 符号解析";
  const [, layer, part] = path.split("/");
  if (layer === "bootstrap") return "启动组合、配置解释、激活与发布";
  if (layer === "plugins") return `提供 ${part} 扩展实现`;
  const duties = {
    domain: "图形与文档规则",
    application: "编辑用例、历史或扩展契约",
    infrastructure: "终端、文件存储或 SVG 编解码",
    presentation: "命令输入、分派或展示",
  };
  return duties[layer];
}

const oldFiles = collect(before);
const newFiles = collect(after);
const paths = [...new Set([...oldFiles.keys(), ...newFiles.keys()])].sort();
const zero = { lines: 0, complexity: 0 };
const output = [
  "# CLI 重构指标",
  "",
  "按 CLI 运行源码统计。VSCode 扩展单列。排除测试、配置、依赖包和构建产物。",
  "",
  "行数按物理行计。圈复杂度按有实现的函数与方法各加 1，再为条件、循环、非默认 case、catch、三元表达式和短路运算各加 1。具体口径见生成脚本。",
  "",
  "## 分类合计",
  "",
];
for (const category of groups) {
  const a = total(oldFiles, category);
  const b = total(newFiles, category);
  output.push(`- ${category}。行数 ${a.lines} → ${b.lines}（增量 ${b.lines - a.lines}），圈复杂度 ${a.complexity} → ${b.complexity}（增量 ${b.complexity - a.complexity}）。`);
}
for (const category of groups) {
  output.push("", `## ${category}文件明细`, "");
  for (const path of paths.filter((path) => group(path) === category)) {
    const a = oldFiles.get(path) ?? zero;
    const b = newFiles.get(path) ?? zero;
    const status = !oldFiles.has(path) ? "，新增" : !newFiles.has(path) ? "，移除" : "";
    output.push(`- \`${path}\`。 ${duty(path)}${status}。行数 ${a.lines} → ${b.lines}，圈复杂度 ${a.complexity} → ${b.complexity}（${b.complexity - a.complexity}）。`);
  }
}
process.stdout.write(`${output.join("\n")}\n`);
