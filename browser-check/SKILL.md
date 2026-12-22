---
name: browser-check
description: Looks at a page of a running app in headless Chrome - takes screenshots at chosen moments and scroll positions, compares two of them to see whether something moves, and reads the browser console and the dev server log for runtime, shader or hydration errors. Use when the user says they cannot see a change or effect ("我還是沒看到", "沒看出來", "看不出來", "畫面一樣", "跑版"), when a UI, animation or 3D change needs confirming before saying it works, and when checking a page in several locales or at phone width.
---

# Check a page in a real browser

Tests, type checks and lint cannot see the screen. When what the user sees and
what the code should do disagree, look at the page before offering a theory:
three rounds of plausible explanations can all be wrong where one pair of
screenshots shows the real fault at once.

## 1. Make sure the app is up

```sh
curl -s -o /dev/null -w "%{http_code}" http://localhost:<port>/<path>
```

`200` (or the expected redirect) means it is running. If not, ask the user to
start the dev server the project's way rather than starting a second one.
Pages behind a login need a session: ask the user for a test account or a
dev-only login route, never their real credentials.

## 2. Take a screenshot

Use `shot.mjs` beside this file (Node 22+, no npm dependencies; it finds
Chrome on Windows, macOS, Linux and in Claude Code's cloud container, or takes
`CHROME=<path>`). Write the PNGs to a temporary directory outside the repo,
never into it. The script's path depends on where the skill was installed
(`~/.agents/skills/…`, `~/.claude/skills/…` or the project's skills
directory):

```sh
node <skills dir>/browser-check/shot.mjs \
  --url=http://localhost:3000/<path> --out=<tmp dir>/a.png
```

Then open the PNG with the agent's file or image viewer. If the agent cannot
view images, say so and give the user the paths instead of describing a
screenshot you have not seen. The script also prints the page's console errors,
warnings and uncaught exceptions.

- **Phone view**: `--size=390x844` (any width under 600 turns on mobile
  emulation).
- **Locale**: `--lang=zh-TW` (or `ar`, `en-GB`) sets Accept-Language for the
  fresh profile; a locale cookie or URL prefix wins over it.
- **Reduced motion**: `REDUCE=1 node shot.mjs …`.
- **Screenshots for the user**: `--scale=2`. Use 1 for checks only you read.
- Playwright works too when the project already has it; use whichever is
  installed rather than adding a dependency for one check.
- In Git Bash on Windows, an argument starting with `/` (`--path=/admin`)
  is rewritten into a Windows path; pass full URLs.

## 3. WebGL, canvas and slow first frames

- Pass `--webgl`: it turns on SwiftShader (software WebGL) and waits 25 s
  for the first frame. A blank canvas usually means the wait was too short;
  retry with a larger `--load` before concluding anything.
- **Scroll-driven pages**: a transition can fill 1% of the page, so a
  guessed scroll position lands beside it. Print the step boundaries from the
  project's own timeline functions first (a throwaway script, deleted after),
  aim at the middle of a step, and take several shots in one load with a
  comma list: `--scroll=0.219,0.2245,0.303`. The load is the slow part.
- When a frame shows only the state before or after the step, move by a
  fraction of a percent and shoot again before concluding the effect is
  missing.
- A slider in a demo: `--slider=0.35` clicks along its track. Check the
  readout in the PNG.
- Leave a few seconds between runs: back-to-back launches fight over the
  debugging port and the second fails silently. Check the files exist; retry
  the missing ones alone.

## 4. An element is there but cannot be seen

Before blaming opacity or an animation, look at the stacking: compare the
`z-index` and `position` of the two layers, and remember a later sibling at
the same level paints over an earlier one with everything inside it. Then
check `overflow: hidden` on an ancestor, a zero size, and colour equal to the
background.

## 5. Tell motion from a still frame

One screenshot cannot show movement. Take two with different waits (for
example `--after=2000` and `--after=4000`) and compare a landmark.

- Each run is a fresh page load, so make sure the code did not change between
  them; otherwise the difference may be the edit, not time.
- Same image twice while something should animate: a per-frame value is not
  reaching the screen (a uniform not updated, a stale closure, a ref never
  read). Check that before blaming the user's eyes or the parameters.

## 6. Read the errors

- `shot.mjs` prints console problems; ignore known noise (devtools
  suggestions, HMR messages, deprecation notices you already know).
- Server-side and build errors are in the dev server's terminal or log file
  (Next.js keeps one under `.next/`; Django prints to its runserver output or
  the container logs). Check timestamps: logs keep old errors.
- To confirm the browser runs the current code, grep the served bundle or
  the compiled output for a line you just changed.

## 7. Report

Say what the screenshots show, with the full path of each PNG, and what the
comparison or the logs prove. If the page shows the user was right and the
code is wrong, say so plainly and fix the cause. For interaction beyond
scrolling and a slider click (dragging, orbiting, typing), describe what the
user should do and what they should see.
