// 查詢工具用的資料：決策導航、情境找技能、名詞小辭典。純資料，不含畫面。

// 「我現在該走哪條路？」決策樹。每個節點要嘛是問題（q + options），要嘛是結果（result）。
window.PATH_TREE = {
  start: {
    q: "你現在的狀況比較像哪一種？",
    options: [
      { label: "我有一個想法，想把它做出來", next: "idea-dir" },
      { label: "有東西壞了／變慢了", next: "bug" },
      { label: "別人回報的 bug、請求堆了一堆", next: "r-triage" },
      { label: "要做的事超大，連方向都看不清楚", next: "r-wayfinder" },
      { label: "AI 剛剛說的我看不懂", next: "r-waitwhat" },
      { label: "對話太長了，不知道要不要清空", next: "boundary" },
      { label: "想學一個觀念／查資料", next: "learn" },
      { label: "有些步驟只有我本人能做（申請帳號、設定金鑰）", next: "r-wizard" }
    ]
  },
  "idea-dir": {
    q: "你現在是在一個專案資料夾（有程式碼的地方）裡嗎？",
    options: [
      { label: "是，在專案裡", next: "idea-size" },
      { label: "不是，只是想把事情想清楚", next: "r-grillme" }
    ]
  },
  "idea-size": {
    q: "這件事一次對話做得完嗎？",
    options: [
      { label: "做得完，是個小改動", next: "r-small" },
      { label: "做不完，要好幾次對話", next: "r-big" },
      { label: "不確定，有些地方要做出來看看才知道", next: "r-proto" }
    ]
  },
  bug: {
    q: "這個 bug 好查嗎？",
    options: [
      { label: "看一眼就知道哪裡錯", next: "r-easybug" },
      { label: "很難纏：時好時壞、找不到原因、某次更新後才出現", next: "r-diagnose" }
    ]
  },
  boundary: {
    q: "你剛剛那一段工作做完了嗎？",
    options: [
      { label: "還沒，做到一半", next: "r-midphase" },
      { label: "做完了，要進入下一段", next: "r-tree" }
    ]
  },
  learn: {
    q: "你想要的是？",
    options: [
      { label: "真正弄懂一個觀念，可能要學好幾次", next: "r-teach" },
      { label: "請 AI 去查資料，整理成文件", next: "r-research" },
      { label: "答案在別人腦袋裡，我要去問人", next: "r-questionnaire" }
    ]
  },

  "r-grillme": { result: "先用 /grill-me 被追問。它不存任何檔案，適合計畫、文章、決定。", path: ["grill-me"] },
  "r-small": { result: "小改動：先被追問，然後在同一個對話裡直接實作。", path: ["grill-with-docs", "implement", "retro"] },
  "r-big": { result: "走完整主流程。前四步在同一個對話做完，之後每張工作單各自 /implement（每張之間 /clear），或用 /implement-spec 一次跑完。", path: ["grill-with-docs", "to-spec", "to-tickets", "implement", "retro"] },
  "r-proto": { result: "先追問，卡住的問題用 /handoff 帶去新對話做樣品，再把學到的帶回來，接著寫規格。", path: ["grill-with-docs", "handoff", "prototype", "handoff", "to-spec"] },
  "r-easybug": { result: "簡單的 bug 直接請 AI 修就好，可以要求它先寫一個重現 bug 的測試（/tdd）。", path: ["tdd"] },
  "r-diagnose": { result: "用 /diagnosing-bugs：先建立能穩定重現的方法，才開始找原因。修好後在同一個對話跑 /retro。", path: ["diagnosing-bugs", "retro"] },
  "r-triage": { result: "用 /triage 把別人丟來的 issue 分類、驗證，寫成 AI 可以接手的說明，再交給 /implement。", path: ["triage", "implement"] },
  "r-wayfinder": { result: "用 /wayfinder 畫一張決策地圖，一個一個決定。地圖清楚後接回 /to-spec。", path: ["wayfinder", "to-spec", "to-tickets", "implement"] },
  "r-waitwhat": { result: "打 /wait-what，它會補上你缺的背景，用白話重講。", path: ["wait-what"] },
  "r-midphase": { result: "做到一半不要清空或壓縮。繼續做，或把剩下範圍清楚的工作交給小幫手。等這段做完再決定。", path: [] },
  "r-tree": { result: "照第 4 章的決策樹：需要原汁原味→繼續；完全用不到→/clear；換工具或資料夾→/handoff；不用盯→小幫手；其他→/compact。", path: ["handoff"], link: "context" },
  "r-teach": { result: "用 /teach，它會把目前資料夾當成學習筆記本，記得你學到哪裡。", path: ["teach"] },
  "r-research": { result: "用 /research，派背景小幫手去讀可信的原始資料，留下附出處的 Markdown 檔。", path: ["research"] },
  "r-questionnaire": { result: "用 /to-questionnaire 幫你做一份問卷給那個人填，回來的答案再拿去 /grill-with-docs 或 /to-spec。", path: ["to-questionnaire", "grill-with-docs"] },
  "r-wizard": { result: "讓 AI 用 /wizard 產生互動式引導腳本，一步一步帶你完成。", path: ["wizard"] }
};

// 情境找技能
window.FINDER = [
  { need: "開始做任何改動之前，把需求問清楚（在專案裡）", skill: "grill-with-docs", tag: "想清楚" },
  { need: "把一個計畫、決定、文章想清楚（不在專案裡）", skill: "grill-me", tag: "想清楚" },
  { need: "我自己答不出來，需要問別人", skill: "to-questionnaire", tag: "想清楚" },
  { need: "查資料、讀官方文件，整理成有出處的筆記", skill: "research", tag: "想清楚" },
  { need: "某個設計要做出來看看才知道好不好", skill: "prototype", tag: "想清楚" },
  { need: "把討論過的內容整理成規格", skill: "to-spec", tag: "規劃" },
  { need: "把規格或計畫拆成一張張工作單", skill: "to-tickets", tag: "規劃" },
  { need: "超大工程，方向不明，要一步一步做決定", skill: "wayfinder", tag: "規劃" },
  { need: "別人回報的 bug 和請求要分類整理", skill: "triage", tag: "規劃" },
  { need: "照規格或工作單寫程式", skill: "implement", tag: "實作" },
  { need: "一次跑完整份規格，多個小幫手同時做", skill: "implement-spec", tag: "實作" },
  { need: "先寫測試再寫程式（紅燈、綠燈）", skill: "tdd", tag: "實作" },
  { need: "很難纏的 bug、時好時壞、突然變慢", skill: "diagnosing-bugs", tag: "實作" },
  { need: "只有我本人能做的步驟：申請帳號、設定金鑰", skill: "wizard", tag: "實作" },
  { need: "檢查改動：有沒有照規範、有沒有做到規格", skill: "code-review", tag: "檢查" },
  { need: "寫 PR 說明（附證據、說明風險）", skill: "pr", tag: "檢查" },
  { need: "做完一輪後檢討，改善 AI 的工作環境", skill: "retro", tag: "檢查" },
  { need: "找出程式結構可以改善的地方", skill: "improve-codebase-architecture", tag: "程式健康" },
  { need: "設計一個模組的介面、決定接縫放哪裡", skill: "codebase-design", tag: "程式健康" },
  { need: "整理專有名詞、寫決策紀錄（ADR）", skill: "domain-modeling", tag: "程式健康" },
  { need: "AI 剛剛說的我看不懂", skill: "wait-what", tag: "溝通與學習" },
  { need: "想學一個新觀念", skill: "teach", tag: "溝通與學習" },
  { need: "對話太長，寫交接文件給下一個對話", skill: "handoff", tag: "溝通與學習" },
  { need: "不知道該用哪個技能", skill: "ask-matt", tag: "溝通與學習" },
  { need: "寫給 AI 讀的文件（技能、CLAUDE.md）", skill: "writing-for-agents", tag: "溝通與學習" },
  { need: "第一次在專案裡用工程類技能", skill: "setup-matt-pocock-skills", tag: "設定" },
  { need: "防止 AI 執行危險的 git 指令", skill: "git-guardrails-claude-code", tag: "設定" }
];

// 名詞小辭典
window.GLOSSARY = [
  { t: "Agent skill（AI 技能）", d: "一份給 AI 讀的說明書（SKILL.md），告訴它遇到某種工作時怎麼做。", e: "就像給新員工的標準作業流程（SOP）。" },
  { t: "User-invoked（你叫的）", d: "只有你打 /名稱 才會啟動的技能，負責指揮流程。", e: "/to-spec、/implement" },
  { t: "Model-invoked（AI 自己拿）", d: "AI 判斷用得上時會自己用的技能，你也可以手動叫。負責提供做事紀律。", e: "/tdd、/diagnosing-bugs" },
  { t: "Grilling（追問）", d: "AI 一次問你一個問題、附上建議答案，直到所有決定都清楚。事實它自己查，決定由你做。", e: "/grill-me、/grill-with-docs" },
  { t: "Issue tracker（issue 追蹤系統）", d: "存放工作單的地方：GitHub Issues、GitLab，或專案裡 .scratch/ 資料夾的 Markdown 檔。", e: "" },
  { t: "Issue（議題／工作單）", d: "追蹤系統裡的一個工作單位：一個 bug、一項任務、一份規格。", e: "" },
  { t: "Spec（規格）", d: "說清楚要做什麼、怎樣算完成的文件。由 /to-spec 產生。", e: "" },
  { t: "Tracer bullet（曳光彈）", d: "每張工作單都從頭到尾打通一小段功能（畫面＋邏輯＋資料），而不是一層一層分開做。好處是每張做完就能看到能動的東西。", e: "先做出「能新增一筆支出並顯示」，而不是先做完所有畫面。" },
  { t: "Blocking edge（阻擋關係）", d: "這張工作單要等哪幾張先做完。/to-tickets 會寫清楚。", e: "" },
  { t: "Decision ticket（決策工作單）", d: "/wayfinder 地圖上的一張單，內容是一個要做的「決定」，不是要寫的程式。", e: "" },
  { t: "Triage role（分類角色）", d: "/triage 給 issue 貼的狀態標籤，例如「待分類」「可以交給 AI」。", e: "needs-triage、ready-for-afk" },
  { t: "AFK", d: "Away From Keyboard，不在電腦前。「可以 AFK 做」表示不用你盯著，AI 自己就能完成。", e: "" },
  { t: "GLOSSARY.md（名詞表）", d: "專案的共同語言：每個專有名詞的定義。讓 AI 講話精準、命名一致。", e: "" },
  { t: "ADR（架構決策紀錄）", d: "記錄一個很難回頭的決定和理由的短文件。", e: "「預算以月為單位，因為……」" },
  { t: "Domain（領域）", d: "這個軟體要處理的那個世界的知識和用語。記帳 App 的領域就是收入、支出、預算、分類。", e: "" },
  { t: "TDD（測試先行開發）", d: "先寫一個會失敗的測試（紅燈），再寫剛好夠用的程式讓它通過（綠燈），一次一小片。這套的 /tdd 已經把「重構」那一步移到 /code-review。", e: "/tdd" },
  { t: "Red-green-refactor（紅燈、綠燈、重構）", d: "傳統 TDD 的三步循環。說這個詞仍會觸發 /tdd，但它現在只做紅燈、綠燈，重構交給 /code-review。", e: "" },
  { t: "Feedback loop（回饋迴圈）", d: "一個能快速告訴你「對或錯」的方法，例如一個指令跑完就知道 bug 還在不在。", e: "" },
  { t: "Regression test（回歸測試）", d: "修好 bug 後加的測試，確保同一個 bug 以後不會再出現。", e: "" },
  { t: "Deep module（深模組）", d: "用簡單的介面提供很多功能的模組。", e: "電燈開關：按一下就好，電路不用管。" },
  { t: "Interface（介面）", d: "別人使用一個模組時看得到、要用到的部分。", e: "" },
  { t: "Seam（接縫）", d: "可以把一塊程式換掉、而不影響其他地方的位置。測試時常在這裡換成假的。", e: "" },
  { t: "Prototype（樣品）", d: "用完就丟的小程式，只為了回答一個設計問題。會保留在 prototype/ 分支當參考。", e: "" },
  { t: "Primary source（第一手資料）", d: "原始的東西：對話本身、官方文件、原始程式碼。摘要則是第二手資料，一定會漏東西。", e: "" },
  { t: "Context window（對話記憶）", d: "AI 一次能記住的對話量。", e: "" },
  { t: "Smart zone（聰明區）", d: "AI 還能想得很清楚的對話長度，作者估計約 15 萬 token。", e: "" },
  { t: "Token", d: "AI 計算文字的單位。中文大約一到兩個字算一個 token。", e: "" },
  { t: "Phase / phase boundary（階段／階段交界）", d: "一段工作（追問、實作、驗收）和兩段之間的空檔。清空或壓縮對話的決定只在交界做。", e: "" },
  { t: "/clear", d: "清空對話，從零開始。舊對話之後還能叫回來。", e: "" },
  { t: "/compact", d: "把對話壓縮成摘要，用摘要接著做。可以附上下一段要做什麼。", e: "/compact 接下來要做驗收" },
  { t: "Subagent（小幫手）", d: "另開一個 AI 去做一件範圍清楚的事，做完回報。它從乾淨的對話開始。", e: "" },
  { t: "Handoff（交接文件）", d: "把目前對話濃縮成一份可以帶走的 Markdown 檔，給下一個對話或別人接手。", e: "/handoff" },
  { t: "Integration branch（整合分支）", d: "/implement-spec 把所有工作單的成果合在一起的那個分支。", e: "" },
  { t: "PR（Pull Request，合併請求）", d: "請求把一個分支的改動合併進主程式，附上說明讓人審核。", e: "" },
  { t: "One-way / two-way door（單向門／雙向門）", d: "單向門：做了很難回頭（例如刪資料）。雙向門：做錯了很容易復原。/pr 會標出是哪一種。", e: "" },
  { t: "Blast radius（爆炸半徑）", d: "如果改壞了，會影響到多大範圍。", e: "" },
  { t: "Plugin（外掛）", d: "一次安裝一整包技能的方式，可以自動更新。", e: "claude plugin install mattpocock-skills@claude-plugins-official" },
  { t: "Vibe coding", d: "憑感覺叫 AI 寫程式、不太檢查結果。這套技能刻意反對這種做法。", e: "" }
];
