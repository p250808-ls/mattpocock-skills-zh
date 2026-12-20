// 中文報表：把資料檢查、規格、規格變異測試的結果整理成一份白話報表（Markdown）。
// 用法：node tools/report.cjs [--check reports/check.txt] [--spec reports/cucumber.json] [--mutation reports/spec-mutation.json]
// 報表印在畫面上，也存成 reports/報表.md；在 GitHub 上跑時，同時放進檢查結果的摘要頁。
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return path.resolve(root, i > 0 ? process.argv[i + 1] : fallback);
};
const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);

const lines = ["# 中文檢查報表", ""];
const verdicts = [];

// ---- 1. 資料與規則檢查（tools/check.cjs）----
const check = read(arg("--check", "reports/check.txt"));
lines.push("## 1. 資料與規則檢查");
if (check === null) {
  lines.push("", "⚠️ 沒有找到結果：這一項沒有執行。");
  verdicts.push(false);
} else {
  const ok = /全部檢查通過/.test(check);
  verdicts.push(ok);
  const counts = (check.match(/章節.*$/m) || [""])[0];
  lines.push("", ok ? `✅ 全部通過。${counts}` : "❌ 有問題：");
  if (!ok) lines.push("", "```", check.trim(), "```");
}

// ---- 2. 規格（specs/*.feature）----
const specRaw = read(arg("--spec", "reports/cucumber.json"));
lines.push("", "## 2. 規格");
if (specRaw === null) {
  lines.push("", "⚠️ 沒有找到結果：規格沒有執行。");
  verdicts.push(false);
} else {
  const features = JSON.parse(specRaw);
  let pass = 0, total = 0;
  const rows = [];
  for (const f of features) {
    for (const e of f.elements || []) {
      if (e.type === "background") continue;
      total++;
      const bad = (e.steps || []).find((s) => s.result && s.result.status !== "passed");
      if (!bad) pass++;
      const then = (e.steps || []).filter((s) => s.keyword.trim() === "那麼").map((s) => s.name).join("；");
      const why = bad ? (bad.result.status === "failed" ? "比對沒過：" + (bad.result.error_message || "").split("\n")[0]
        : bad.result.status === "undefined" ? "這一句還沒有接上步驟：" + bad.name : "沒有執行：" + bad.name) : "";
      rows.push(`| ${f.name} | ${e.name} | ${then} | ${bad ? "❌ " + why.replace(/\|/g, "／") : "✅"} |`);
    }
  }
  verdicts.push(total > 0 && pass === total);
  lines.push("", `${pass === total && total > 0 ? "✅" : "❌"} ${total} 個例子，通過 ${pass} 個。`, "",
    "| 功能 | 場景 | 預期 | 結果 |", "|---|---|---|---|", ...rows);
}

// ---- 3. 規格變異測試 ----
const mutRaw = read(arg("--mutation", "reports/spec-mutation.json"));
lines.push("", "## 3. 規格變異測試", "", "故意把規格裡的預期值改掉，看檢查抓不抓得到。全部抓到，才代表每一句規格都真的有在檢查。");
if (mutRaw === null) {
  lines.push("", "⚠️ 沒有找到結果：規格變異測試沒有執行。");
  verdicts.push(false);
} else {
  const results = JSON.parse(mutRaw);
  const caught = results.filter((r) => r.result === "抓到").length;
  verdicts.push(results.length > 0 && caught === results.length);
  lines.push("", `${caught === results.length && results.length ? "✅" : "❌"} ${results.length} 個預期值，抓到 ${caught} 個。`);
  const missed = results.filter((r) => r.result !== "抓到");
  if (missed.length) {
    lines.push("", "| 結果 | 位置 | 改成 | 代表什麼 |", "|---|---|---|---|",
      ...missed.map((r) => `| ${r.result} | ${r.file} 第 ${r.line} 行「${r.original}」 | 「${r.mutated}」 | ${r.result === "沒抓到"
        ? "這一句的步驟沒有真的比對這個值，要修步驟" : "改掉後檢查直接出錯，看不出有沒有在比對"} |`));
  }
}

lines.push("", "## 結論", "", verdicts.every(Boolean) ? "✅ 全部檢查都通過。" : "❌ 有檢查沒過，請看上面標 ❌ 的地方。");

const text = lines.join("\n") + "\n";
fs.mkdirSync(path.join(root, "reports"), { recursive: true });
fs.writeFileSync(path.join(root, "reports", "報表.md"), text);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
console.log(text);
process.exitCode = verdicts.every(Boolean) ? 0 : 1;
