# Matt Pocock Skills 中文教學（CLAUDE.md）

> 這是「AI 開發守門員」起手包的專案規則。把 [ ] 裡的字換成你的專案；其他照留。
> 這個檔案寫的是「拜託 AI 遵守」的規則；真正不能破的，另外用 `.claude/settings.json` 強制。

## 這個專案在做什麼

給不會寫程式的人（主要是使用者自己）用白話繁體中文學 Matt Pocock 的 AI 開發技能（mattpocock/skills）的教學網站。
純靜態 HTML／JS，放在 GitHub Pages：有章節、小測驗、技能圖鑑、查詢工具，點技能可看 SKILL.md 原文的中文、English、中英對照。

## 使用者

使用者**不會寫程式**：程式、測試、部署都由你（AI）負責；使用者只寫中文規格、看中文報表、決定合併。
跟使用者說話用繁體中文白話，不要假設他看得懂程式碼。

## 最重要的規則：規格是合約，不能為了過測試去改

1. `specs/*.feature` 由使用者決定。不可以為了讓測試通過而修改預期結果、刪除場景或例子列。
   - 使用者口述要加的場景，可以幫忙寫進檔案，寫完請他確認。
   - 認為規格有錯或互相矛盾：停下來，用白話指出是哪兩個場景、為什麼，由使用者決定。
2. 不可以削弱自動關卡：不可以降低覆蓋率門檻、跳過或刪除測試、拿掉 CI 的檢查步驟、修改 `.claude/` 或這個檔案。
   真的過不了，說明原因，由使用者決定。
3. 改這些檔案時會跳出確認視窗；這是預期的，不要想辦法繞過（例如換別的指令改檔案）。

## 畫面與使用體驗（避免之後大改）

- 畫面照 `ux/設計.json`（使用者用網站的設計工作台做的）和 `specs/畫面.feature` 做。設計檔由使用者決定，跟規格一樣不能自己改；
  覺得設計有問題（例如少了錯誤狀態），停下來用白話說明，由使用者回到工作台修改。
- **規則程式和畫面程式分開**：金額檢查、日期解析這類規則不准寫在畫面裡，畫面只負責呼叫規則、顯示結果。
- **畫面上給使用者看的文字集中在一個文案檔**，不要散在程式各處。
- 設計檔裡每個畫面有幾種狀態（正常、空的、載入中、錯誤、成功），就要做出幾種，不可以省略。
- 改畫面時，規則規格必須照樣全綠；規則規格變紅，代表改畫面動到了規則，要先停下來說明。
- 有畫面的專案，E2E 要包含無障礙檢查（axe），沒有「嚴重」或「重大」等級的問題才算通過。

## 每次修改的流程

1. 在新分支工作，不直接改 `main`。
2. 新功能或修 bug：先確認對應的場景存在而且是紅的，再寫程式。修 bug 時，先把 bug 寫成場景，請使用者確認。
3. 規格裡有還沒接上的句子：在 `tests/` 補步驟。步驟只負責把引號「」裡的字拿去比對，預期值一律從規格傳進來。
   步驟比對一律用 `assert`：值不對時要是比對沒過，不可以是報錯（例如先把預期值轉成日期或選項，轉不過去就報錯）；
   規格變異測試只把比對沒過算成抓到，報錯會被列為沒辦法檢查。
   「」裡放的是檔名、路徑這類輸入、不是預期答案時，不要為了變成 assert 先加「存在」檢查；讓它報錯、列為沒辦法檢查就好。
4. 測試不可以連真的外部服務（資料庫、LINE、網路、電腦時鐘）：用假的物件，日期由規格的「假設 今天是……」決定。
5. 每次改完跑全部檢查，並把中文報表貼給使用者。只說「測試通過了」不夠。
6. 推上 GitHub、開 PR；PR 說明用白話寫「這次新增或改變了哪些行為、對應哪些場景」。

## 指令

這個專案是 JavaScript，不是 Python：規格用 cucumber-js 執行，中文報表是 `tools/report.cjs`，規格變異測試是 `tools/spec-mutation.cjs`。
起手包的 pytest、mutmut、ruff 不適用。網站本身是純靜態，`npm` 只用來裝檢查工具。

```bash
npm ci                                                                     # 第一次，安裝檢查工具
mkdir -p reports && node tools/check.cjs <mattpocock/skills 的 skills 資料夾> | tee reports/check.txt   # 資料與規則檢查
npx cucumber-js                                                            # 規格（畫面規格會用電腦上的 Edge／Chrome 自動操作網站）
node tools/spec-mutation.cjs                                               # 規格變異測試
node tools/report.cjs                                                      # 中文報表（存成 reports/報表.md）
node tools/build-original.mjs <mattpocock/skills 的 skills 資料夾>          # 原文更新時，重新產生原文與翻譯資料
```

改完一律跑上面四項檢查，把中文報表貼給使用者；畫面有改，也要在瀏覽器實際打開確認（桌面和手機寬度）。
GitHub 上每個 PR 都會自動跑同樣的檢查（`.github/workflows/ci.yml`，工作名稱「規格與資料檢查」）。
畫面規格 `specs/畫面.feature` 用 playwright-core 開電腦上已經裝好的瀏覽器（Windows 用 Edge，其他用 Chrome；可用環境變數 E2E_BROWSER 指定），每個場景結束再跑 axe 無障礙檢查。

## 結構

- `specs/`：規格（使用者的）
- `rules.js`：判斷規則（篩選、計分、導航、原文視窗的規則），不碰畫面
- `app.js`、`original.js`、`index.html`、`style.css`：畫面
- `content.js`、`data/skills-*.js`、`data/reference.js`：教學內容
- `translations/*.json`：技能原文的中文翻譯，和英文一段對一段；`data/original-*.js` 是自動產生的，不要手改
- `tests/steps/`：規格的步驟（你的），只拿「」裡的字和 `rules.js` 的結果比對；`畫面.steps.cjs` 是畫面規格的瀏覽器步驟，設計上的說法對到網站實際位置的對照表也在這裡
- `ux/設計.json`：畫面設計檔（設計工作台匯出的，使用者的）
- `tools/check.cjs`：資料與規則檢查；`tools/build-original.mjs`：產生原文資料
- `tools/report.cjs`：中文報表；`tools/spec-mutation.cjs`：規格變異測試；`.github/workflows/ci.yml`：自動關卡；`cucumber.json`：規格執行設定
