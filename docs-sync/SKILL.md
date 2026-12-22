---
name: docs-sync
description: Checks whether a change needs the project's written rules and notes updated - AGENTS.md, CLAUDE.md, .cursor/rules/, .claude/rules/, .claude/docs/, docs/, READMEs, per-app summaries - and updates the ones that do, without bloating CLAUDE.md or copying values that will drift. Use when the user asks "檢查是否要文件更新", "有文件要更新嗎", "目前有文件要更新的嗎", "檢查文件是否有要更新的", names files to check, and after a change that adds a rule, a measured or tuned value, a new file or a renamed identifier.
---

# Keep the docs in step with a change

Agent-facing docs usually split by job. Find how this project splits them
(read the top of `AGENTS.md` / `CLAUDE.md` and any routing table it has), then update the
right layer, not every layer.

A common split:

- **`AGENTS.md` / `CLAUDE.md`**: one-line red lines that must hold whenever the
  topic comes up, plus pointers. Loaded every session, so every line costs.
- **Scoped rules** (`.claude/rules/*.md` with `paths:`, `.cursor/rules/*.mdc`
  with `globs:`, nested `AGENTS.md` files, or docs routed from a table): the how and the detail for one domain.
- **Reasons and maps** (`docs/`, `rule-reasons.md`, a file map, per-app
  summaries, model docs): why a rule exists, where things live.

## 1. List what changed

Run `git status` and `git diff` (plus `git log <upstream>..` for commits not
pushed). Note each new rule, new file or directory, renamed identifier,
measured value, changed behaviour and copy decision. A change with none of
these usually needs no docs.

## 2. Find every place that mentions it

- Grep the agent docs, `docs/`, READMEs and the skills directories (`.claude/skills/`,
  `.agents/skills/`) for the
  identifiers, class names, commands and terms the change touched. A stale
  sentence is worse than a missing one.
- New file or directory: check any file map, and whether a scoped rule's
  `paths:` glob or a routing-table trigger should now cover it.
- Per-model or per-app docs (e.g. `docs/models/<app>/<model>.md`,
  `<app>/app_summary.md`): update them when fields, views, tasks or behaviour
  they describe changed.
- Project-specific record files (a decisions log, a history or copy rules
  file): follow what the project says about them.

## 3. Write at the right layer

- **`AGENTS.md` / `CLAUDE.md`**: only a rule that must hold whenever the topic comes up, in
  one line, with a pointer to where the detail lives. When a scoped rule file
  names the top-level section holding its red line, change both together.
- **Scoped rules or reasons docs**: the how and the why.
- **Do not copy tunable values.** Name the variable and the file
  (`--text-xs` in `globals.css`, `SHAPE_FRAMING` in `timeline.ts`,
  `BATCH_SIZE` in `settings.py`) instead of writing `15 px`, `0.66w` or
  `500`: values get tuned by hand, and the doc then disagrees with the code
  without anyone noticing.
- Never rewrite or delete an existing explanation unless it is provably wrong.
- Follow the project's language, punctuation and spelling rules for prose;
  identifiers stay as written.

## 4. Check and report

- Run the project's Markdown formatter or linter if it has one (Biome,
  Prettier, markdownlint, a pre-commit hook), so tables and lists pass.
- Report which files changed and why, and which looked related but needed
  nothing. Do not commit; leave that to `commit-check`.
