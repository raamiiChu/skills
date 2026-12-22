# Skills

[繁體中文](README.zh-TW.md) | English

Personal skills for AI coding agents (Claude Code, Codex, Cursor and others). Most work in any project (Next.js / TypeScript, Django / Python and others); `r3f-scroll-site` is a knowledge pack for scroll-driven 3D sites. A project's own agent instructions (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`) take precedence over the skills here.

## Installation

The skills use the open Agent Skills format (a folder with a `SKILL.md`), so they work in Claude Code, Codex, Cursor and other agents that read it.

Install with the [`skills`](https://github.com/vercel-labs/skills) CLI, which lets you pick skills and agents.

List the skills in this repository without installing anything:

```bash
npx skills add raamiiChu/skills -l
```

Install chosen skills for your user account, for Claude Code, Codex and Cursor:

```bash
npx skills add raamiiChu/skills -g -a claude-code codex cursor -s commit-check browser-check
```

Install every skill for those agents:

```bash
npx skills add raamiiChu/skills -g -a claude-code codex cursor -s '*'
```

Update or remove later:

```bash
npx skills update -g
```

```bash
npx skills remove -g -s commit-check
```

- `-g` installs for your user account; leave it out to install into the current project.
- Files go to `~/.agents/skills/`, which Codex and Cursor read directly; Claude Code gets symlinks in `~/.claude/skills/`. If symlinks fail (for example on Windows without Developer Mode), add `--copy`.
- The CLI sends anonymous install telemetry to skills.sh by default; add `--no-telemetry` to opt out.

## Recommended set

Six skills that cover most day-to-day work. Start with these and add the rest when a project needs them.

| Skill | When it helps |
| --- | --- |
| `commit-check` | Every change: commits only what is finished, after the project's checks pass. |
| `docs-sync` | Every change that adds a rule, file or tuned value: keeps the agent instructions and docs in step. |
| `browser-check` | Every UI change: confirms on screen instead of guessing. |
| `session-to-skill` | At the end of a stretch of work: turns what was learnt into skills, so the set improves with use. |
| `add-dependency` | Whenever a package is added: vets it before the project relies on it. |
| `design-review` | Whenever a design draft changes: sorts what can be built now from what has to wait. |

```bash
npx skills add raamiiChu/skills -g -a claude-code codex cursor -s commit-check docs-sync browser-check session-to-skill add-dependency design-review
```

The other four are situational: `coach-tdd` for practice projects, `fact-check` for content with real-world facts, `r3f-scroll-site` for 3D sites, and `wait-what` on demand.

## Usage

- Start a new session (or restart the agent) after installing, so it picks up the new skills.
- You rarely need to call a skill. The agent loads one on its own when the task matches its `description`: say "commit this" and `commit-check` runs; say "check whether the docs need updating" and `docs-sync` runs.
- To call one explicitly, name it the way your agent invokes skills, for example `/commit-check` in Claude Code. Other agents have their own syntax; see their documentation.
- `wait-what` never loads on its own: invoke it by name when a reply did not make sense.
- A project's own agent instructions take precedence: a skill follows that project's check commands, commit rules and conventions.

## Skills

| Skill | What it does |
| --- | --- |
| [`session-to-skill`](session-to-skill/SKILL.md) | Reviews the session when a piece of work wraps up and decides what should become a skill, and what belongs in `CLAUDE.md`, memory, a hook or a test instead. |
| [`wait-what`](wait-what/SKILL.md) | Asks for the last reply again in short sentences, one idea per sentence (manual invocation only). |
| [`commit-check`](commit-check/SKILL.md) | Runs the project's checks, stages only the files finished in this change, writes the commit message and stops before pushing. |
| [`add-dependency`](add-dependency/SKILL.md) | Vets a package's dependencies, release age, licence and module format before installing, then checks nothing unexpected came with it (JS and Python). |
| [`coach-tdd`](coach-tdd/SKILL.md) | Coaching mode: agree the contract, scaffold the signature and tests, prove the tests can fail and pass, hint in layers, then review with refactoring names. |
| [`browser-check`](browser-check/SKILL.md) | Screenshots a page in headless Chrome, shoots several scroll positions in one load, compares frames for motion and reads console errors. Ships a dependency-free `shot.mjs` (Node 22+). |
| [`design-review`](design-review/SKILL.md) | Compares a design draft with the code and sorts the differences into "change now", "look only, for now" and "has to wait", flagging conflicts with project rules. |
| [`fact-check`](fact-check/SKILL.md) | Verifies facts, figures, coordinates, translated names and quotations: at least two sources, nothing from memory, inferences and disputes marked. |
| [`docs-sync`](docs-sync/SKILL.md) | Checks whether a change needs `CLAUDE.md`, rules or docs updated, writes at the right layer and never copies values that will drift. |
| [`r3f-scroll-site`](r3f-scroll-site/SKILL.md) | Architecture rules and pitfalls for scroll-driven 3D sites with React Three Fiber: Lenis synced to the R3F loop, a single timeline, a pure-function camera rail with parallel transport, glowing `Line2` lines with Max blending and HDR Bloom, point-cloud morphs, and R3F + Next.js traps. Details in `references/`. |

## Other skills I use

Skills by other people that I install alongside these, straight from their repositories so updates come with `npx skills update`:

| Skill | Author | What it does |
| --- | --- | --- |
| [`eli5`](https://github.com/dreambigou/eli5) | Andrew Ou | Explains a topic, code or error for a chosen audience (a child, a manager, an engineer, your parents), adjusting vocabulary, analogies and depth. |

Install `eli5`:

```bash
npx skills add dreambigou/eli5 -g -a claude-code codex cursor
```

## Writing a new skill

Create or update skills with `session-to-skill`. Each skill has its own directory, named the same as the frontmatter `name`; the `description` decides when the skill loads, so it lists the triggering situations and the phrases actually used (including Chinese ones). This repository is public: keep personal information, secrets and company-internal material out of the skills.

## Credits

[`wait-what`](wait-what/SKILL.md) is adapted from [Matt Pocock's skills](https://github.com/mattpocock/skills/blob/main/skills/productivity/wait-what/SKILL.md), used under the MIT License; its copyright notice is in [`wait-what/LICENSE`](wait-what/LICENSE).

## Licence

[MIT](LICENSE), except where a skill's own directory holds a separate licence (see Credits).
