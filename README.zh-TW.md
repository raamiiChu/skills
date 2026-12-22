# Skills

繁體中文 | [English](README.md)

AI coding agent（Claude Code、Codex、Cursor 等）的個人 skills。大多適用於任何專案（Next.js／TypeScript、Django／Python 皆可）；`r3f-scroll-site` 是捲動式 3D 網站的知識包。專案自己的 agent 指示（`AGENTS.md`、`CLAUDE.md`、`.cursor/rules/`）優先於這裡的 skill。

## 安裝

這些 skill 使用開放的 Agent Skills 格式（一個資料夾加一份 `SKILL.md`），Claude Code、Codex、Cursor 和其他支援這個格式的 agent 都能用。以下方法擇一，不要在同一個目錄混用。

### 用 `skills` CLI（可挑 skill、挑 agent）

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

### 用 git（只給 Claude Code，不需要 npm）

全部：

```bash
git clone https://github.com/raamiiChu/skills ~/.claude/skills
```

只裝部分 skill：

```bash
git clone --filter=blob:none --sparse https://github.com/raamiiChu/skills ~/.claude/skills && git -C ~/.claude/skills sparse-checkout set commit-check browser-check
```

`~/.claude/skills` 已經存在時，先備份或合併裡面原有的 skill。更新用 `git -C ~/.claude/skills pull`；稀疏 checkout 要再加 skill 時用 `git -C ~/.claude/skills sparse-checkout add <名稱>`。

### 使用

在 Claude Code 開新的 session，輸入 `/` 即可看到這些 skill。skill 的 `description` 符合當下任務時，agent 會自動載入；`wait-what` 只在你指名呼叫時執行。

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

## 撰寫新 skill

用 `session-to-skill` 產生或更新。每個 skill 一個資料夾，資料夾名稱與 frontmatter 的 `name` 相同；`description` 決定何時自動載入，需寫出觸發情境與實際會說的中文說法。這個 repo 是公開的，skill 裡不放個人資訊、密鑰或公司內部資料。

## 授權

[MIT](LICENSE)
