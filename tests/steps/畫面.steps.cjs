// 畫面規格（specs/畫面.feature）的步驟：用真的瀏覽器打開網站、照規格點按鈕，再比對畫面。
// 規格是照設計檔（ux/設計.json）寫的，有些字是設計上的說法，下面的「對照表」把它們對到網站上真正的東西。
// 比對一律用 assert：畫面不對時是「比對沒過」，不是報錯。
// 瀏覽器：用電腦上已經裝好的 Edge（Windows）或 Chrome（其他），也可以用 E2E_BROWSER 指定。
const assert = require("node:assert/strict");
const http = require("http");
const fs = require("fs");
const path = require("path");
const { When, Then, Given, After, AfterAll, setDefaultTimeout } = require("@cucumber/cucumber");
const { chromium } = require("playwright-core");

setDefaultTimeout(30000);
const root = path.join(__dirname, "..", "..");

// ---- 假資料：只在測試的瀏覽器裡改，網站檔案不動 ----
// 「新技能」＝把 handoff 的中文翻譯拿掉（假裝原作者剛加、還沒翻譯）。
// 「某個技能」＝把 retro 的英文原文拿掉（假裝找不到原文）。兩個都是第 3 章裡真的有連結的技能。
const NORMAL_ID = "grill-me";
const NEW_ID = "handoff";
const MISSING_ID = "retro";
const CHAPTER = "main-flow";
const FAKE = {
  "/data/original-zh.js": `\ndelete window.ORIGINAL_ZH[${JSON.stringify(NEW_ID)}];`,
  "/data/original-en.js": `\ndelete window.ORIGINAL_EN[${JSON.stringify(MISSING_ID)}];`,
};

// ---- 本機網站伺服器（只聽 127.0.0.1）與瀏覽器：第一次用到才開，全部跑完再關 ----
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
let server, baseUrl, browser;

async function startServer() {
  server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    const file = path.join(root, url === "/" ? "index.html" : url);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    let body = fs.readFileSync(file);
    if (FAKE[url]) body = Buffer.concat([body, Buffer.from(FAKE[url])]);
    res.writeHead(200, { "Content-Type": (TYPES[path.extname(file)] || "application/octet-stream") + "; charset=utf-8" });
    res.end(body);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  baseUrl = `http://127.0.0.1:${server.address().port}/`;
}

async function page(world) {
  if (!server) await startServer();
  if (!browser) {
    const channel = process.env.E2E_BROWSER || (process.platform === "win32" ? "msedge" : "chrome");
    browser = await chromium.launch({ channel });
  }
  if (!world.page) {
    world.context = await browser.newContext({ viewport: { width: 1200, height: 900 } });
    world.page = await world.context.newPage();
  }
  return world.page;
}

// 每個畫面場景跑完，用 axe 檢查當下的畫面（含開著的視窗）：有「嚴重」或「重大」的無障礙問題就不通過。
After(async function () {
  if (!this.context) return;
  try {
    await this.page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const bad = await this.page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.impact === "critical" ? "嚴重" : "重大"}｜${v.id}：${v.help}（${v.nodes.length} 處，例如 ${v.nodes[0].target.join(" ")}）`));
    assert.deepEqual(bad, [], "無障礙檢查有問題：\n" + bad.join("\n"));
  } finally {
    await this.context.close();
  }
});
AfterAll(async function () {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
});

// ---- 讀畫面：一次把需要的狀態抓回來，再用 assert 比對 ----
function snapshot(p) {
  return p.evaluate(() => {
    const d = document.querySelector("#skillDialog");
    const txt = (s) => { const e = document.querySelector(s); return e ? e.textContent.trim() : null; };
    return {
      hash: decodeURIComponent(location.hash),
      dialogOpen: d.open,
      eyebrow: txt("#main .eyebrow"),
      h1: txt("#main h1"),
      h1Code: txt("#main h1 code"),
      h2s: [...document.querySelectorAll("#main h2")].map((e) => e.textContent.trim()),
      chapterSkillLinks: document.querySelectorAll("#main a[href^='#skill/']").length,
      titleCode: txt("#sdTitle code"),
      titleName: txt("#sdTitle span"),
      note: txt("#sdBody .sd-note"),
      error: txt("#sdBody .sd-error"),
      desc: txt("#sdBody .sd-desc"),
      bodyLang: document.querySelector("#sdBody").className,
      langs: document.querySelector(".sd-langs").hidden ? null : {
        label: document.querySelector(".sd-langs").getAttribute("aria-label"),
        buttons: [...document.querySelectorAll(".sd-langs button")].map((b) => b.textContent.trim()),
      },
      github: (() => { const a = [...document.querySelectorAll("#sdFoot a")].find((x) => x.textContent.includes("GitHub")); return a ? { text: a.textContent.trim(), href: a.href, target: a.target } : null; })(),
      version: txt("#sdFoot .sd-ver"),
      detailLink: txt("#sdFoot .sd-detail"),
      closeBtn: txt("#sdClose"),
      openOriginal: txt("#openOriginal"),
      visibleText: (d.open ? d : document.querySelector("#main")).innerText,
    };
  });
}
const data = (p) => p.evaluate(() => ({ en: window.ORIGINAL_EN, zh: window.ORIGINAL_ZH }));

// ---- 對照表：設計上的名稱 → 網站上的實際位置 ----
const SCREENS = {
  // 先離開再重新打開，確保是剛打開的章節頁（不會留著上一個視窗）。
  章節頁: async (p) => { await p.goto("about:blank"); await p.goto(baseUrl + "#" + CHAPTER); await p.waitForSelector("#main h1"); },
  技能原文視窗: async (p) => { await SCREENS.章節頁(p); await clickLink(p, NORMAL_ID); },
  白話解說頁: async (p) => { await p.goto(baseUrl + "#skill/" + NORMAL_ID); await p.waitForSelector("#openOriginal"); },
};

const IS_SCREEN = {
  章節頁: (s) => { assert.equal(s.dialogOpen, false, "技能原文視窗還開著"); assert.equal(s.hash, "#" + CHAPTER); },
  技能原文視窗: (s) => assert.equal(s.dialogOpen, true, "技能原文視窗沒有打開"),
  白話解說頁: (s) => { assert.equal(s.dialogOpen, false, "技能原文視窗還開著"); assert.equal(s.hash, "#skill/" + NORMAL_ID); },
};

const IS_STATE = {
  正常: (s) => { assert.equal(s.note, null); assert.equal(s.error, null); },
  空的: (s) => assert.ok(s.note, "沒有「還沒有中文翻譯」的提示"),
  錯誤: (s) => assert.ok(s.error, "沒有錯誤提示"),
};

async function clickLink(p, id) {
  const sel = `#main a[href="#skill/${id}"]`;
  assert.ok(await p.$(sel), `章節裡沒有 /${id} 的連結`);
  await p.click(sel);
}

const BUTTONS = {
  "/grill-me（技能連結）": { see: (s) => assert.ok(s.chapterSkillLinks > 0), press: (p) => clickLink(p, NORMAL_ID), sel: `#main a[href="#skill/${NORMAL_ID}"]` },
  "/新技能（原作者剛加、還沒翻譯）": { press: (p) => clickLink(p, NEW_ID), sel: `#main a[href="#skill/${NEW_ID}"]` },
  "看白話解說頁 →": { see: (s) => assert.equal(s.detailLink, "看白話解說頁 →"), press: (p) => p.click("#sdFoot .sd-detail") },
  "✕ 關閉（也可按 Esc 或點視窗外面）": { see: (s) => assert.equal(s.closeBtn, "✕"), press: (p) => p.click("#sdClose") },
  看技能原文: { see: (s) => assert.ok((s.openOriginal || "").startsWith("看技能原文"), "沒有「看技能原文」按鈕"), press: (p) => p.click("#openOriginal") },
};

// 「看到「…」」：設計上的說法對到實際內容；對照表沒有的，就要在畫面上看得到這段字。
const SEE = [
  [/^第 (\d+) 章　(.+)$/, (s, [, n, title]) => { assert.equal(s.eyebrow, `第 ${n} 章`); assert.ok((s.h1 || "").startsWith(title), `章節標題是「${s.h1}」`); }],
  [/^內文講到技能時，技能名稱是可以點的連結$/, (s) => assert.ok(s.chapterSkillLinks > 0, "章節裡沒有技能連結")],
  [/^\/([\w-]+)　(.+)$/, (s, [, id, name]) => { assert.equal(s.titleCode, "/" + id); assert.equal(s.titleName, name); }],
  [/^\/新技能$/, (s) => assert.equal(s.titleCode, "/" + NEW_ID)],
  [/^\/某個技能$/, (s) => assert.equal(s.titleCode, "/" + MISSING_ID)],
  [/^\/([\w-]+) 白話解說$/, (s, [, id]) => { assert.equal(s.dialogOpen, false); assert.equal(s.h1Code, "/" + id); }],
  [/^這個技能在做什麼、什麼時候用$/, (s) => { assert.ok(s.h2s.includes("它做什麼"), "沒有「它做什麼」"); assert.ok(s.h2s.includes("什麼時候用"), "沒有「什麼時候用」"); }],
  [/^技能說明（一句話）$/, async (s, m, p) => { const d = await data(p); assert.equal(s.desc, d.zh[NORMAL_ID].description); }],
  [/^GitHub 原始檔 ↗（另開分頁，看原作者 GitHub 上的檔案）$/, async (s, m, p) => {
    const d = await data(p);
    assert.ok(s.github, "沒有 GitHub 原始檔連結");
    assert.equal(s.github.text, "GitHub 原始檔 ↗");
    assert.equal(s.github.target, "_blank");
    assert.equal(s.github.href, `https://github.com/mattpocock/skills/blob/main/skills/${d.en[NORMAL_ID].bucket}/${NORMAL_ID}/SKILL.md`);
  }],
];

const LISTS = {
  // 中英對照時，每一段一列，左中文、右英文；看完切回中文。
  "技能原文，一段一段（中英對照時左中文、右英文）": async (p) => {
    const d = await data(p);
    await p.click(".sd-langs button[data-lang='both']");
    const rows = await p.$$eval("#sdBody .sd-row:not(.sd-heads)", (rs) => rs.map((r) => [...r.children].map((c) => c.getAttribute("lang"))));
    await p.click(".sd-langs button[data-lang='zh']");
    assert.equal(rows.length, d.en[NORMAL_ID].blocks.length + 1, "列數和原文段數（加上說明）不一樣");
    for (const r of rows) assert.deepEqual(r, [null, "en"]);
  },
  "英文原文，一段一段": async (p) => {
    const d = await data(p);
    const s = await snapshot(p);
    assert.match(s.bodyLang, /\ben\b/, "沒有改用英文顯示");
    assert.equal(s.desc, d.en[NEW_ID].description);
  },
};

// ---- 步驟 ----
When(/^打開「(.*)」畫面$/, async function (name) {
  assert.ok(SCREENS[name], `不認得畫面「${name}」`);
  await SCREENS[name](await page(this));
});
Given(/^在「(.*)」畫面$/, async function (name) {
  assert.ok(SCREENS[name], `不認得畫面「${name}」`);
  await SCREENS[name](await page(this));
});
Given(/^還沒有任何資料$/, async function () {
  const p = await page(this);
  await SCREENS.章節頁(p);
  await clickLink(p, NEW_ID);
});
Given(/^發生錯誤$/, async function () {
  const p = await page(this);
  await SCREENS.章節頁(p);
  await clickLink(p, MISSING_ID);
});
When(/^按「(.*)」$/, async function (label) {
  assert.ok(BUTTONS[label], `不認得按鈕「${label}」`);
  await BUTTONS[label].press(await page(this));
});

Then(/^進到「(.*)」畫面$/, async function (name) {
  assert.ok(IS_SCREEN[name], `不認得畫面「${name}」`);
  IS_SCREEN[name](await snapshot(await page(this)));
});
Then(/^畫面是「(.*)」狀態$/, async function (state) {
  assert.ok(IS_STATE[state], `不認得狀態「${state}」`);
  IS_STATE[state](await snapshot(await page(this)));
});
Then(/^看到「(.*)」$/, async function (text) {
  const p = await page(this);
  const s = await snapshot(p);
  for (const [re, check] of SEE) {
    const m = text.match(re);
    if (m) return check(s, m, p);
  }
  assert.ok(s.visibleText.includes(text), `畫面上看不到「${text}」`);
});
Then(/^看到按鈕「(.*)」$/, async function (label) {
  const p = await page(this);
  const b = BUTTONS[label];
  assert.ok(b, `不認得按鈕「${label}」`);
  if (b.sel) assert.ok(await p.$(b.sel), `看不到按鈕「${label}」`);
  if (b.see) b.see(await snapshot(p));
});
Then(/^看到選單「(.*)」$/, async function (label) {
  const s = await snapshot(await page(this));
  assert.ok(s.langs, "看不到語言選單");
  assert.equal(s.langs.label, label);
  assert.deepEqual(s.langs.buttons, ["中文", "English", "中英對照"]);
});
Then(/^看到清單「(.*)」$/, async function (label) {
  assert.ok(LISTS[label], `不認得清單「${label}」`);
  await LISTS[label](await page(this));
});
Then(/^看到提示「(.*)」$/, async function (text) {
  assert.equal((await snapshot(await page(this))).note, text);
});
Then(/^看到錯誤提示「(.*)」$/, async function (text) {
  assert.equal((await snapshot(await page(this))).error, text);
});
