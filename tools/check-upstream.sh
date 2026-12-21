#!/usr/bin/env bash
# 每週檢查：原作者 mattpocock/skills 的 main 有沒有比網站用的版本新。
# 網站用的版本，以 .github/workflows/ci.yml 裡下載原文的 ref 為準（同步時會一起改）。
# 有更新：開一張「原作者的技能有更新」議題（已經開著就補留言），並 @ 倉庫主人，GitHub 會寄通知。
# 沒更新：開著的通知議題會自動關掉（代表已經同步完）。
# 本機試跑：DRY_RUN=1 bash tools/check-upstream.sh（只印出內容，不真的開議題）
# 模擬有更新：DRY_RUN=1 PINNED_SHA=<舊版本完整 sha> bash tools/check-upstream.sh
set -euo pipefail

UPSTREAM="mattpocock/skills"
REPO="${GITHUB_REPOSITORY:-p250808-ls/mattpocock-skills-zh}"
OWNER="${GITHUB_REPOSITORY_OWNER:-${REPO%%/*}}"
TITLE="原作者的技能有更新"
DRY_RUN="${DRY_RUN:-}"

PINNED="${PINNED_SHA:-$(sed -n 's/^ *ref: *\([0-9a-f]\{40\}\).*/\1/p' .github/workflows/ci.yml | head -1)}"
if [ -z "$PINNED" ]; then
  echo "找不到網站用的版本（.github/workflows/ci.yml 裡的 ref）。" >&2
  exit 1
fi
LATEST="$(gh api "repos/$UPSTREAM/commits/main" --jq .sha)"

note() {
  echo "$1"
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then echo "$1" >> "$GITHUB_STEP_SUMMARY"; fi
}

OPEN_ISSUE="$(gh issue list --repo "$REPO" --state open --limit 100 --json number,title \
  --jq ".[] | select(.title == \"$TITLE\") | .number" | head -1)"

if [ "$PINNED" = "$LATEST" ]; then
  note "沒有更新：網站用的版本 \`${PINNED:0:7}\` 就是原作者最新版本。"
  if [ -n "$OPEN_ISSUE" ]; then
    if [ -n "$DRY_RUN" ]; then
      note "（試跑）會關掉議題 #$OPEN_ISSUE。"
    else
      gh issue close "$OPEN_ISSUE" --repo "$REPO" --comment "網站已經同步到原作者最新版本 \`${LATEST:0:7}\`，這張通知自動關掉。"
      note "已關掉通知議題 #$OPEN_ISSUE（網站已經同步）。"
    fi
  fi
  exit 0
fi

COMPARE="repos/$UPSTREAM/compare/$PINNED...$LATEST"
TOTAL="$(gh api "$COMPARE" --jq .total_commits)"
COMMITS="$(gh api "$COMPARE" --jq '.commits[] | "- `" + .sha[0:7] + "` " + (.commit.message | split("\n")[0])')"
SKILL_FILES="$(gh api "$COMPARE" --jq '.files[] | select(.filename | startswith("skills/"))
  | "- " + ({"added":"新增","modified":"修改","removed":"刪除","renamed":"改名"}[.status] // .status) + "：`" + .filename + "`"')"
if [ -z "$SKILL_FILES" ]; then
  SKILL_FILES="這次沒有改到技能檔案（skills/ 資料夾），網站內容大概不用跟著改。"
fi

BODY="$(cat <<EOF
@$OWNER 原作者 $UPSTREAM 有新版本，網站還停在舊版本。

- 網站用的版本：\`${PINNED:0:7}\`
- 原作者最新版本：\`${LATEST:0:7}\`（共 $TOTAL 筆新修改）
- 比較頁：https://github.com/$UPSTREAM/compare/$PINNED...$LATEST

## 改到的技能檔案

$SKILL_FILES

## 新的修改

$COMMITS

要同步的話，跟 Claude 說「同步原作者最新的技能內容」。同步合併後，下一次檢查會自動關掉這張議題。
EOF
)"

if [ -n "$OPEN_ISSUE" ]; then
  SEEN="$(gh issue view "$OPEN_ISSUE" --repo "$REPO" --json body,comments --jq '[.body, .comments[].body] | join("\n")')"
  if grep -q "最新版本：\`${LATEST:0:7}\`" <<<"$SEEN"; then
    note "有更新，但議題 #$OPEN_ISSUE 已經通知過 \`${LATEST:0:7}\`，這次不重複通知。"
    exit 0
  fi
  if [ -n "$DRY_RUN" ]; then
    note "（試跑）會在議題 #$OPEN_ISSUE 留言："; echo "$BODY"
  else
    gh issue comment "$OPEN_ISSUE" --repo "$REPO" --body "$BODY"
    note "有更新：已在議題 #$OPEN_ISSUE 補上新版本 \`${LATEST:0:7}\`。"
  fi
else
  if [ -n "$DRY_RUN" ]; then
    note "（試跑）會開新議題「$TITLE」："; echo "$BODY"
  else
    URL="$(gh issue create --repo "$REPO" --title "$TITLE" --body "$BODY")"
    note "有更新：已開議題 $URL"
  fi
fi
