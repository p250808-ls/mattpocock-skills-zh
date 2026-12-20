// 判斷規則（不碰畫面）：測驗計分、技能篩選、情境搜尋、決策導航、進度。
(function () {
  const BUCKETS = {
    engineering: "工程開發",
    productivity: "工作效率",
    misc: "雜項",
    "in-progress": "測試版"
  };
  const BUCKET_ORDER = ["engineering", "productivity", "misc", "in-progress"];

  function gradeQuiz(chapter, choice) {
    const correct = chapter.quiz.answer === choice;
    return { correct, why: chapter.quiz.why, answer: chapter.quiz.answer };
  }

  // 測驗回饋：答對、答錯各顯示什麼。
  function quizFeedback(correct) {
    return correct ? { title: "答對了！", showWhy: true } : { title: "再想想看。", showWhy: false, hint: "提示：回頭看看本章的重點。" };
  }

  // 答對才把這一章記成完成；已經完成的不重複記。
  function markDone(doneIds, chapterId, correct) {
    const ids = doneIds || [];
    return correct && !ids.includes(chapterId) ? ids.concat(chapterId) : ids;
  }

  // 依分類、觸發方式、關鍵字篩選技能，並依分類順序排列。
  function filterSkills(list, opts) {
    const o = opts || {};
    const q = (o.query || "").trim().toLowerCase();
    return list
      .filter((s) => !o.bucket || o.bucket === "all" || s.bucket === o.bucket)
      .filter((s) => !o.invoke || o.invoke === "all" || s.invoke === o.invoke)
      .filter((s) => {
        if (!q) return true;
        return [s.id, s.zh, s.oneLine, (s.when || []).join(" ")].join(" ").toLowerCase().includes(q);
      })
      .sort((a, b) => BUCKET_ORDER.indexOf(a.bucket) - BUCKET_ORDER.indexOf(b.bucket));
  }

  function findSkill(list, id) {
    return list.find((s) => s.id === id) || null;
  }

  // 只留下圖鑑裡真的存在的相關技能，避免出現壞連結。
  function relatedSkills(list, skill) {
    return (skill.related || []).filter((id, i, arr) => id !== skill.id && arr.indexOf(id) === i && findSkill(list, id));
  }

  function searchFinder(list, query, tag) {
    const q = (query || "").trim().toLowerCase();
    return list.filter((s) => {
      if (tag && tag !== "全部" && s.tag !== tag) return false;
      if (!q) return true;
      return s.need.toLowerCase().includes(q) || s.skill.toLowerCase().includes(q);
    });
  }

  function searchGlossary(list, query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return list;
    return list.filter((g) => (g.t + " " + g.d + " " + g.e).toLowerCase().includes(q));
  }

  // 決策導航：給目前節點與已選路徑，回傳下一個節點。
  function pathStep(tree, nodeId) {
    const node = tree[nodeId];
    if (!node) return { type: "missing" };
    if (node.result) return { type: "result", node };
    return { type: "question", node };
  }

  function progress(chapters, doneIds) {
    const done = chapters.filter((c) => doneIds.includes(c.id)).length;
    return { done, total: chapters.length, pct: Math.round((done / chapters.length) * 100) };
  }

  function countBy(list, key) {
    return list.reduce((acc, s) => ((acc[s[key]] = (acc[s[key]] || 0) + 1), acc), {});
  }


  // ---- 技能原文視窗 ----
  const LANGS = ["zh", "en", "both"];
  function normalizeLang(v) {
    return LANGS.includes(v) ? v : "zh";
  }

  // 「#skill/tdd」這種連結回傳 "tdd"；不是技能連結就回傳 null。
  function skillIdFromHref(href) {
    const m = String(href || "").match(/^#skill\/([a-z0-9-]+)$/);
    return m ? m[1] : null;
  }

  // 英文段落和中文段落一對一配成一列；缺翻譯的段落中文欄留空。
  function pairBlocks(en, zh) {
    const e = (en && en.blocks) || [];
    const z = (zh && zh.blocks && zh.blocks.length === e.length) ? zh.blocks : [];
    return e.map((block, i) => ({ en: block, zh: z[i] || "" }));
  }

  // SKILL.md 裡的相對連結（./REFERENCE.md、../tdd/SKILL.md）換成 GitHub 上的完整網址。
  function resolveSkillLink(bucket, id, url) {
    const u = String(url || "");
    if (/^(https?:|mailto:)/.test(u)) return u;
    const base = "https://github.com/mattpocock/skills/blob/main/";
    if (u.startsWith("#")) return base + ["skills", bucket, id, "SKILL.md"].join("/") + u;
    const parts = ["skills", bucket, id];
    for (const seg of u.split("/")) {
      if (seg === "" || seg === ".") continue;
      if (seg === "..") parts.pop(); else parts.push(seg);
    }
    return base + parts.join("/");
  }

  window.Rules = { BUCKETS, BUCKET_ORDER, gradeQuiz, quizFeedback, markDone, filterSkills, findSkill, relatedSkills, searchFinder, searchGlossary, pathStep, progress, countBy, normalizeLang, skillIdFromHref, pairBlocks, resolveSkillLink };
})();
