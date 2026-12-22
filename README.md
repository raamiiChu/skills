# Skills

[繁體中文](README.zh-TW.md) | English

Personal skills for Claude Code. Most work in any project (Next.js / TypeScript, Django / Python and others); `r3f-scroll-site` is a knowledge pack for scroll-driven 3D sites. A project's own `CLAUDE.md` and rules take precedence over the skills here.

## Installation

Clone straight into the personal skills directory:

```bash
git clone https://github.com/raamiiChu/skills ~/.claude/skills
```

If `~/.claude/skills` already exists, back up or merge the skills already in it first. To update later:

```bash
git -C ~/.claude/skills pull
```

Start a new Claude Code session and type `/` to see the skills.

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

## Writing a new skill

Create or update skills with `session-to-skill`. Each skill has its own directory, named the same as the frontmatter `name`; the `description` decides when the skill loads, so it lists the triggering situations and the phrases actually used (including Chinese ones). This repository is public: keep personal information, secrets and company-internal material out of the skills.

## Licence

[MIT](LICENSE)
