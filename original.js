// 畫面：技能原文視窗（中文／English／中英對照）。點網頁上任何技能連結都會跳出這個視窗，不用離開目前的章節。
(function () {
  const LANG_STORE = "mps-zh-lang";
  const EN = window.ORIGINAL_EN || {};
  const ZH = window.ORIGINAL_ZH || {};
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let current = null;

  // ---- 簡易 markdown 轉 HTML（只處理 SKILL.md 會用到的寫法）----
  function inline(text, ctx) {
    const codes = [];
    let s = String(text).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    s = esc(s)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) =>
        `<a href="${esc(Rules.resolveSkillLink(ctx.bucket, ctx.id, u.replace(/&amp;/g, "&")))}" target="_blank" rel="noopener">${t}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^\w*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
      .replace(/(^|[^\w])_([^_\s][^_]*)_(?!\w)/g, "$1<em>$2</em>");
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i])}</code>`);
  }

  function renderBlock(block, ctx) {
    const fence = block.match(/^\s*(```|~~~)[^\n]*\n([\s\S]*?)\n?\s*\1\s*$/);
    if (fence) return `<pre><code>${esc(fence[2])}</code></pre>`;
    const lines = block.split("\n");
    let html = "", para = [], list = null, table = [];
    const flushPara = () => { if (para.length) { html += `<p>${inline(para.join(" "), ctx)}</p>`; para = []; } };
    const flushList = () => {
      if (!list) return;
      html += `<${list.tag}>${list.items.map((it) => `<li${it.num ? ` value="${it.num}"` : ""} style="margin-left:${it.depth * 18}px">${inline(it.text, ctx)}</li>`).join("")}</${list.tag}>`;
      list = null;
    };
    const flushTable = () => {
      if (!table.length) return;
      const rows = table.filter((r) => !/^\|?\s*:?-{2,}/.test(r)).map((r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      html += `<table class="tbl">${rows.map((r, i) => `<tr>${r.map((c) => i === 0 ? `<th>${inline(c, ctx)}</th>` : `<td>${inline(c, ctx)}</td>`).join("")}</tr>`).join("")}</table>`;
      table = [];
    };
    for (const line of lines) {
      const h = line.match(/^(#{1,6})\s+(.*)$/);
      const li = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
      if (h) { flushPara(); flushList(); flushTable(); const lv = Math.min(6, h[1].length + 2); html += `<h${lv}>${inline(h[2], ctx)}</h${lv}>`; }
      else if (/^\s*\|/.test(line)) { flushPara(); flushList(); table.push(line.trim()); }
      else if (li) {
        flushPara(); flushTable();
        const tag = /\d/.test(li[2]) ? "ol" : "ul";
        if (!list) list = { tag, items: [] };
        list.items.push({ depth: Math.floor(li[1].length / 2), text: li[3], num: tag === "ol" ? parseInt(li[2], 10) : 0 });
      }
      else if (list && /^\s+\S/.test(line)) list.items[list.items.length - 1].text += " " + line.trim();
      else if (/^>\s?/.test(line)) { flushList(); flushTable(); para.push(line.replace(/^>\s?/, "")); }
      else { flushList(); flushTable(); para.push(line.trim()); }
    }
    flushPara(); flushList(); flushTable();
    return html;
  }

  // ---- 視窗 ----
  function render() {
    const id = current;
    const en = EN[id], zh = ZH[id];
    const lang = Rules.normalizeLang(localStorage.getItem(LANG_STORE));
    document.querySelectorAll(".sd-langs button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
    const ctx = { bucket: en.bucket, id };
    const rows = Rules.pairBlocks(en, zh);
    const noZh = !zh ? `<p class="sd-note">這個技能還沒有中文翻譯，先顯示英文原文。</p>` : "";
    const showLang = !zh && lang === "zh" ? "en" : lang;
    const col = (text, which) => `<div class="sd-cell" ${which === "en" ? 'lang="en"' : ""}>${renderBlock(text, ctx)}</div>`;
    const desc = { en: `<p class="sd-desc">${inline(en.description, ctx)}</p>`, zh: zh ? `<p class="sd-desc">${inline(zh.description, ctx)}</p>` : "" };
    let body;
    if (showLang === "both") {
      body = `<div class="sd-row sd-heads"><div>中文翻譯</div><div>English original</div></div>
        <div class="sd-row"><div class="sd-cell">${desc.zh}</div><div class="sd-cell" lang="en">${desc.en}</div></div>
        ${rows.map((r) => `<div class="sd-row">${col(r.zh, "zh")}${col(r.en, "en")}</div>`).join("")}`;
    } else {
      body = `<div class="sd-single" ${showLang === "en" ? 'lang="en"' : ""}>${desc[showLang]}${rows.map((r) => renderBlock(r[showLang], ctx)).join("")}</div>`;
    }
    $("#sdBody").className = "sd-body " + showLang;
    $("#sdBody").innerHTML = noZh + body;
  }

  function open(id) {
    current = id;
    const card = (window.SKILLS || []).find((s) => s.id === id);
    $("#sdTitle").innerHTML = `<code>/${esc(id)}</code>${card ? `<span>${esc(card.zh)}</span>` : ""}`;
    const onDetail = decodeURIComponent(location.hash) === "#skill/" + id;
    const detail = onDetail ? "" : `<a href="#skill/${esc(id)}" class="sd-detail">看白話解說頁 →</a>`;
    // 錯誤狀態（ux/設計.json）：找不到原文時，不跳走，在視窗裡說明原因。
    $(".sd-langs").hidden = !EN[id];
    if (EN[id]) {
      const src = `https://github.com/mattpocock/skills/blob/main/skills/${encodeURIComponent(EN[id].bucket)}/${encodeURIComponent(id)}/SKILL.md`;
      $("#sdFoot").innerHTML = `${detail}
        <a href="${src}" target="_blank" rel="noopener">GitHub 原始檔 ↗</a>
        <span class="sd-ver">版本 ${esc(window.ORIGINAL_SOURCE || "")}</span>`;
      render();
    } else {
      $("#sdFoot").innerHTML = detail;
      $("#sdBody").className = "sd-body";
      $("#sdBody").innerHTML = `<p class="sd-error" role="alert">找不到這個技能的原文。可以先看白話解說頁。</p>`;
    }
    $("#skillDialog").showModal();
    $("#sdBody").scrollTop = 0;
    return true;
  }

  document.querySelectorAll(".sd-langs button").forEach((b) => b.addEventListener("click", () => {
    localStorage.setItem(LANG_STORE, b.dataset.lang);
    render();
  }));
  $("#sdClose").addEventListener("click", () => $("#skillDialog").close());
  $("#skillDialog").addEventListener("click", (e) => {
    if (e.target.id === "skillDialog") $("#skillDialog").close();
    if (e.target.closest(".sd-detail")) $("#skillDialog").close();
  });

  // 網頁上的技能連結（章節、相關技能、查詢工具）都改成跳出視窗；技能圖鑑的卡片照舊進解說頁。
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = e.target.closest("a[href^='#skill/']");
    if (!a || a.classList.contains("scard") || a.closest("#skillDialog")) return;
    const id = Rules.skillIdFromHref(a.getAttribute("href"));
    if (id && open(id)) e.preventDefault();
  });

  window.SkillPopup = { open };
})();
