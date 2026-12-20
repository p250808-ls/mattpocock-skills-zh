# language: zh-TW
# 這個網站的規則（寫在 rules.js，不碰畫面）。這個檔案由你決定；AI 想修改時會先跳視窗問你。
# 每個例子都會自動驗證（npx cucumber-js），GitHub 上每個 PR 也會自動跑；結果看中文報表。

功能: 技能原文視窗
  - 點網頁上的技能連結（#skill/技能名稱）會跳出原文視窗，不會換頁
  - 技能圖鑑的卡片照舊進白話解說頁
  - 顯示語言有三種：中文、English、中英對照；沒選過或記錄看不懂時用中文
  - 中英對照時，一段英文對一段中文；中文段數和英文對不起來時，中文欄留空，不可以錯位
  - 原文裡的相對連結，換成 GitHub 上原始檔的完整網址

  場景大綱: 哪些連結會跳出視窗
    當 點了連結「<連結>」
    那麼 <結果>

    例子:
      | 連結          | 結果                     |
      | #skill/tdd    | 跳出 tdd 的原文視窗      |
      | #skills       | 換到技能圖鑑頁，不跳視窗 |
      | #intro        | 換到第 1 章，不跳視窗    |

  場景大綱: 顯示語言
    假設 上次選的語言記錄是「<記錄>」
    當 打開原文視窗
    那麼 用「<顯示>」顯示

    例子:
      | 記錄    | 顯示     |
      |         | 中文     |
      | zh      | 中文     |
      | en      | English  |
      | both    | 中英對照 |
      | 亂碼    | 中文     |

  場景: 中文段數對不起來
    假設 英文原文有「2」段，中文翻譯只有「1」段
    當 用中英對照顯示
    那麼 每一列的中文欄都是空的

  場景大綱: 原文裡的連結
    假設 正在看分類「<分類>」的技能「<技能>」
    當 原文連結寫的是「<連結>」
    那麼 實際打開「<網址>」

    例子:
      | 分類        | 技能          | 連結            | 網址                                                                                         |
      | engineering | code-review   | ../tdd/SKILL.md | https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md               |
      | engineering | tdd           | https://x.dev/a | https://x.dev/a                                                                              |
      | in-progress | writing-shape | #grounding      | https://github.com/mattpocock/skills/blob/main/skills/in-progress/writing-shape/SKILL.md#grounding |
