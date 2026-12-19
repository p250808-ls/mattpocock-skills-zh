// 檢查網站資料和判斷規則。用法：node tools/check.cjs <mattpocock/skills 的 skills 資料夾>
const path = require("path"); const fs = require("fs");
const D = path.join(__dirname, "..");
global.window = {};
for (const f of ["content.js","data/skills-a.js","data/skills-b.js","data/skills-c.js","data/reference.js","data/original-en.js","data/original-zh.js","rules.js"]) require(path.join(D,f));
const W = window, ids = new Set(W.SKILLS.map(s=>s.id)); const errs = [];
const repo = process.argv[2];
if (!repo) { console.error("請給 skills 資料夾路徑"); process.exit(1); }
const real = []; for (const b of fs.readdirSync(repo)) if (fs.statSync(path.join(repo,b)).isDirectory()) for (const s of fs.readdirSync(path.join(repo,b))) if (fs.existsSync(path.join(repo,b,s,"SKILL.md"))) real.push([b,s]);
for (const [b,s] of real) { const k = W.SKILLS.find(x=>x.id===s); if (!k) errs.push("缺少 "+s); else { if (k.bucket!==b) errs.push(s+" 分類錯 "+k.bucket); const md=fs.readFileSync(path.join(repo,b,s,"SKILL.md"),"utf8"); const u=/disable-model-invocation:\s*true/.test(md.split(/^---$/m)[1]||""); if ((k.invoke==="user")!==u) errs.push(s+" invoke 錯"); } }
if (W.SKILLS.length!==real.length) errs.push("數量 "+W.SKILLS.length+" vs "+real.length);
for (const s of W.SKILLS) { for (const f of ["id","bucket","invoke","zh","oneLine","what","example"]) if (!s[f]) errs.push(s.id+" 缺 "+f); for (const r of s.related||[]) if (!ids.has(r)) errs.push(s.id+" related 不存在 "+r); }
const txt = fs.readFileSync(path.join(D,"content.js"),"utf8"); for (const m of txt.matchAll(/S\("([^"]+)"/g)) if (!ids.has(m[1])) errs.push("content 引用不存在 "+m[1]);
for (const [k,n] of Object.entries(W.PATH_TREE)) { (n.path||[]).forEach(p=>{ if(!ids.has(p)) errs.push("path "+k+" "+p); }); (n.options||[]).forEach(o=>{ if(!W.PATH_TREE[o.next]) errs.push("path next 缺 "+o.next); }); }
W.FINDER.forEach(f=>{ if(!ids.has(f.skill)) errs.push("finder "+f.skill); });
W.CHAPTERS.forEach(c=>{ if(!(c.quiz.answer < c.quiz.options.length)) errs.push("quiz "+c.id); });
// 規則測試
const R = W.Rules;
const t = (name, ok) => { if (!ok) errs.push("規則失敗："+name); else console.log("✓ "+name); };
t("篩選工程類=20", R.filterSkills(W.SKILLS,{bucket:"engineering"}).length===20);
t("篩選你叫的+工作效率", R.filterSkills(W.SKILLS,{bucket:"productivity",invoke:"user"}).every(s=>s.invoke==="user"&&s.bucket==="productivity"));
t("搜尋 bug 找得到 diagnosing-bugs", R.filterSkills(W.SKILLS,{query:"bug"}).some(s=>s.id==="diagnosing-bugs"));
t("測驗答對", R.gradeQuiz(W.CHAPTERS[0], W.CHAPTERS[0].quiz.answer).correct===true);
t("測驗答錯", R.gradeQuiz(W.CHAPTERS[0], (W.CHAPTERS[0].quiz.answer+1)%4).correct===false);
t("進度 2/8=25%", R.progress(W.CHAPTERS,["intro","install"]).pct===25);
t("決策導航到結果", R.pathStep(W.PATH_TREE,"r-big").type==="result" && R.pathStep(W.PATH_TREE,"start").type==="question");
t("情境搜尋 看不懂", R.searchFinder(W.FINDER,"看不懂","全部")[0].skill==="wait-what");
// 技能原文
for (const s of W.SKILLS) {
  const en = W.ORIGINAL_EN[s.id], zh = W.ORIGINAL_ZH[s.id];
  if (!en) { errs.push(s.id+" 沒有英文原文"); continue; }
  if (!zh) { errs.push(s.id+" 沒有中文翻譯"); continue; }
  if (zh.blocks.length!==en.blocks.length) errs.push(s.id+" 中英段數不同");
  zh.blocks.forEach((b,i)=>{ if (en.blocks[i].trim() && !b.trim()) errs.push(s.id+" 第"+(i+1)+"段中文是空的"); });
  if (/—/.test(JSON.stringify(zh))) errs.push(s.id+" 翻譯裡有破折號 —");
  en.blocks.forEach((b,i)=>{ const f1=(b.match(/^```/gm)||[]).length, f2=(zh.blocks[i]||"").match(/^```/gm); if (f1!==((f2||[]).length)) errs.push(s.id+" 第"+(i+1)+"段程式碼區塊對不起來"); });
}
t("技能連結 #skill/tdd → tdd", R.skillIdFromHref("#skill/tdd")==="tdd" && R.skillIdFromHref("#skills")===null && R.skillIdFromHref("#intro")===null);
t("語言預設中文", R.normalizeLang(null)==="zh" && R.normalizeLang("both")==="both" && R.normalizeLang("xx")==="zh");
t("中英配對一對一", (()=>{ const p=R.pairBlocks({blocks:["a","b"]},{blocks:["甲","乙"]}); return p.length===2 && p[1].en==="b" && p[1].zh==="乙"; })());
t("段數不同時中文欄留空", R.pairBlocks({blocks:["a","b"]},{blocks:["甲"]}).every(r=>r.zh===""));
t("相對連結換成 GitHub 網址", R.resolveSkillLink("engineering","code-review","../tdd/SKILL.md")==="https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md" && R.resolveSkillLink("engineering","tdd","https://x.dev/a")==="https://x.dev/a" && R.resolveSkillLink("in-progress","writing-shape","#grounding")==="https://github.com/mattpocock/skills/blob/main/skills/in-progress/writing-shape/SKILL.md#grounding");
console.log("原文",Object.keys(W.ORIGINAL_EN).length,"翻譯",Object.keys(W.ORIGINAL_ZH).length);
console.log("章節",W.CHAPTERS.length,"技能",W.SKILLS.length,"名詞",W.GLOSSARY.length,"情境",W.FINDER.length);
console.log(errs.length? "問題：\n"+errs.join("\n") : "全部檢查通過");
