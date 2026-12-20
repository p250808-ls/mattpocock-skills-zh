// 畫面：依網址的 # 顯示章節、技能圖鑑與查詢工具。判斷規則都在 rules.js。
(function () {
  const STORE = "mps-zh-done";
  const chapters = window.CHAPTERS;
  const skills = window.SKILLS || [];
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const skillLink = (id) => `<a href="#skill/${esc(id)}" title="點一下看技能原文"><code>/${esc(id)}</code></a>`;

  const loadDone = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; } };
  const saveDone = (ids) => localStorage.setItem(STORE, JSON.stringify(ids));

  function badges(s) {
    return `<span class="badges">
      <span class="badge ${s.invoke}">${s.invoke === "user" ? "你叫的" : "AI 自己拿"}</span>
      <span class="badge${s.bucket === "in-progress" ? " beta" : ""}">${esc(Rules.BUCKETS[s.bucket] || s.bucket)}</span>
    </span>`;
  }

  function renderNav() {
    const done = loadDone();
    $("#chapterNav").innerHTML = chapters.map((c) =>
      `<li><a href="#${c.id}" data-id="${c.id}"><span class="num">${c.num}</span>${esc(c.title)}${done.includes(c.id) ? '<span class="tick">✓</span>' : ""}</a></li>`
    ).join("");
    const p = Rules.progress(chapters, done);
    $("#progressFill").style.width = p.pct + "%";
    $("#progressText").textContent = `${p.done} / ${p.total} 章`;
  }

  function markActive(id) {
    document.querySelectorAll(".sidebar a").forEach((a) => a.classList.toggle("active", a.dataset.id === id));
  }

  // ---------- 章節 ----------
  function renderChapter(c) {
    const i = chapters.indexOf(c);
    const prev = chapters[i - 1], next = chapters[i + 1];
    const toc = c.sections.length > 2
      ? `<div class="toc">本章內容：${c.sections.map((s, k) => `<a href="#${c.id}" data-sec="${k}">${esc(s.h)}</a>`).join("")}</div>` : "";
    $("#main").innerHTML = `
<article class="chapter">
  <div class="eyebrow">第 ${c.num} 章</div>
  <h1>${esc(c.title)}</h1>
  <p class="lead">${esc(c.summary)}</p>
  ${toc}
  ${c.sections.map((s, k) => `<section id="sec-${k}"><h2>${esc(s.h)}</h2>${s.html}</section>`).join("")}
  ${renderQuiz(c)}
  <div class="pager">
    ${prev ? `<a href="#${prev.id}">← ${esc(prev.title)}</a>` : "<span></span>"}
    ${next ? `<a href="#${next.id}">${esc(next.title)} →</a>` : `<a href="#tool-path">試試「我現在該走哪條路？」→</a>`}
  </div>
</article>`;
    if ($("#recipes-list")) renderRecipes();
    bindQuiz(c);
    addCopyButtons();
    document.querySelectorAll(".toc a").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      $("#sec-" + a.dataset.sec).scrollIntoView({ behavior: "smooth" });
    }));
  }

  function renderQuiz(c) {
    const done = loadDone().includes(c.id);
    return `
<div class="quiz" id="quiz">
  <div class="quiz-h">小測驗 ${done ? '<span class="tick">✓ 已完成</span>' : ""}</div>
  <p>${esc(c.quiz.q)}</p>
  <div class="opts">${c.quiz.options.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join("")}</div>
  <div class="feedback" id="feedback" aria-live="polite"></div>
</div>`;
  }

  function bindQuiz(c) {
    document.querySelectorAll("#quiz .opts button").forEach((b) => b.addEventListener("click", () => {
      const r = Rules.gradeQuiz(c, Number(b.dataset.k));
      document.querySelectorAll("#quiz .opts button").forEach((x) => x.classList.remove("right", "wrong"));
      b.classList.add(r.correct ? "right" : "wrong");
      const fb = Rules.quizFeedback(r.correct);
      $("#feedback").innerHTML = `<b>${fb.title}</b> ${fb.showWhy ? esc(r.why) : fb.hint}`;
      $("#feedback").className = "feedback " + (r.correct ? "ok" : "no");
      const before = loadDone(), after = Rules.markDone(before, c.id, r.correct);
      if (after !== before) { saveDone(after); renderNav(); markActive(c.id); }
    }));
  }

  function renderRecipes() {
    $("#recipes-list").innerHTML = window.RECIPES.map((r) =>
      `<div class="recipe"><div class="recipe-h">${esc(r.t)}</div><pre><code>${esc(r.p)}</code></pre><p class="note">${esc(r.n)}</p></div>`
    ).join("");
  }

  function addCopyButtons() {
    document.querySelectorAll("#main pre").forEach((pre) => {
      if (pre.querySelector(".copy")) return;
      const btn = document.createElement("button");
      btn.className = "copy";
      btn.textContent = "複製";
      btn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(pre.querySelector("code").innerText); btn.textContent = "已複製"; }
        catch { btn.textContent = "無法複製"; }
        setTimeout(() => (btn.textContent = "複製"), 1500);
      });
      pre.appendChild(btn);
    });
  }

  // ---------- 技能圖鑑 ----------
  const catalogState = { bucket: "all", invoke: "all", query: "" };

  function renderCatalog() {
    const counts = Rules.countBy(skills, "bucket");
    const bucketChips = [["all", `全部 ${skills.length}`], ...Rules.BUCKET_ORDER.map((b) => [b, `${Rules.BUCKETS[b]} ${counts[b] || 0}`])];
    const invokeChips = [["all", "兩種都看"], ["user", "你叫的"], ["model", "AI 自己拿"]];
    $("#main").innerHTML = `
<article class="chapter">
  <div class="eyebrow">查詢工具</div>
  <h1>技能圖鑑</h1>
  <p class="lead">${skills.length} 個技能，點進去看白話說明、步驟、範例和常見問題。解說頁最下面可以看原文。</p>
  <input id="catQuery" type="search" placeholder="搜尋，例如：bug、規格、看不懂、測試" value="${esc(catalogState.query)}">
  <div class="chips" id="catBucket">${bucketChips.map(([k, t]) => `<button class="chip${catalogState.bucket === k ? " on" : ""}" data-k="${k}">${esc(t)}</button>`).join("")}</div>
  <div class="chips" id="catInvoke">${invokeChips.map(([k, t]) => `<button class="chip${catalogState.invoke === k ? " on" : ""}" data-k="${k}">${esc(t)}</button>`).join("")}</div>
  <div id="catList"></div>
</article>`;
    const run = () => {
      const list = Rules.filterSkills(skills, catalogState);
      $("#catList").innerHTML = list.length
        ? `<p class="small">找到 ${list.length} 個</p><div class="sgrid">${list.map((s) =>
            `<a class="scard" href="#skill/${esc(s.id)}"><code>/${esc(s.id)}</code><b>${esc(s.zh)}</b><span class="d">${esc(s.oneLine)}</span>${badges(s)}</a>`).join("")}</div>`
        : `<p class="empty">找不到符合的技能。試試換個說法，或到「<a href="#tool-finder">情境找技能</a>」用情境找。</p>`;
    };
    $("#catQuery").addEventListener("input", (e) => { catalogState.query = e.target.value; run(); });
    [["#catBucket", "bucket"], ["#catInvoke", "invoke"]].forEach(([sel, key]) => {
      document.querySelectorAll(sel + " .chip").forEach((b) => b.addEventListener("click", () => {
        catalogState[key] = b.dataset.k;
        document.querySelectorAll(sel + " .chip").forEach((x) => x.classList.toggle("on", x === b));
        run();
      }));
    });
    run();
  }

  function list(items) {
    return items && items.length ? `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "<p class=\"small\">（無）</p>";
  }

  function renderSkill(id) {
    const s = Rules.findSkill(skills, id);
    if (!s) { $("#main").innerHTML = `<article class="chapter"><h1>找不到這個技能</h1><p><a href="#skills">回到技能圖鑑</a></p></article>`; return; }
    const rel = Rules.relatedSkills(skills, s);
    const src = `https://github.com/mattpocock/skills/blob/main/skills/${encodeURIComponent(s.bucket)}/${encodeURIComponent(s.id)}/SKILL.md`;
    $("#main").innerHTML = `
<article class="chapter">
  <a class="back" href="#skills">← 技能圖鑑</a>
  <div class="eyebrow">${esc(Rules.BUCKETS[s.bucket] || s.bucket)}</div>
  <h1><code>/${esc(s.id)}</code>　${esc(s.zh)}</h1>
  <p class="lead">${esc(s.oneLine)}</p>
  ${badges(s)}
  ${s.analogy ? `<div class="analogy">${esc(s.analogy)}</div>` : ""}
  <h2>它做什麼</h2>
  ${s.what}
  ${s.steps && s.steps.length ? `<h2>它的步驟</h2><ol class="steps">${s.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
  <h2>什麼時候用</h2>
  <div class="two">
    <div><h3>✓ 適合</h3>${list(s.when)}</div>
    <div><h3>✗ 不適合</h3>${list(s.notWhen)}</div>
  </div>
  <h2>範例</h2>
  <pre><code>${esc(s.example)}</code></pre>
  ${s.exampleNote ? `<p>${esc(s.exampleNote)}</p>` : ""}
  ${s.worksIf && s.worksIf.length ? `<h2>怎麼看出它有在正常運作</h2><ul class="checklist">${s.worksIf.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  ${s.faq && s.faq.length ? `<h2>常見問題</h2><div class="faq">${s.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>` : ""}
  ${rel.length ? `<h2>相關技能</h2><p class="related">${rel.map(skillLink).join("")}</p>` : ""}
  <h2>原文</h2>
  <p><button class="btn" id="openOriginal">看技能原文（中文／English／中英對照）</button></p>
  <p class="small">GitHub 原始檔：<a href="${src}" target="_blank" rel="noopener">${esc(s.bucket)}/${esc(s.id)}/SKILL.md</a></p>
</article>`;
    addCopyButtons();
    $("#openOriginal").addEventListener("click", () => window.SkillPopup.open(s.id));
  }

  // ---------- 我現在該走哪條路？ ----------
  function renderPath() {
    const trail = ["start"];
    $("#main").innerHTML = `
<article class="chapter">
  <div class="eyebrow">查詢工具</div>
  <h1>我現在該走哪條路？</h1>
  <p class="lead">回答幾個問題，告訴你該從哪個技能開始。邏輯照作者的導覽技能 <code>/ask-matt</code> 整理。</p>
  <div class="asker" id="asker"></div>
</article>`;
    const draw = () => {
      const cur = trail[trail.length - 1];
      const r = Rules.pathStep(window.PATH_TREE, cur);
      const back = trail.length > 1 ? `<button class="btn ghost" id="pathBack">← 上一題</button> ` : "";
      const again = `<button class="btn ghost" id="pathReset">重新開始</button>`;
      if (r.type === "question") {
        $("#asker").innerHTML = `<b>${esc(r.node.q)}</b><div class="opts">${r.node.options.map((o, k) => `<button data-k="${k}">${esc(o.label)}</button>`).join("")}</div><div class="row">${back}</div>`;
        document.querySelectorAll("#asker .opts button").forEach((b) => b.addEventListener("click", () => {
          trail.push(r.node.options[Number(b.dataset.k)].next); draw();
        }));
      } else if (r.type === "result") {
        const n = r.node;
        $("#asker").innerHTML = `
<div class="answer">
  <b>建議</b>
  <p>${esc(n.result)}</p>
  ${n.path.length ? `<div class="flow">${n.path.map((id) => `<div class="step">${skillLink(id)}</div>`).join("")}</div>` : ""}
  ${n.link ? `<p>詳細說明：<a href="#${esc(n.link)}">第 4 章 管理 AI 的記憶</a></p>` : ""}
  <div class="row">${back}${again}</div>
</div>`;
      }
      const b = $("#pathBack"); if (b) b.addEventListener("click", () => { trail.pop(); draw(); });
      const a = $("#pathReset"); if (a) a.addEventListener("click", () => { trail.length = 1; draw(); });
    };
    draw();
  }

  // ---------- 情境找技能 ----------
  function renderFinder() {
    const tags = ["全部", ...new Set(window.FINDER.map((s) => s.tag))];
    $("#main").innerHTML = `
<article class="chapter">
  <div class="eyebrow">查詢工具</div>
  <h1>情境找技能</h1>
  <p class="lead">用「我想要……」找技能。不確定時，直接問 <code>/ask-matt</code>。</p>
  <input id="finderInput" type="search" placeholder="輸入關鍵字，例如：看不懂、bug、規格、問別人">
  <div class="chips" id="finderTags">${tags.map((t, i) => `<button class="chip${i === 0 ? " on" : ""}" data-t="${t}">${t}</button>`).join("")}</div>
  <div id="finderList"></div>
</article>`;
    let tag = "全部";
    const run = () => {
      const list = Rules.searchFinder(window.FINDER, $("#finderInput").value, tag);
      $("#finderList").innerHTML = list.length
        ? `<table class="tbl finder"><tr><th>我想要…</th><th>用這個</th><th>分類</th></tr>${list.map((s) => `<tr><td>${esc(s.need)}</td><td>${skillLink(s.skill)}</td><td><span class="tag">${esc(s.tag)}</span></td></tr>`).join("")}</table>`
        : `<p class="empty">找不到符合的技能。試試換個說法，或到<a href="#skills">技能圖鑑</a>搜尋。</p>`;
    };
    $("#finderInput").addEventListener("input", run);
    document.querySelectorAll("#finderTags .chip").forEach((b) => b.addEventListener("click", () => {
      tag = b.dataset.t;
      document.querySelectorAll("#finderTags .chip").forEach((x) => x.classList.toggle("on", x === b));
      run();
    }));
    run();
  }

  // ---------- 名詞小辭典 ----------
  function renderGlossary() {
    $("#main").innerHTML = `
<article class="chapter">
  <div class="eyebrow">查詢工具</div>
  <h1>名詞小辭典</h1>
  <p class="lead">看到不懂的詞就來查。</p>
  <input id="glossInput" type="search" placeholder="例如：ADR、token、曳光彈、接縫">
  <dl class="gloss" id="glossList"></dl>
</article>`;
    const run = () => {
      const list = Rules.searchGlossary(window.GLOSSARY, $("#glossInput").value);
      $("#glossList").innerHTML = list.length
        ? list.map((g) => `<dt>${esc(g.t)}</dt><dd>${esc(g.d)}${g.e ? `<br><small>例：${esc(g.e)}</small>` : ""}</dd>`).join("")
        : `<p class="empty">辭典裡沒有這個詞。</p>`;
    };
    $("#glossInput").addEventListener("input", run);
    run();
  }

  const TOOLS = { "tool-path": renderPath, "tool-finder": renderFinder, skills: renderCatalog, glossary: renderGlossary };

  function route() {
    const id = decodeURIComponent(location.hash.slice(1)) || "intro";
    let active = "intro";
    if (id.startsWith("skill/")) { renderSkill(id.slice(6)); active = "skills"; }
    else if (TOOLS[id]) { TOOLS[id](); active = id; }
    else {
      const c = chapters.find((x) => x.id === id) || chapters[0];
      renderChapter(c); active = c.id;
    }
    markActive(active);
    document.body.classList.remove("nav-open");
    window.scrollTo(0, 0);
  }

  $("#menuBtn").addEventListener("click", () => document.body.classList.toggle("nav-open"));
  $("#resetBtn").addEventListener("click", () => {
    if (confirm("確定要清除測驗進度嗎？")) { saveDone([]); renderNav(); route(); }
  });
  window.addEventListener("hashchange", route);
  renderNav();
  route();
})();
