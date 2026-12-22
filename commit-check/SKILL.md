---
name: commit-check
description: Checks and commits the finished part of the work without sweeping in anything else - runs the project's tests, type check and lint, stages only the files that belong to this change, writes the message, and stops before pushing. Use when the user says "先 commit", "commit", "幫我 commit", "先 commit，然後…", or asks to commit what is done.
---

# Commit only what is finished

The working tree usually holds more than the finished change: the user's own
work in progress, temporary debug code, editor settings, and sometimes edits
from another session. Only the finished change goes in.

The project's own rules win over this skill: if its agent instructions
(`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`) say to confirm
before committing, run a specific hook (`prek`, `pre-commit`, `lefthook`), or
pass a gate before `git commit`, do that.

## 1. Find the checks

Use what the project already defines, in this order:

1. Commands named in the agent instructions (including wrappers such as
   `./run_docker.sh test`).
2. Scripts in `package.json`, `Makefile`, `justfile`, `pyproject.toml`
   (`[tool.*]`), `tox.ini` / `noxfile.py`.
3. The pre-commit config (`.pre-commit-config.yaml`, `prek`, `lefthook.yml`)
   and the CI workflow (`.github/workflows/`): CI shows what must pass.

Typical sets: `pnpm test && pnpm tsc --noEmit && pnpm lint`;
`pytest <changed tests>` plus `ruff check` / the hook runner on staged files.
When the full suite is slow, run the tests for the changed modules and say so.

## 2. Run them and sort the failures

When something fails, look at where:

- **In this change's files**: stop and report it. Do not commit around it.
- **Only in the user's work in progress**: list the failures, say they are
  outside this change, and ask whether to commit anyway. Do not fix the
  user's code to get the check through.
- **Unclear** (a type error in this change caused by an unfinished file it
  imports, say): treat it as part of this change and ask.
- **Already failing on the base branch**: say so, with the evidence
  (`git stash` is risky with other people's edits; prefer checking the CI
  status of the base or running the test on a clean worktree).

## 3. Choose the files

- Run `git status` and sort every changed or untracked path into
  **this change**, **the user's work in progress** and **temporary**.
  Sort from a fresh `git status` and `git diff <file>`, not from what the
  session remembers: the user may have committed their own changes meanwhile.
- Stage this change's files by name (`git add <paths>`). Never `git add -A`,
  `git add .` or `git commit -a`.
- If a file mixes this change with something else, ask before staging it, or
  stage only the relevant hunks when they separate cleanly.
- A file can also mix two *finished* changes that belong in separate commits.
  `git add -p` needs a terminal, so split it by hand: copy the file aside,
  delete the second change's lines from the working copy, stage and commit
  the first change, copy the saved file back, then stage and commit the
  second. Run `git diff` on the file after restoring it, to be sure nothing
  was lost.
- Editor and tool noise (`.vscode/settings.json` spell-check words, generated
  agent files) is not part of the feature commit. Leave it out and mention it.
- Files this session never touched, and commits in `git log` it did not make,
  may come from another session or person. Leave them out and name them in
  the report.
- Documentation and rule files (`AGENTS.md`, `CLAUDE.md`, `docs/`,
  `.claude/`, `.cursor/`, `.agents/`) go with the
  change they describe, or on their own as a `docs:` commit.
- Never stage likely secrets (`.env`, credentials, local settings). Warn if
  the user asks to.
- When unsure which group a file belongs to, ask.

## 4. Re-check after hooks

If a pre-commit hook rewrites files (formatters), re-stage only the files you
staged before (`git add -u <paths>`, not a blanket `git add -u`), and re-run
the hook until it passes. Fix reported errors yourself; do not bypass hooks
with `--no-verify`.

## 5. Write the message

- Follow the style in `git log` (Conventional Commits, a ticket prefix, a
  scope). Describe what the change does for the project, not the steps taken.
- Split unrelated changes into separate, review-sized commits.
- Add the co-author or attribution lines the project or the agent's own
  instructions require, and no others.

## 6. Report and stop

- Show the commit hash and subject, and list what was deliberately left out
  and why.
- Do not push. Say how far ahead of the remote the branch is and ask.
