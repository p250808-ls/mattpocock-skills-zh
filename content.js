// 教學章節（純資料）。畫面怎麼長在 app.js，判斷規則在 rules.js。
// 整理自 mattpocock/skills（MIT 授權）的 README、ask-matt 與 docs，改寫成繁體中文白話版。

const S = (id, label) => `<a href="#skill/${id}" title="點一下看技能原文"><code>/${id}</code></a>${label ? " " + label : ""}`;

window.CHAPTERS = [
  {
    id: "intro",
    num: "0",
    title: "這套技能是什麼？",
    summary: "一句話：一組讓 AI 寫程式時「先問清楚、小步前進、有證據才算完成」的說明書。",
    sections: [
      {
        h: "先講結論",
        html: `
<p><b>Matt Pocock</b> 是一位 TypeScript 老師。他把自己每天用 AI 寫程式的做法，整理成一包 <b>agent skills（AI 技能）</b>，放在 GitHub 上公開：<a href="https://github.com/mattpocock/skills" target="_blank" rel="noopener">mattpocock/skills</a>。</p>
<p>每個技能就是一份<b>給 AI 讀的說明書</b>（一個 <code>SKILL.md</code> 檔案），告訴 AI 遇到某種工作時「該怎麼做、做到什麼程度才算完成」。你在 Claude Code 打 <code>/技能名稱</code>，AI 就會照那份說明書做事。</p>
<div class="callout">
  <div class="callout-title">如果你只記得一件事</div>
  <p>開始做任何改動之前，先打 ${S("grill-me")}（沒有專案資料夾時）或 ${S("grill-with-docs")}（在專案資料夾裡），讓 AI <b>一題一題問你</b>，把需求問清楚再動手。作者說這是他最常被使用的技能。</p>
</div>
<p>作者的口號是「給真正的工程師用，不是 vibe coding（憑感覺亂寫）」。這套技能刻意做得<b>小、可以自己改、可以互相組合</b>，不像有些框架會把整個流程綁死。</p>`
      },
      {
        h: "它要解決的四個問題",
        html: `
<table class="tbl">
<tr><th>問題</th><th>白話說</th><th>解法（技能）</th></tr>
<tr><td>1. AI 沒做出我要的東西</td><td>你以為它懂了，做出來才發現完全不是那回事。</td><td>先被「追問」：${S("grill-me")}、${S("grill-with-docs")}</td></tr>
<tr><td>2. AI 講話太囉嗦</td><td>專案裡的專有名詞它不懂，只好用 20 個字描述 1 個字就能講完的事。</td><td>建立<b>共同語言</b>：一份名詞表 <code>GLOSSARY.md</code>，由 ${S("grill-with-docs")}、${S("domain-modeling")} 維護</td></tr>
<tr><td>3. 寫出來的程式不能動</td><td>AI 沒有回饋，像蒙著眼睛開車。</td><td>先寫測試再寫程式：${S("tdd")}；查 bug 有固定步驟：${S("diagnosing-bugs")}</td></tr>
<tr><td>4. 程式越改越亂</td><td>AI 寫得快，程式也亂得快，最後變成一團泥巴。</td><td>在乎程式的結構：${S("improve-codebase-architecture")}、${S("codebase-design")}</td></tr>
</table>
<p>作者的總結是：<b>有了 AI，軟體工程的基本功反而更重要</b>。這套技能就是把基本功變成可以重複的固定動作。</p>`
      },
      {
        h: "兩種技能：你叫的 vs. AI 自己拿的",
        html: `
<p>39 個技能可以分成兩種，這是整套最重要的分類：</p>
<div class="two">
<div><h3><span class="badge user">你叫的</span> User-invoked</h3><p>只有你打 <code>/名稱</code> 才會啟動。AI 不會自己用。</p><p>工作是<b>指揮流程</b>，例如 ${S("to-spec")}、${S("implement")}。</p></div>
<div><h3><span class="badge model">AI 自己拿</span> Model-invoked</h3><p>你可以打 <code>/名稱</code>，AI 判斷用得上時也會<b>自己拿來用</b>。</p><p>工作是<b>提供做事的紀律</b>，例如 ${S("tdd")}、${S("diagnosing-bugs")}。</p></div>
</div>
<p>規則是：「你叫的」技能可以呼叫「AI 自己拿」的技能，但不會呼叫另一個「你叫的」技能。所以流程的每一步，由你決定什麼時候往下走。</p>`
      },
      {
        h: "四個分類資料夾",
        html: `
<table class="tbl">
<tr><th>資料夾</th><th>意思</th><th>數量</th></tr>
<tr><td><code>engineering</code></td><td>每天寫程式用的</td><td>20</td></tr>
<tr><td><code>productivity</code></td><td>不限於程式的日常工作工具</td><td>7</td></tr>
<tr><td><code>misc</code></td><td>還留著但很少用，作者不推薦</td><td>3</td></tr>
<tr><td><code>in-progress</code></td><td>測試版，作者想收集意見，不會跟著外掛一起安裝</td><td>9</td></tr>
</table>
<p>官方外掛只會裝前兩類（共 27 個）。後兩類只有在你手動複製時才會用到。</p>`
      },
      {
        h: "這個網站怎麼讀",
        html: `
<p>第一次請<b>照順序</b>讀完第 0～7 章。每章最下面有一個<b>小測驗</b>，答對會打勾，左邊目錄會記住你的進度（只存在你自己的瀏覽器裡）。</p>
<p>讀完之後，平常用左下方的<b>查詢工具</b>就好：</p>
<ul>
<li><b>我現在該走哪條路？</b>：回答幾個問題，告訴你該從哪個技能開始。</li>
<li><b>技能圖鑑</b>：39 個技能，每個都有白話說明、步驟、範例和常見問題。</li>
<li><b>情境找技能</b>：用「我想要……」的說法找技能。</li>
<li><b>名詞小辭典</b>：看不懂的詞來這裡查。</li>
</ul>`
      }
    ],
    quiz: {
      q: "「AI 自己拿」（model-invoked）的技能有什麼特色？",
      options: [
        "只有你打指令才會啟動",
        "AI 判斷用得上時會自己拿來用，你也可以手動叫",
        "它們都還在測試中，不穩定",
        "它們只能在沒有專案資料夾時使用"
      ],
      answer: 1,
      why: "Model-invoked 技能你可以叫，AI 也會自己拿。只能由你叫的是 user-invoked。"
    }
  },

  {
    id: "install",
    num: "1",
    title: "安裝與第一次設定",
    summary: "一個指令裝外掛，再跑一次設定精靈，就可以開始用。",
    sections: [
      {
        h: "方法一：裝成 Claude Code 外掛（推薦）",
        html: `
<p>在終端機（PowerShell）輸入：</p>
<pre><code>claude plugin install mattpocock-skills@claude-plugins-official</code></pre>
<p>好處是<b>會自動更新</b>，作者改了什麼你都會拿到。會裝進 engineering 和 productivity 兩類共 27 個技能。</p>
<div class="pitfall">外掛和手動複製只能選一種。兩種都裝，每個技能會出現兩次。</div>
<p>用外掛安裝時，指令前面可能會多一段外掛名稱，例如 <code>/mattpocock-skills:grill-me</code>。打 <code>/</code> 看選單裡實際顯示的名稱就好。</p>
<div class="callout"><div class="callout-title">注意撞名：/code-review</div><p>Claude Code 本身也有一個內建的 <code>/code-review</code>（專門抓 bug），和這套的 ${S("code-review")}（檢查規範＋規格）用途不同。用外掛裝的版本會帶 <code>mattpocock-skills:</code> 前綴，叫的時候看清楚是哪一個。</p></div>`
      },
      {
        h: "方法二：只挑幾個手動複製",
        html: `
<p>如果你只想要其中幾個，可以把技能資料夾複製到你的個人技能資料夾：</p>
<pre><code>Copy-Item -Recurse "C:\\Users\\你的名字\\Documents\\Matt Pocock skill\\skills\\productivity\\grill-me" "$HOME\\.claude\\skills\\"</code></pre>
<p>每個技能就是一個資料夾，裡面一定有 <code>SKILL.md</code>。複製後重開 Claude Code，打 <code>/</code> 就會看到它。</p>
<div class="pitfall">有些技能只是「外殼」，要連同它依賴的技能一起複製才會動：
<br>・${S("grill-me")} 裡面只有一行「去叫 grilling」，所以要一起複製 ${S("grilling")}。
<br>・${S("grill-with-docs")} 要一起複製 ${S("grilling")} 和 ${S("domain-modeling")}。
<br>・${S("implement")}、${S("implement-spec")} 會用到 ${S("tdd")} 和 ${S("code-review")}。
<br>每個技能在圖鑑裡的「相關技能」可以幫你確認。</div>
<p>缺點：不會自動更新。想更新時，到下載的資料夾執行 <code>git pull</code>，再重新複製一次。</p>
<p class="small">作者的倉庫裡有一支 <code>scripts/link-skills.sh</code>，會用「捷徑」（symlink）的方式一次連結全部技能。那是給 Mac / Linux 用的，Windows 上比較麻煩，新手直接複製資料夾就好。</p>`
      },
      {
        h: "第一次在專案裡用：/setup-matt-pocock-skills",
        html: `
<p>工程類的技能（像 ${S("to-spec")}、${S("to-tickets")}、${S("triage")}）需要知道「工作單要放哪裡」。所以每個專案第一次用之前，先跑一次：</p>
<pre><code>/setup-matt-pocock-skills</code></pre>
<p>它會問你三件事：</p>
<ol class="steps">
<li><b>issue 追蹤系統用哪個？</b>GitHub Issues、GitLab、<b>本機檔案</b>，或你自己描述的其他工具。</li>
<li><b>分類 issue 時用哪些標籤？</b>${S("triage")} 會用到。</li>
<li><b>產生的文件要存在哪裡？</b>例如名詞表、決策紀錄。</li>
</ol>
<div class="callout"><div class="callout-title">新手建議</div><p>issue 追蹤系統選<b>本機檔案</b>最單純：工作單會存成專案裡 <code>.scratch/</code> 資料夾下的 Markdown 檔，打開就能讀，不用另外登入任何網站。</p></div>`
      },
      {
        h: "不知道用哪個？問 /ask-matt",
        html: `
<p>技能很多，記不住很正常。打 ${S("ask-matt")}，說出你現在的狀況，它會告訴你該走哪條路、用哪個技能。它就像這套技能的<b>櫃台總機</b>。</p>
<pre><code>/ask-matt 我有一個新功能的想法，但還沒想清楚，要從哪裡開始？</code></pre>
<p>這個網站的「<a href="#tool-path">我現在該走哪條路？</a>」工具，就是照 ask-matt 的邏輯做的。</p>`
      }
    ],
    quiz: {
      q: "在一個新專案第一次用工程類技能之前，要先做什麼？",
      options: [
        "把 39 個技能全部手動複製一次",
        "跑一次 /setup-matt-pocock-skills，設定 issue 追蹤系統、標籤和文件位置",
        "先跑 /retro",
        "什麼都不用做"
      ],
      answer: 1,
      why: "/setup-matt-pocock-skills 是前置條件，每個專案跑一次，其他工程技能才知道工作單和文件放哪裡。"
    }
  },

  {
    id: "main-flow",
    num: "2",
    title: "主流程：從想法到上線",
    summary: "大部分工作都走同一條路：問清楚 → 寫規格 → 拆工作單 → 實作 → 檢查 → 送出 → 檢討。",
    sections: [
      {
        h: "全景圖",
        html: `
<div class="flow vertical">
  <div class="step key">${S("grill-with-docs")}<br><small>① 被追問，把想法問清楚</small></div>
  <div class="step">需要「做出來看看」才能決定？<br><small>② 繞道：${S("prototype")} 做樣品</small></div>
  <div class="step key">${S("to-spec")} → ${S("to-tickets")}<br><small>③ 寫成規格，拆成工作單</small></div>
  <div class="step key">${S("implement")} 或 ${S("implement-spec")}<br><small>④ 實作（內部會用 /tdd 和 /code-review）</small></div>
  <div class="step">${S("pr")}<br><small>⑤ 寫 PR 說明（AI 會自己用）</small></div>
  <div class="step">${S("retro")}<br><small>⑥ 檢討，改善 AI 的工作環境</small></div>
</div>
<p>下面用一個例子走一遍：<b>幫記帳 App 加上「每月預算提醒」</b>。</p>`
      },
      {
        h: "① 先被追問：/grill-with-docs",
        html: `
<pre><code>/grill-with-docs 我想幫記帳 App 加每月預算提醒</code></pre>
<p>AI 不會馬上寫程式，而是<b>一次問你一個問題</b>，每題都附上它建議的答案：</p>
<ul>
<li>「預算是整個月一個總額，還是每個分類各自設？」（建議：先做總額）</li>
<li>「超過多少時提醒？80%？100%？」</li>
<li>「提醒用跳出視窗，還是寄信？」</li>
</ul>
<p>能從程式碼查到的事實，它會<b>自己去查</b>，不會拿來問你。需要<b>你做決定</b>的事才問你。</p>
<p>和 ${S("grill-me")} 的差別：grill-with-docs 會一邊問、一邊把新出現的名詞寫進 <code>GLOSSARY.md</code>（名詞表），把難以回頭的決定寫成 ADR（架構決策紀錄）。<b>只要你在專案資料夾裡，就用 grill-with-docs</b>，因為它會留下紀錄。</p>`
      },
      {
        h: "② 繞道：有些問題要做出來才知道",
        html: `
<p>如果某個問題在對話裡吵不出結果，例如「提醒的畫面長怎樣比較好？」，就繞道做一個<b>用完就丟的樣品</b>：</p>
<div class="flow">
  <div class="step">${S("handoff")}<br><small>寫交接文件</small></div>
  <div class="step">開新對話<br>${S("prototype")}</div>
  <div class="step">${S("handoff")}<br><small>把學到的帶回來</small></div>
</div>
<p>樣品不會直接變成正式程式，但會保留在一個 <code>prototype/名稱</code> 分支，當作之後的參考資料。</p>`
      },
      {
        h: "③ 寫規格、拆工作單",
        html: `
<p>如果這件事<b>一次對話做不完</b>：</p>
<ul>
<li>${S("to-spec")}：把剛剛問清楚的內容整理成一份規格，放進 issue 追蹤系統。它<b>不會再問你</b>，只整理已經討論過的。</li>
<li>${S("to-tickets")}：把規格拆成一張張「<b>曳光彈</b>」工作單（tracer bullet：每張都從頭到尾打通一小段功能，而不是先做完所有畫面再做所有資料庫）。每張會寫明<b>要等哪幾張先做完</b>。</li>
</ul>
<p>如果這件事<b>很小</b>，可以跳過這一步，直接 ${S("implement")}。</p>
<div class="callout"><div class="callout-title">重要：①～③ 要在同一個對話裡做完</div><p>不要在中途清空或壓縮對話。問答、規格、工作單都要建立在同一份思考上。拆完工作單之後，才可以清空。</p></div>`
      },
      {
        h: "④ 實作：兩種做法",
        html: `
<table class="tbl">
<tr><th></th><th>${S("implement")}</th><th>${S("implement-spec")}</th></tr>
<tr><td>做法</td><td>一次做一張工作單，<b>每張之間清空對話</b>（<code>/clear</code>）</td><td>一次跑完整份規格，派好幾個小幫手<b>同時</b>做可以開工的工作單</td></tr>
<tr><td>適合</td><td>你想一張一張看著它做</td><td>你想當指揮官，讓它自己排程</td></tr>
<tr><td>結果</td><td>每張做完就 commit</td><td>全部放在一個整合分支上</td></tr>
</table>
<p>不管哪種，寫程式時都會用 ${S("tdd")}（先寫一個會失敗的測試，再讓它通過，一次一小片；整理程式碼則交給 /code-review），最後用 ${S("code-review")} 檢查：</p>
<ul>
<li><b>Standards（規範）</b>：有沒有照這個專案的寫程式規則？</li>
<li><b>Spec（規格）</b>：有沒有做到規格要求的事？</li>
</ul>`
      },
      {
        h: "⑤ 送出 PR、⑥ 檢討",
        html: `
<p>要開 PR 時，AI 會自己用 ${S("pr")} 寫說明：一張最小的圖說明改了什麼、改前改後的證據、以及「<b>這扇門能不能回頭</b>」（改壞了容不容易復原）。</p>
<p>做完一輪（尤其是過程很不順的時候），在<b>同一個對話裡</b>打 ${S("retro")}。它不改程式，而是建議改善 AI 的<b>工作環境</b>：</p>
<ul>
<li>機械性的錯誤（例如忘了跑格式檢查）→ 變成<b>自動檢查</b></li>
<li>需要判斷的錯誤（例如命名不一致）→ 變成<b>寫程式規範</b></li>
</ul>
<p>下一次開發就從更好的環境開始。</p>`
      }
    ],
    quiz: {
      q: "主流程裡，哪幾步應該在「同一個對話」裡完成、中途不清空？",
      options: [
        "只有 /implement",
        "從 /grill-with-docs 到 /to-tickets（追問、規格、工作單）",
        "每一步都要開新對話",
        "/retro 和 /pr"
      ],
      answer: 1,
      why: "追問、規格、工作單要建立在同一份思考上，所以要在同一個對話裡做完。之後每次 /implement 才從乾淨的對話開始。"
    }
  },

  {
    id: "onramps",
    num: "3",
    title: "三個入口：bug、雜事、一團霧",
    summary: "不是每件事都從「我有個想法」開始。這三種情況各有入口，最後都接回主流程。",
    sections: [
      {
        h: "入口一：東西壞了 → /diagnosing-bugs",
        html: `
<p>適合<b>難纏的 bug</b>：看一眼解決不了的、時好時壞的、某個版本之後突然變慢的。</p>
<div class="flow">
  <div class="step key">建立回饋迴圈<br><small>一個指令就能重現這個 bug</small></div>
  <div class="step">縮小範圍</div>
  <div class="step">提出假設</div>
  <div class="step">加觀察點驗證</div>
  <div class="step">修好</div>
  <div class="step">寫回歸測試<br><small>確保不再壞</small></div>
</div>
<p>它的鐵律是：<b>還沒辦法穩定重現之前，不准猜原因</b>。修好之後，在同一個對話跑 ${S("retro")}，問「怎樣才能一開始就避免這個 bug？」。</p>`
      },
      {
        h: "入口二：別人丟來的 issue 堆積如山 → /triage",
        html: `
<p>${S("triage")} 把<b>別人提出的</b> bug 回報、功能請求、外部 PR 一一分類、驗證，必要時追問，最後寫成「<b>AI 可以直接接手</b>」的說明。之後就能交給 ${S("implement")}。</p>
<div class="pitfall">不要拿 /to-tickets 產生的工作單去 triage。那些已經是 AI 可以直接做的了。triage 只處理「原始的、別人丟來的」東西。</div>`
      },
      {
        h: "入口三：超大、看不清楚的工程 → /wayfinder",
        html: `
<p>當你要做一個全新的專案，或一個大到一次對話裝不下的功能，而且<b>連路怎麼走都還看不清楚</b>時，用 ${S("wayfinder")}。</p>
<p>它在 issue 追蹤系統上畫一張「<b>共用地圖</b>」，地圖上是一張張「<b>決策工作單</b>」：每張是一個要做的<b>決定</b>，不是要寫的程式。一張一張解決，霧就慢慢散開。</p>
<p>地圖清楚之後，它<b>不會自己開始寫程式</b>，而是接回主流程的 ${S("to-spec")}，把所有決定收成一份可以實作的規格。</p>
<div class="callout"><div class="callout-title">怎麼分 grill-with-docs 和 wayfinder？</div><p>想法<b>一次對話裝得下</b> → ${S("grill-with-docs")}。<br>想法<b>大到裝不下</b>，而且方向不明 → ${S("wayfinder")}。它比較慢、比較累，範圍清楚的功能不要用它。</p></div>`
      }
    ],
    quiz: {
      q: "用 /diagnosing-bugs 查 bug 時，第一件事是什麼？",
      options: [
        "先猜幾個可能的原因",
        "直接改程式碼試試看",
        "建立一個能穩定重現這個 bug 的回饋迴圈",
        "先寫 PR 說明"
      ],
      answer: 2,
      why: "它的鐵律是：還不能穩定重現之前不准猜原因。先有一個指令能讓 bug 出現，後面每一步才有依據。"
    }
  },

  {
    id: "context",
    num: "4",
    title: "管理 AI 的記憶：階段交界",
    summary: "對話太長 AI 會變笨。在「一段工作做完」的時候，決定要繼續、清空、交接、派小幫手，還是壓縮。",
    sections: [
      {
        h: "為什麼要管？「聰明區」",
        html: `
<p>AI 一次能記住的對話量有限。作者說，大約在 <b>15 萬 token</b>（token 是 AI 計算文字的單位）以內，最新的模型還能想得很清楚，他稱為「<b>聰明區</b>」（smart zone）。超過之後，AI 會開始忘東忘西、判斷變差。</p>
<p>所以長的工作要切成幾個<b>階段</b>（phase）：追問是一段、實作是一段、驗收是一段。<b>只在兩段之間做決定</b>，不要做到一半去清空或壓縮，否則 AI 會「斷線」。</p>`
      },
      {
        h: "五個選項",
        html: `
<table class="tbl">
<tr><th>選項</th><th>做什麼</th><th>比喻</th></tr>
<tr><td><b>繼續</b></td><td>留在同一個對話</td><td>同一位員工接著做</td></tr>
<tr><td><code>/clear</code></td><td>清空對話，從零開始</td><td>換一張白紙</td></tr>
<tr><td>${S("handoff")}</td><td>寫一份可以帶走的交接文件</td><td>寫交接單給同事</td></tr>
<tr><td>小幫手（subagent）</td><td>把一件範圍很清楚的事交給另一個 AI，做完回報</td><td>外包出去，等報告</td></tr>
<tr><td><code>/compact</code></td><td>把對話壓縮成摘要，接著做</td><td>把會議記錄濃縮成重點</td></tr>
</table>`
      },
      {
        h: "決策樹：由上往下，第一個「是」就選它",
        html: `
<div class="flow vertical">
  <div class="step">1. 下一段需要這段的<b>原汁原味</b>，或聰明區還夠用？<br><small>是 → <b>繼續</b></small></div>
  <div class="step">2. 這段的內容對下一段<b>完全沒用</b>？<br><small>是 → <code>/clear</code></small></div>
  <div class="step">3. 要換工具、換資料夾、交給同事，或中途岔出一件事？<br><small>是 → <code>/handoff</code></small></div>
  <div class="step">4. 這件事範圍清楚，不用你盯著？<br><small>是 → 派<b>小幫手</b></small></div>
  <div class="step key">5. 以上都不是<br><small>→ <code>/compact</code>（記得說下一段要做什麼）</small></div>
</div>
<p>為什麼「繼續」排第一？因為除了繼續以外，每個選項都會把「<b>第一手資料</b>」（對話本身）變成「<b>第二手資料</b>」（摘要）。摘要一定會漏東西，常見的失敗是：新對話對某個被壓扁的決定<b>很有自信地搞錯</b>。</p>
<pre><code>/compact 接下來要做驗收測試，保留所有關於預算提醒規則的決定</code></pre>`
      }
    ],
    quiz: {
      q: "工作做到一半（不是在兩個階段的交界），對話有點長了，該怎麼辦？",
      options: [
        "馬上 /compact",
        "馬上 /clear",
        "繼續做，或把剩下的工作切給小幫手；等這段做完再決定",
        "寫 /handoff 然後關掉"
      ],
      answer: 2,
      why: "清空、壓縮的決定只在階段交界做。做到一半壓縮會讓 AI 斷線，此時應該繼續，或把剩下的拆給小幫手。"
    }
  },

  {
    id: "language",
    num: "5",
    title: "共同語言與好的程式結構",
    summary: "兩個在背後默默運作的觀念：名詞表讓 AI 講話精準，「深模組」讓程式不會變成一團泥巴。",
    sections: [
      {
        h: "共同語言：GLOSSARY.md",
        html: `
<p>專案剛開始時，你和 AI 對同一件事常用不同的說法。作者舉的例子（改寫）：</p>
<ul>
<li><b>沒有名詞表</b>：「當課程裡某個章節的某一課被『實體化』（也就是在檔案系統裡給它一個位置）時，會出問題」</li>
<li><b>有名詞表</b>：「實體化連鎖有問題」</li>
</ul>
<p>一份 <code>GLOSSARY.md</code> 定義好每個詞，好處是：</p>
<ul>
<li>變數、函式、檔案的<b>命名一致</b></li>
<li>程式碼更好找，AI 更容易在裡面行動</li>
<li>AI <b>花更少的 token 思考</b>，因為它有更精簡的語言</li>
</ul>
<p>${S("grill-with-docs")} 會一邊追問一邊維護它；${S("domain-modeling")} 是背後的紀律：挑戰模糊的詞、拆開一詞多義（例如「帳戶」同時指三種東西）。</p>
<p>作者說這<b>可能是整套裡最酷的技巧</b>。</p>`
      },
      {
        h: "ADR：為什麼當初這樣決定？",
        html: `
<p><b>ADR（Architecture Decision Record，架構決策紀錄）</b>是一份短文件，記錄一個<b>很難回頭</b>的決定和理由。例如「預算以月為單位，不支援自訂週期，因為……」。</p>
<p>半年後你或 AI 想改的時候，就知道當初的考量，不會重踩同一個坑。</p>`
      },
      {
        h: "深模組：小小的入口，大大的功能",
        html: `
<p>作者引用軟體設計的經典說法：<b>最好的模組是「深」的</b>，用一個簡單的介面就能使用很多功能。</p>
<div class="analogy">像電燈開關：你只要按一下（簡單的介面），背後的電線、電路、保險絲（複雜的功能）都不用管。</div>
<p>${S("codebase-design")} 提供一套討論這件事的詞：模組、介面、深度、接縫（seam：可以把一塊換掉而不影響其他地方的位置）等等。${S("tdd")} 和 ${S("improve-codebase-architecture")} 都會用這套詞。</p>
<p>${S("improve-codebase-architecture")} 會掃描整個專案，找出「可以變深」的地方，做成一份視覺化 HTML 報告讓你挑。作者建議<b>每隔幾天跑一次</b>。但它是「健康檢查」，不是「急救」：很舊很亂的專案，它會找到候選，但不會幫你一次清乾淨。</p>`
      }
    ],
    quiz: {
      q: "為什麼要有 GLOSSARY.md（名詞表）？",
      options: [
        "因為 GitHub 規定每個專案都要有",
        "讓你和 AI 講同一套詞，AI 講話更精準、命名更一致",
        "用來記錄每一次 commit",
        "用來存放密碼"
      ],
      answer: 1,
      why: "共同語言讓 AI 不用繞一大圈描述，命名一致、程式更好找，也更省 token。"
    }
  },

  {
    id: "toolbox",
    num: "6",
    title: "隨手可用的工具",
    summary: "不在主流程上，但隨時拿得出來用的小工具。",
    sections: [
      {
        h: "想清楚",
        html: `
<table class="tbl">
<tr><th>技能</th><th>什麼時候用</th></tr>
<tr><td>${S("grill-me")}</td><td>沒有專案資料夾時想把一件事想清楚：一個計畫、一篇文章、一個決定。不會存任何檔案。</td></tr>
<tr><td>${S("grilling")}</td><td>追問的「原始引擎」。grill-me、grill-with-docs、triage、wayfinder 都在用它。通常不用直接叫。</td></tr>
<tr><td>${S("to-questionnaire")}</td><td>卡住你的答案在<b>別人</b>腦袋裡。它幫你做一份問卷給那個人填。</td></tr>
<tr><td>${S("research")}</td><td>需要查資料（官方文件、API 規則）。派一個背景小幫手去讀可信的原始資料，留下附出處的 Markdown 檔，你可以繼續做別的事。</td></tr>
</table>`
      },
      {
        h: "看不懂、要學",
        html: `
<table class="tbl">
<tr><th>技能</th><th>什麼時候用</th></tr>
<tr><td>${S("wait-what")}</td><td>AI 剛剛那段話你看不懂。打這個，它會補上你缺的背景，用白話重講一次。在任何技能進行中都能用。</td></tr>
<tr><td>${S("teach")}</td><td>想學一個新觀念，而且可能要學好幾次。它把目前資料夾當成你的「學習筆記本」，記得你學到哪裡。</td></tr>
</table>
<div class="callout"><div class="callout-title">不寫程式的人特別好用</div><p><code>/wait-what</code> 是「事後補救」，${S("grill-with-docs")} 是「事前預防」：一開始就講好共同語言，術語就不會一直冒出來。</p></div>`
      },
      {
        h: "只有你能做的事",
        html: `
<p>${S("wizard")}：有些步驟 AI 做不到，例如申請雲端帳號、在第三方網站後台點設定、設定 CI 的金鑰。它會產生一支<b>互動式腳本</b>，一步一步帶你：打開網址、請你貼上值、幫你寫進 <code>.env</code> 和 GitHub Secrets。這樣同樣的流程不用每次重新跟 AI 解釋。</p>
<p>如果 AI 自己就能做，它就不該用 wizard。</p>`
      },
      {
        h: "交接與寫文件",
        html: `
<table class="tbl">
<tr><th>技能</th><th>什麼時候用</th></tr>
<tr><td>${S("handoff")}</td><td>要換工具、換資料夾、交給別人，或中途岔出一件事時，把對話濃縮成交接文件。</td></tr>
<tr><td>${S("writing-for-agents")}</td><td>要寫給 AI 讀的文件：技能、CLAUDE.md、AGENTS.md。</td></tr>
</table>`
      }
    ],
    quiz: {
      q: "AI 剛剛回了一大段，你完全看不懂，應該用哪個？",
      options: ["/to-spec", "/wait-what", "/retro", "/triage"],
      answer: 1,
      why: "/wait-what 會補上你缺的背景，用白話重新說明剛剛那段。"
    }
  },

  {
    id: "beginner",
    num: "7",
    title: "不寫程式的人怎麼用",
    summary: "你負責說清楚要什麼、看結果、做決定。這幾個用法最划算。",
    sections: [
      {
        h: "最推薦的五個",
        html: `
<table class="tbl">
<tr><th>技能</th><th>為什麼適合你</th></tr>
<tr><td>${S("grill-with-docs")} / ${S("grill-me")}</td><td>你最大的價值是「說清楚要什麼」。被追問是最省力的方式，AI 還會附建議答案，你只要選。</td></tr>
<tr><td>${S("wait-what")}</td><td>看不懂就打，不用不好意思。</td></tr>
<tr><td>${S("teach")}</td><td>想真正弄懂一個觀念時用。</td></tr>
<tr><td>${S("handoff")}</td><td>對話太長、要換新對話時，不會遺失前面的決定。</td></tr>
<tr><td>${S("ask-matt")}</td><td>不知道該用哪個時問它。</td></tr>
</table>`
      },
      {
        h: "可以直接複製的說法",
        html: `<div id="recipes-list"></div>`
      },
      {
        h: "要小心的地方",
        html: `
<ul class="pitfalls">
<li><b>${S("git-guardrails-claude-code")} 會擋掉 <code>git push</code></b>：如果你的流程是讓 AI 幫你開分支、推上去、開 PR，裝了反而會卡住。</li>
<li><b>和自己的流程撞車</b>：如果你的專案已經有自己的規格檔、測試和自動檢查，${S("tdd")}、${S("implement")}、${S("code-review")} 有它們自己的做法。先在小專案試試看，確認不會互相打架再全面使用。</li>
<li><b>${S("implement")} 會直接 commit 到「目前所在的分支」</b>：它不會自己開新分支。如果你習慣「改東西走分支和 PR」，請先叫 AI 開好分支再跑。</li>
<li><b>AI 說「沒有這個技能」</b>：大部分技能是「你叫的」，AI 不會自己拿，可能誤以為沒裝。直接打 <code>/名稱</code> 就好。</li>
<li><b>想長期改變 AI 的做法，寫進你自己專案的 CLAUDE.md</b>，不要改 SKILL.md。技能更新時，你改的地方會被蓋掉。</li>
<li><b>測試版不要急著用</b>：<code>in-progress</code> 資料夾的 9 個技能作者還在改，行為可能隨時變。</li>
<li><b>不要跳過「被追問」</b>：作者說每次要改東西都該先追問。直接叫 AI 寫，最常見的結果就是「做出來不是你要的」。</li>
<li><b>不要在工作做到一半壓縮對話</b>：等一段做完再決定（見第 4 章）。</li>
</ul>`
      },
      {
        h: "學習路線建議",
        html: `
<ol class="steps">
<li>第一週：只用 ${S("grill-me")} 和 ${S("wait-what")}，拿一個你真的想做的小點子練習被追問。</li>
<li>第二週：在一個練習專案跑 ${S("setup-matt-pocock-skills")}（選本機檔案），走一次 ${S("grill-with-docs")} → ${S("to-spec")} → ${S("implement")}。</li>
<li>第三週：試 ${S("to-tickets")}，體驗「拆成工作單、一張一張做」。</li>
<li>之後：遇到 bug 用 ${S("diagnosing-bugs")}，每做完一輪跑一次 ${S("retro")}。</li>
</ol>`
      }
    ],
    quiz: {
      q: "你的流程需要 AI 幫你推分支、開 PR。下面哪個技能裝了會卡住？",
      options: ["/grill-me", "/wait-what", "/git-guardrails-claude-code", "/handoff"],
      answer: 2,
      why: "git-guardrails-claude-code 會在 Claude Code 加檢查，擋掉 git push 等指令。"
    }
  }
];

window.RECIPES = [
  { t: "有新點子，先被追問（在專案資料夾裡）", p: "/grill-with-docs 我想幫記帳 App 加上每月預算提醒，超過預算時要通知我", n: "AI 會一次問一題並附建議答案。你可以說「照你建議的」，或說出你的選擇。" },
  { t: "沒有專案，只想把一件事想清楚", p: "/grill-me 我在考慮要不要把讀書會從每週改成每兩週", n: "不會存任何檔案，純粹幫你想清楚。" },
  { t: "看不懂剛剛那段", p: "/wait-what", n: "不用加任何說明，它會針對上一則訊息重講。" },
  { t: "問清楚之後，整理成規格", p: "/to-spec", n: "在同一個對話裡打，它會整理剛剛討論過的內容，不會重新問。" },
  { t: "規格太大，拆成工作單", p: "/to-tickets", n: "拆完後就可以清空對話，每張工作單用 /implement 各做一次。" },
  { t: "有個 bug 怎麼都修不好", p: "/diagnosing-bugs 匯出 CSV 時偶爾會少最後一筆，大約十次出現一次", n: "它會先想辦法穩定重現，才開始找原因。" },
  { t: "想學一個觀念", p: "/teach 什麼是測試先行開發（TDD）？請用記帳 App 當例子", n: "它會把目前資料夾當學習筆記本，下次可以接著學。" },
  { t: "對話太長，要換新對話", p: "/handoff 下一個對話要繼續做預算提醒的畫面", n: "產生一份交接文件，新對話讀它就能接手。" },
  { t: "不知道該用哪個技能", p: "/ask-matt 我有一堆使用者回報的 bug，不知道從哪裡開始", n: "它會告訴你該走哪條路。" }
];
