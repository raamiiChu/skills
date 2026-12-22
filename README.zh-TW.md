# Skills

繁體中文 | [English](README.md)

AI coding agent（Claude Code、Codex、Cursor 等）的個人 skills。大多適用於任何專案（Next.js／TypeScript、Django／Python 皆可）；`r3f-scroll-site` 是捲動式 3D 網站的知識包。專案自己的 agent 指示（`AGENTS.md`、`CLAUDE.md`、`.cursor/rules/`）優先於這裡的 skill。

## 安裝

這些 skill 使用開放的 Agent Skills 格式（一個資料夾加一份 `SKILL.md`），Claude Code、Codex、Cursor 和其他支援這個格式的 agent 都能用。

用 [`skills`](https://github.com/vercel-labs/skills) CLI 安裝，可以挑 skill、挑 agent。

列出這個 repo 的 skill，不安裝：

```bash
npx skills add raamiiChu/skills -l
```

為使用者帳號安裝指定的 skill，給 Claude Code、Codex 和 Cursor 用：

```bash
npx skills add raamiiChu/skills -g -a claude-code codex cursor -s commit-check browser-check
```

全部安裝：

```bash
npx skills add raamiiChu/skills -g -a claude-code codex cursor -s '*'
```

之後更新或移除：

```bash
npx skills update -g
```

```bash
npx skills remove -g -s commit-check
```

- `-g` 裝在使用者層級；不加則裝進目前的專案。
- 檔案放在 `~/.agents/skills/`，Codex 與 Cursor 直接讀這裡；Claude Code 則在 `~/.claude/skills/` 建立 symlink 指過去。無法建立 symlink 時（例如 Windows 沒開開發人員模式），加上 `--copy`。
- 這個 CLI 預設會把匿名的安裝紀錄回傳給 skills.sh；不想回傳就加 `--no-telemetry`。

## 推薦組合

涵蓋大部分日常工作的六個 skill。先裝這幾個，專案需要時再加其他的。

| Skill | 什麼時候用得到 |
| --- | --- |
| `commit-check` | 每次改完：跑過專案檢查後，只 commit 完成的部分。 |
| `docs-sync` | 改動加了規則、檔案或調整過的數值時：讓 agent 指示與文件跟上。 |
| `browser-check` | 每次改 UI：實際看畫面確認，不靠猜。 |
| `session-to-skill` | 一段工作結束時：把學到的寫成 skill，讓這組 skill 越用越準。 |
| `add-dependency` | 每次加套件：在專案依賴它之前先檢查。 |
| `design-review` | 設計稿更新時：分出現在能做的與要等的。 |

```bash
npx skills add raamiiChu/skills -g -a claude-code codex cursor -s commit-check docs-sync browser-check session-to-skill add-dependency design-review
```

其餘四個看情況使用：`coach-tdd` 用於練習專案，`fact-check` 用於含真實事實的內容，`r3f-scroll-site` 用於 3D 網站，`wait-what` 需要時手動呼叫。

## 使用

- 安裝後開新的 session（或重新啟動 agent），才會載入新的 skill。
- 大多不需要手動呼叫。任務符合 skill 的 `description` 時，agent 會自動載入：說「幫我 commit」就會執行 `commit-check`；說「檢查文件要不要更新」就會執行 `docs-sync`。
- 要明確呼叫時，依你的 agent 呼叫 skill 的方式輸入名稱，例如 Claude Code 是 `/commit-check`；其他 agent 的寫法請看各自的文件。
- `wait-what` 不會自動載入：看不懂回覆時，再指名呼叫它。
- 專案自己的 agent 指示優先：skill 會照該專案的檢查指令、commit 規則與慣例執行。

## 清單

| Skill | 用途 |
| --- | --- |
| [`session-to-skill`](session-to-skill/SKILL.md) | 工作告一段落後回顧 session，判斷哪些該寫成 skill，哪些該放 `CLAUDE.md`、memory、hook 或測試。 |
| [`wait-what`](wait-what/SKILL.md) | 看不懂上一則回覆時，要求用短句、一句一個概念重講（只能手動呼叫）。 |
| [`commit-check`](commit-check/SKILL.md) | 跑專案的檢查，只 stage 這次完成的檔案，寫好 commit message，push 前停下。 |
| [`add-dependency`](add-dependency/SKILL.md) | 裝套件前先檢查相依、發布時間、授權與載入方式，裝完確認沒帶進多餘的東西（JS 與 Python）。 |
| [`coach-tdd`](coach-tdd/SKILL.md) | 教練模式：先定契約、寫簽名與測試，證明測試會失敗也能通過，再分層給提示，最後用重構名稱 review。 |
| [`browser-check`](browser-check/SKILL.md) | 用 headless Chrome 截圖、連拍捲動位置、比對畫面是否在動，並讀取 console 錯誤。附無相依的 `shot.mjs`（Node 22+）。 |
| [`design-review`](design-review/SKILL.md) | 對照設計稿與程式碼，把差異分成「現在能改」「先做外觀」「要等」三類，並標出與專案規則衝突之處。 |
| [`fact-check`](fact-check/SKILL.md) | 事實、數字、座標、譯名與引文的查證流程：至少兩個來源、不憑記憶、標明推論與爭議。 |
| [`docs-sync`](docs-sync/SKILL.md) | 檢查改動是否需要更新 `CLAUDE.md`、規則與文件，寫在正確的層級，不抄會變動的數值。 |
| [`r3f-scroll-site`](r3f-scroll-site/SKILL.md) | 用 React Three Fiber 做捲動式 3D 網站的架構規則與踩過的坑：Lenis 與 R3F 迴圈同步、單一時間軸、以 parallel transport 決定朝向的純函式鏡頭軌道、Max 混色與 HDR Bloom 的發光 `Line2`、點雲形變，以及 R3F 搭配 Next.js 的陷阱。細節在 `references/`。 |

## 我也在用的 skill

別人寫的 skill，與這個 repo 一起使用。直接從原作者的 repo 安裝，`npx skills update` 就能拿到更新：

| Skill | 作者 | 用途 |
| --- | --- | --- |
| [`eli5`](https://github.com/dreambigou/eli5) | Andrew Ou | 依指定對象（小孩、主管、工程師、爸媽）解釋主題、程式碼或錯誤訊息，調整用詞、比喻與深度。 |

安裝 `eli5`：

```bash
npx skills add dreambigou/eli5 -g -a claude-code codex cursor
```

## 撰寫新 skill

用 `session-to-skill` 產生或更新。每個 skill 一個資料夾，資料夾名稱與 frontmatter 的 `name` 相同；`description` 決定何時自動載入，需寫出觸發情境與實際會說的中文說法。這個 repo 是公開的，skill 裡不放個人資訊、密鑰或公司內部資料。

## 致謝

[`wait-what`](wait-what/SKILL.md) 改寫自 [Matt Pocock 的 skills](https://github.com/mattpocock/skills/blob/main/skills/productivity/wait-what/SKILL.md)，依 MIT 授權使用，原作者的著作權聲明見 [`wait-what/LICENSE`](wait-what/LICENSE)。

## 授權

[MIT](LICENSE)；skill 資料夾內另有授權檔的，以該檔為準（見「致謝」）。
