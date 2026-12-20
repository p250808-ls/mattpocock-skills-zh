// 規格變異測試：故意把規格「那麼」句子裡「」中的預期值改掉，確認每一個都會讓測試「比對沒過」。
// 改掉了測試還是過 → 那一句的步驟沒有真的在比對這個值（要修步驟，不是改規格）。
// 只在 spec-mutants/ 底下的複本裡改，不會動到 specs/。
// 用法：node tools/spec-mutation.cjs [--out reports/spec-mutation.json]
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const specDir = path.join(root, "specs");
const workDir = path.join(root, "spec-mutants");
const outAt = process.argv.indexOf("--out");
const outFile = path.resolve(root, outAt > 0 ? process.argv[outAt + 1] : "reports/spec-mutation.json");
const cucumber = path.join(root, "node_modules", "@cucumber", "cucumber", "bin", "cucumber.js");

const STEP = /^\s*(假如|假設|假定|當|那麼|而且|並且|同時|但是|\*)\s/;
const THEN = /^\s*那麼\s/;
const AND = /^\s*(而且|並且|同時|但是|\*)\s/;
const QUOTED = /「([^」]*)」/g;

function mutate(value) {
  if (/^-?\d+(\.\d+)?$/.test(value)) return String(Number(value) + 1);
  return value + "變";
}

// 找出一個規格檔裡所有「預期值」的位置：那麼（和後面接的而且）句子裡「」中的字；
// 是「<欄位>」的話，改例子表格裡那一欄的每一格。
function findTargets(lines) {
  const targets = [];
  let inThen = false, thenCols = new Set(), header = null;
  lines.forEach((line, i) => {
    if (/^\s*(場景|劇本|場景大綱|劇本大綱):/.test(line)) { inThen = false; thenCols = new Set(); header = null; return; }
    if (/^\s*例子:/.test(line)) { header = null; inThen = false; return; }
    if (STEP.test(line)) {
      inThen = THEN.test(line) || (inThen && AND.test(line));
      if (!inThen) return;
      for (const m of line.matchAll(QUOTED)) {
        const ph = m[1].match(/^<(.+)>$/);
        if (ph) thenCols.add(ph[1]);
        else targets.push({ line: i, kind: "step", start: m.index + 1, value: m[1] });
      }
      return;
    }
    if (/^\s*\|/.test(line)) {
      const cells = line.trim().replace(/^\||\|$/g, "").split("|");
      if (!header) { header = cells.map((c) => c.trim()); return; }
      header.forEach((col, k) => { if (thenCols.has(col)) targets.push({ line: i, kind: "cell", col: k, value: cells[k].trim() }); });
    }
  });
  return targets;
}

function applyTarget(lines, t, mutated) {
  const copy = lines.slice();
  const line = copy[t.line];
  if (t.kind === "step") {
    copy[t.line] = line.slice(0, t.start) + mutated + line.slice(t.start + t.value.length);
  } else {
    const lead = line.match(/^\s*/)[0];
    const cells = line.trim().replace(/^\||\|$/g, "").split("|");
    cells[t.col] = " " + mutated + " ";
    copy[t.line] = lead + "|" + cells.join("|") + "|";
  }
  return copy;
}

// 每個變異檔用自己的設定，只跑那一個檔案（不連 specs/ 一起跑）。路徑一律用相對、/ 分隔：Windows 的 C: 會讓格式設定看錯。
function run(featureFile, jsonFile) {
  const rel = (p) => path.relative(root, p).split(path.sep).join("/");
  const config = jsonFile.replace(/\.json$/, ".config.json");
  fs.writeFileSync(config, JSON.stringify({ default: {
    paths: [rel(featureFile)], require: ["tests/steps/*.cjs"], format: ["json:" + rel(jsonFile)], strict: true } }));
  spawnSync(process.execPath, [cucumber, "--config", rel(config)], { cwd: root, encoding: "utf8" });
  if (!fs.existsSync(jsonFile)) return "沒辦法檢查";
  const steps = JSON.parse(fs.readFileSync(jsonFile, "utf8"))
    .flatMap((f) => f.elements || []).flatMap((e) => e.steps || []).map((s) => s.result || {});
  const failed = steps.filter((r) => r.status !== "passed" && r.status !== "skipped");
  if (!failed.length) return "沒抓到";
  return failed.every((r) => r.status === "failed" && /AssertionError/.test(r.error_message || "")) ? "抓到" : "沒辦法檢查";
}

fs.rmSync(workDir, { recursive: true, force: true });
fs.mkdirSync(workDir, { recursive: true });
const results = [];
for (const name of fs.readdirSync(specDir).filter((f) => f.endsWith(".feature")).sort()) {
  const lines = fs.readFileSync(path.join(specDir, name), "utf8").replace(/\r\n/g, "\n").split("\n");
  findTargets(lines).forEach((t, k) => {
    const mutated = mutate(t.value);
    const file = path.join(workDir, `${k}-${name}`);
    fs.writeFileSync(file, applyTarget(lines, t, mutated).join("\n"));
    const result = run(file, path.join(workDir, `${k}-${name}.json`));
    results.push({ file: "specs/" + name, line: t.line + 1, text: lines[t.line].trim(), original: t.value, mutated, result });
    process.stdout.write(result === "抓到" ? "." : "!");
  });
}
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(results, null, 1));
const caught = results.filter((r) => r.result === "抓到").length;
console.log(`\n規格變異測試：${results.length} 個預期值，抓到 ${caught} 個`);
for (const r of results.filter((x) => x.result !== "抓到")) console.log(`- ${r.result}：${r.file} 第 ${r.line} 行「${r.original}」→「${r.mutated}」`);
process.exitCode = caught === results.length && results.length > 0 ? 0 : 1;
