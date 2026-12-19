# Matt Pocock Skills 中文教學

用白話繁體中文學會 [mattpocock/skills](https://github.com/mattpocock/skills) 這套 AI 開發技能（agent skills）。

**網站：** https://p250808-ls.github.io/mattpocock-skills-zh/

## 內容

- **8 個章節**：這套技能是什麼、安裝、主流程（從想法到上線）、三個入口（bug／雜事／大工程）、管理 AI 的記憶、共同語言與程式結構、隨手工具、不寫程式的人怎麼用。每章附小測驗，進度存在自己的瀏覽器。
- **技能圖鑑**：全部 39 個技能，每個都有白話說明、步驟、適合／不適合的情境、範例、常見問題。
- **我現在該走哪條路？**：回答幾個問題，告訴你從哪個技能開始。
- **技能原文**：網頁上任何技能名稱點一下，就跳出該技能 `SKILL.md` 的原文，可切換中文翻譯、English、中英對照（逐段並排），不用離開目前的頁面。
- **情境找技能**、**名詞小辭典**。

## 檔案

| 檔案 | 內容 |
|---|---|
| `content.js` | 章節內容 |
| `data/skills-*.js` | 技能圖鑑資料 |
| `data/reference.js` | 決策導航、情境、名詞 |
| `rules.js` | 判斷規則（篩選、計分、導航），不碰畫面 |
| `app.js` | 畫面 |
| `original.js` | 技能原文視窗（畫面） |
| `translations/*.json` | 每個技能的中文翻譯，和英文原文一段對一段 |
| `data/original-en.js`、`data/original-zh.js` | 自動產生的原文與翻譯資料，請勿手改 |
| `tools/build-original.mjs` | 從 SKILL.md 產生原文資料、合併翻譯，段數對不起來會報錯 |
| `tools/check.cjs` | 檢查全部資料和判斷規則 |

純靜態網站。原文有更新時：

```
node tools/build-original.mjs <mattpocock/skills 的 skills 資料夾>
node tools/check.cjs <同一個資料夾>
```

## 來源與授權

內容整理、改寫自 Matt Pocock 的 [mattpocock/skills](https://github.com/mattpocock/skills)（MIT 授權）。本站是非官方的學習筆記，與原作者無關；技能的實際行為以原倉庫為準。
