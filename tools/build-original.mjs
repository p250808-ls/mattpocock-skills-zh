// 從 mattpocock/skills 的 SKILL.md 產生「技能原文」資料，並合併中文翻譯。
// 用法：node tools/build-original.mjs <skills 倉庫的 skills 資料夾> [--dump <資料夾>]
//   產生 data/original-en.js（英文原文，分段）與 data/original-zh.js（中文翻譯，同樣分段）。
//   中文翻譯的來源是 translations/<技能>.json：{ "description": "...", "blocks": ["...", ...] }
//   --dump 會把每個技能的英文分段寫成 JSON，給翻譯用。
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_COMMIT = "6634aff";
const BUCKETS = ["engineering", "productivity", "misc", "in-progress"];
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skillsDir = process.argv[2];
const dumpAt = process.argv.indexOf("--dump");
const dumpDir = dumpAt > 0 ? process.argv[dumpAt + 1] : null;
if (!skillsDir) { console.error("請給 skills 資料夾路徑"); process.exit(1); }

function parse(md) {
  const m = md.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { description: "", body: md.trim() };
  const d = m[1].match(/^description:\s*(.*)$/m);
  let description = d ? d[1].trim() : "";
  if (/^".*"$/.test(description)) description = JSON.parse(description);
  else if (/^'.*'$/.test(description)) description = description.slice(1, -1);
  return { description, body: m[2].trim() };
}

// 用空行切段；程式碼區塊（```）不管裡面有沒有空行，都算同一段。
function splitBlocks(body) {
  const blocks = [];
  let cur = [], fence = false;
  for (const line of body.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (!fence && line.trim() === "") {
      if (cur.length) { blocks.push(cur.join("\n")); cur = []; }
    } else cur.push(line);
  }
  if (cur.length) blocks.push(cur.join("\n"));
  return blocks;
}

const en = {}, zh = {}, problems = [];
for (const bucket of BUCKETS) {
  for (const id of readdirSync(join(skillsDir, bucket)).sort()) {
    const file = join(skillsDir, bucket, id, "SKILL.md");
    if (!existsSync(file)) continue;
    const { description, body } = parse(readFileSync(file, "utf8"));
    const blocks = splitBlocks(body);
    en[id] = { bucket, description, blocks };
    if (dumpDir) {
      mkdirSync(dumpDir, { recursive: true });
      writeFileSync(join(dumpDir, id + ".json"), JSON.stringify({ id, description, blocks }, null, 1));
    }
    const tfile = join(root, "translations", id + ".json");
    if (!existsSync(tfile)) { problems.push(`${id}：還沒有中文翻譯`); continue; }
    const t = JSON.parse(readFileSync(tfile, "utf8"));
    if (!t.description || !Array.isArray(t.blocks)) { problems.push(`${id}：翻譯格式不對`); continue; }
    if (t.blocks.length !== blocks.length) { problems.push(`${id}：中文 ${t.blocks.length} 段，英文 ${blocks.length} 段，對不起來`); continue; }
    zh[id] = { description: t.description, blocks: t.blocks };
  }
}

const head = (what) => `// 自動產生，請勿手改。${what}來源：mattpocock/skills @ ${SOURCE_COMMIT}。產生方式：node tools/build-original.mjs <skills 資料夾>\n`;
writeFileSync(join(root, "data", "original-en.js"),
  head("英文原文。") + `window.ORIGINAL_SOURCE = ${JSON.stringify(SOURCE_COMMIT)};\nwindow.ORIGINAL_EN = ${JSON.stringify(en, null, 1)};\n`);
writeFileSync(join(root, "data", "original-zh.js"),
  head("中文翻譯，翻譯檔在 translations/。") + `window.ORIGINAL_ZH = ${JSON.stringify(zh, null, 1)};\n`);

console.log(`英文原文 ${Object.keys(en).length} 個，中文翻譯 ${Object.keys(zh).length} 個`);
if (problems.length) { console.log("問題：\n- " + problems.join("\n- ")); process.exitCode = 1; }
