# DOM over the canvas

## Layer and hit-testing

- Text, buttons and navigation are DOM, positioned over the canvas.
- Put `pointer-events: none` on the overlay containers and
  `pointer-events: auto` only on interactive elements and text readers may
  select, sized to the content, not to a full-width container; otherwise the
  overlay swallows scrolls and clicks meant for the page.
- Every fixed layer gets an explicit `z-index`. A later sibling at the same
  level paints over an earlier one with everything inside it (a dimming
  layer once turned a hint into a faint ghost).
- Do not give text layers fixed heights: languages differ in length.
- Use CSS logical properties (`margin-inline-start`, Tailwind `ms-`, `pe-`,
  `start-`) so a right-to-left locale needs no rewrite; pair `ltr:` / `rtl:`
  variants where no logical utility exists (masks, gradient directions).
- Per-section colours reach the DOM as CSS variables set on the element
  keyed by that section, not by the global current index, so an exiting
  section keeps its own colours while it fades out.

## Animation (Motion)

- One DOM animation library (Motion, `motion/react`); wrap the root in
  `<MotionConfig reducedMotion="user">`.
- **Line-by-line entrance**: store each paragraph as an object with fixed
  keys (`{ "l1": "…", "l2": "…" }`) and render each line as a child with
  `variants`; stagger with the parent transition's
  `delayChildren: stagger(interval)` *(version-bound: `staggerChildren` is
  deprecated in Motion 14, and new children mounted under a kept parent only
  read `delayChildren`)*. With next-intl, call `t.rich()` per key; `t.raw()`
  does not parse rich-text tags.
- **Language switch**: key the text component by language inside
  `AnimatePresence mode="wait"`. Resolve strings in the parent and pass them
  as props; a child that calls `useTranslations()` itself switches language
  the instant the context changes, before its exit animation.
- Per-frame DOM changes (a progress fill) go through `store.subscribe` +
  ref, never through React state.

## Jumps

- **Next section**: smooth `scrollTo` through one flight, keeping the
  animation.
- **Two or more sections away, and every jump in reduced motion**: fade a
  full-screen mask in → `scrollTo(target, { immediate: true })` → fade out.
  Otherwise the camera races through every section in between.
- While the mask is up, the old text must leave at once, behind the mask,
  not fade slowly after it clears. Pass "jumping" to `AnimatePresence` via
  `custom`, and make `exit` a function of it; exiting elements keep their old
  props.
- Expose "jumping" as state (it must re-render the text layer); guard
  against double clicks with a ref if the trigger can come from a non-React
  listener (keyboard on `window`), to avoid stale closures.
- The last section's button can become "start again" in the same place and
  component, jumping with the mask to the first landing point.
