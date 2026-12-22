---
name: design-review
description: Compares a design draft (a published HTML page or artifact, a Figma export, screenshots or an HTML storyboard) with the UI in the code and sorts every difference into what can change now, what can get its look now but waits on other work, and what has to wait - flagging where the draft disagrees with the project's rules. Use when the user shares a design draft link or asks whether the UI can be updated to match it ("看一下最新的設計稿", "確認目前是否有 UI 可以現在調整的", "設計稿有更新", "對照設計稿").
---

# Design review

The code is the authority on structure; the draft is the authority on look and
layout. Report first, change nothing until the user picks what to do.

## 1. Read the draft

- Read the current version from its source with whatever tool reaches it (an
  artifact or page link with the agent's read or fetch tool, a Figma link
  with its connector, a file the user attached),
  and quote only what it returns: drafts change between versions, so an older
  copy in a past transcript, a summary or memory can say the opposite.
- A storyboard page is often a script that paints canvases: read its data and
  overlay builders (palettes, copy, per-screen HTML) and its closing list of
  decisions, not the drawing code.
- **When the work is an animation, the draft's drawing code is the spec, not
  its captions.** Read the function that moves things: what moves, from where
  to where, in what order, on what delay, and what each option it offers
  means. A caption such as "points scatter into a cloud" fits several
  mechanisms. State the mechanism back to the user before building.
- Note every screen and state it shows (main flow, transitions, loading,
  empty, error, other languages / RTL, reduced motion, mobile) and the design
  tokens (colours, type scale, spacing).

## 2. Read the UI as it is

- List the page and component directories, the global styles, the
  translation files and any theme or token files, then read the components
  the draft touches.
- Grep for translation keys or components that exist but are not used yet: a
  draft often asks for something that is already half there.

## 3. Compare and sort

Make one table per group, each row: item, the draft, the code now.

1. **Can change now**: DOM, styles, copy structure, data that nothing else
   waits on.
2. **Look only, for now**: the layout can be built, but the content or
   behaviour depends on later work (a scene or endpoint that does not exist
   yet, real loading progress).
3. **Has to wait**: needs a later phase or another team.

For each row in group 1, add the pitfall that matters: a project rule it
touches, or a new concept worth explaining if the user is learning.

## 4. Flag disagreements

- **Draft vs project rules** (the agent instructions: `AGENTS.md`,
  `CLAUDE.md`, `.cursor/rules/`, scoped rules): say which rule is
  affected and whether it is about look (fine to follow the draft, then
  update the rule) or behaviour (ask).
- **Draft vs planned features**: the draft shows today's needs. Never drop a
  structure the code keeps for something planned (more locales, RTL, a
  feature flag) just to match a picture; keep the structure and restyle it.
- **Draft vs itself**: inconsistent names or values across frames; ask which
  one.
- **Timing**: before saying when something deferred will happen, check where
  the work it depends on stands. Do not tie it to a step that is already done.

## 5. Recommend an order and stop

Suggest which items to start with and why (items that touch the same
component go together). Then ask which to do.

## 6. When implementing

- After the change, update comments that describe the old UI and the docs
  that name the changed files (see `docs-sync`).
- Say plainly if the result was not seen in a browser (see `browser-check`).
- When the code departs from the draft on purpose (a trade-off made on
  screen), list each difference with its reason in a short message the user
  can pass to whoever keeps the draft, so the draft is updated rather than
  left to drift.
