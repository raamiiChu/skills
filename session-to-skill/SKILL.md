---
name: session-to-skill
description: Reviews the current session once a piece of work wraps up and decides whether anything in it should become a new skill, change an existing one, or go somewhere else (AGENTS.md / CLAUDE.md, memory, a hook, a test). Use when the user asks to review the session for skills, says a stretch of work is done and wants to capture how it went, or asks things like "這次有什麼適合寫成 skill", "回顧這個 session", "要不要更新 skill".
---

# Session to skill

Turn what this session taught into skills, without turning everything into one.
A skill is a **procedure** that will run again. Facts, preferences and one-off
decisions belong elsewhere.

Nothing is written until the user has approved the proposal.

## 1. Take stock of what already exists

- Read every `SKILL.md` in the project's and the user's skills directories
  (`.agents/skills/`, `.claude/skills/`, `~/.agents/skills/`,
  `~/.claude/skills/`, or wherever this agent keeps them), so a proposal can
  update a skill rather than duplicate it.
- Skim the project's agent instructions (`AGENTS.md`, `CLAUDE.md`,
  `.cursor/rules/`, and any files they route to) and the agent's memory, if
  it has one, for the same reason: a rule already recorded there
  does not need a skill to repeat it.

## 2. Review the session

Work from the conversation in context. If it was compacted and the agent
keeps a transcript (Claude Code names it in the summary, under
`~/.claude/projects/`), read the parts the summary glosses over before
judging them; otherwise ask the user about anything the summary leaves
unclear.

Look for:

- **Repeated workflows**: the same sequence of steps done twice or more.
- **Corrections**: places where the user stopped, redirected or fixed the
  approach. These show what a skill must say explicitly.
- **Pitfalls found the hard way**: errors, failed attempts and their fixes
  (floating-point boundaries, shell quoting, a lint rule, a tool flag).
- **Checklists**: things that had to be checked before a step counted as done
  (tests, type check, lint, which files to stage).
- **Task-specific rules in the agent instructions**: sections that only matter for one
  kind of task. Moving them into a skill keeps them out of every session's
  context.
- **Gaps in existing skills**: a skill that was used but missed a step, gave
  stale advice, or did not trigger when it should have (a `description`
  problem).

## 3. Sort each candidate

| Where it goes | When |
|---|---|
| **New skill** | A multi-step procedure that will recur, with steps or pitfalls worth writing down. |
| **Update a skill** | It refines, corrects or extends a procedure an existing skill already covers. |
| **Project vs personal skill** | Project (the repo's skills directory) when it depends on this repo; personal (the user's skills directory) when it works in any repo. |
| **Agent instructions** (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`) | A project rule that applies to all work, not one task. Suggest the edit; the user owns this file. |
| **Memory** | A fact about the user, their preferences or the project's state, not a procedure. |
| **Hook** | A rule that must never be broken, where the agent supports hooks (otherwise a git hook or CI check). A skill relies on being loaded; a hook is enforced. |
| **Test or lint rule** | Something code can check. |
| **Drop** | A one-off, or already covered. |

Hold back a new skill when the procedure has only happened once and is still
changing (say so and suggest revisiting later), or when a single command does
the job.

## 4. Propose, then wait

Show one table: candidate, where it goes, why (with the moment in the session
that prompted it), and for skills, the proposed `name` and the triggering
situations. Put the strongest candidates first; three good candidates beat ten
weak ones.

Ask the user which to act on: with a multiple-choice question tool if the
agent has one, otherwise as a numbered list they can answer with numbers. Do
not write anything before the answer.

## 5. Write or update

For each approved skill:

- One directory per skill: `<skills dir>/<name>/SKILL.md`. `name` is
  kebab-case and matches the directory.
- **Frontmatter `description`** decides when the skill loads: say what it does
  and list the situations and phrases that should trigger it, including the
  phrasing the user actually uses (in their language).
- **Body**: numbered steps in imperative mood, each with the reason when it is
  not obvious. Put pitfalls next to the step they belong to, not in a list at
  the end.
- Keep `SKILL.md` short. Move long reference material (tables, templates,
  scripts) into files beside it and link to them.
- **Refer to the agent instructions rather than copying them**, unless the
  section is being moved out of them into the skill. In that case, propose replacing the
  section with a one-line pointer to the skill and ask before editing.
- Match the language and spelling conventions of the existing skills.

For updates, edit the existing file in place and keep its structure; do not
rewrite parts the session gave no reason to touch.

## 6. Check before finishing

- **Project skills are committed.** If the repo is public or shared, make sure
  a skill holds no personal information, secrets, internal hostnames or
  customer data. If it needs something private, put it in the user's own skills
  directory instead and say so.
- The frontmatter parses (`name`, `description`), and the name matches the
  directory.
- Do not commit. Report what was created or changed, with links to the files,
  and list the candidates that went to the agent instructions, memory or hooks as
  suggestions for the user to confirm.
