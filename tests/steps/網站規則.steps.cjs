// 規格的步驟：只負責把「」裡的字拿去和 rules.js 的結果比對；預期值一律從規格傳進來。
// 比對一律用 assert：值不對時是「比對沒過」，不是報錯。
const assert = require("node:assert/strict");
const { Given, When, Then } = require("@cucumber/cucumber");
const { Rules, SKILLS, CHAPTERS } = require("./site.cjs");

// ---- 技能圖鑑篩選 ----
const BUCKET_BY_NAME = { 全部: "all", 工程開發: "engineering", 工作效率: "productivity", 雜項: "misc", 測試版: "in-progress" };

When(/^在技能圖鑑選分類「(.*)」$/, function (name) {
  this.result = Rules.filterSkills(SKILLS, { bucket: BUCKET_BY_NAME[name] ?? name });
});

When(/^在技能圖鑑搜尋「(.*)」$/, function (query) {
  this.result = Rules.filterSkills(SKILLS, { query });
});

Then(/^看到「(.*)」個技能$/, function (count) {
  assert.equal(String(this.result.length), count);
});

Then(/^結果裡有技能「(.*)」$/, function (id) {
  assert.ok(this.result.some((s) => s.id === id), `結果裡沒有 ${id}`);
});

// ---- 章節測驗與進度 ----
When(/^選了第 (\d+) 章小測驗的(正確|錯誤)答案$/, function (num, kind) {
  const chapter = CHAPTERS[Number(num) - 1];
  const q = chapter.quiz;
  const choice = kind === "正確" ? q.answer : (q.answer + 1) % q.options.length;
  this.chapter = chapter;
  this.graded = Rules.gradeQuiz(chapter, choice);
});

Then(/^顯示「(.*)」，第 (\d+) 章(算完成|不算完成)$/, function (title, num, done) {
  assert.equal(Rules.quizFeedback(this.graded.correct).title, title);
  const id = CHAPTERS[Number(num) - 1].id;
  assert.equal(Rules.markDone([], id, this.graded.correct).includes(id), done === "算完成");
});

Given(/^全部有「(.*)」章$/, function (total) {
  this.chapters = Array.from({ length: Number(total) }, (_, i) => ({ id: "c" + i }));
});

When(/^完成了「(.*)」章$/, function (n) {
  this.progress = Rules.progress(this.chapters, this.chapters.slice(0, Number(n)).map((c) => c.id));
});

Then(/^進度是「(.*)」%$/, function (pct) {
  assert.equal(String(this.progress.pct), pct);
});

// ---- 技能原文視窗 ----
When(/^點了連結「(.*)」$/, function (href) {
  this.popupFor = Rules.skillIdFromHref(href);
});

Then(/^跳出 (\S+) 的原文視窗$/, function (id) {
  assert.equal(this.popupFor, id);
});

Then(/^換到.+，不跳視窗$/, function () {
  assert.equal(this.popupFor, null);
});

const LANG_BY_LABEL = { 中文: "zh", English: "en", 中英對照: "both" };

Given(/^上次選的語言記錄是「(.*)」$/, function (saved) {
  this.saved = saved === "" ? null : saved;     // 沒選過：瀏覽器裡沒有記錄
});

When(/^打開原文視窗$/, function () {
  this.lang = Rules.normalizeLang(this.saved);
});

Then(/^用「(.*)」顯示$/, function (label) {
  assert.equal(this.lang, LANG_BY_LABEL[label]);
});

Given(/^英文原文有「(.*)」段，中文翻譯只有「(.*)」段$/, function (en, zh) {
  this.en = { blocks: Array.from({ length: Number(en) }, (_, i) => "en" + i) };
  this.zh = { blocks: Array.from({ length: Number(zh) }, (_, i) => "中" + i) };
});

When(/^用中英對照顯示$/, function () {
  this.rows = Rules.pairBlocks(this.en, this.zh);
});

Then(/^每一列的中文欄都是空的$/, function () {
  assert.equal(this.rows.length, this.en.blocks.length);
  assert.ok(this.rows.every((r) => r.zh === ""), "有一列的中文欄不是空的");
});

Given(/^正在看分類「(.*)」的技能「(.*)」$/, function (bucket, id) {
  this.where = { bucket, id };
});

When(/^原文連結寫的是「(.*)」$/, function (url) {
  this.opened = Rules.resolveSkillLink(this.where.bucket, this.where.id, url);
});

Then(/^實際打開「(.*)」$/, function (url) {
  assert.equal(this.opened, url);
});
