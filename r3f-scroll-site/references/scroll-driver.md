# Scroll driver: Lenis, zustand and the R3F loop

## The store

- A zustand store holds `progress` (0–1, updated every frame) and the
  low-frequency fields derived from it (the current section index, whether a
  jump is running).
  - Derive the section index from the timeline's ranges, never
    `progress × sectionCount`.
- **`isSynced`**: the initial `progress` is 0, but before Lenis writes the
  real position (server render, first render, a reload mid-page) 0 does not
  mean "at the start".
  - Start `isSynced` as `false`; `setProgress` sets it to `true` in the same
    update. Keep `progress` a plain `number` so per-frame readers need no
    null handling.
  - Text layers render nothing until synced: fold the check into the
    selector (return `null`) and let `AnimatePresence` handle it, rather than
    returning `null` early outside `AnimatePresence`.
- The store is a module singleton and survives client navigation. In the
  cleanup of the component that owns Lenis: unsubscribe first, then
  `store.setState(store.getInitialState())`, then `lenis.destroy()`. In the
  other order, a last `scroll` event can set `isSynced` back to `true`.
- Keep the browser's scroll restoration (do not set
  `history.scrollRestoration = "manual"`): phones that evict a tab reload it
  at the reader's position.

## Reading the store

- **`progress` only through `store.getState()`** (in `useFrame`, handlers).
  Subscribing with a hook re-renders the component every frame.
- DOM that must follow `progress` every frame (a progress bar fill): in
  `useEffect`, `store.subscribe(...)` and write to a ref's `style`; return the
  unsubscribe function from the effect.
- Components subscribe with a selector to low-frequency fields only. Never
  call the store hook without a selector; use `useShallow` when a selector
  returns several values.
- Use the store only in `'use client'` components.

## Who calls `lenis.raf()`

**Invariant: at any moment, exactly one source calls `lenis.raf()` per
frame** (zero in native-scroll mode). Two sources double the scroll speed and
make it jitter.

- Create Lenis with `autoRaf: false` *(version-bound: a constructor option,
  not switchable at runtime)*.
- Inside the Canvas, R3F's `addEffect` calls `lenis.raf(time)`, so each frame
  runs in a fixed order: update scroll → write the store → camera reads it.
- Before the Canvas mounts (while `dynamic()` loads the scene) and when WebGL
  is unavailable, a **cancellable fallback rAF loop** drives Lenis, so the
  page can still scroll.
- **Hand-over component**: put a render-nothing component inside each
  `<Canvas>`. Its `useEffect` cancels the fallback and attaches `addEffect`;
  its cleanup switches back. It mounts only after the renderer exists, and
  React always runs the cleanup, so no `onCreated` + ref bookkeeping is
  needed.
- It also listens for `webglcontextlost` (common when a phone backgrounds
  the tab) to switch to the fallback, and `webglcontextrestored` to switch
  back. Make sure the two never run at once.
- **One driver module.** Keep the Lenis instance and the current driver in a
  single module that both the Lenis owner and the hand-over component import.
  A second copy of that module (a demo, a duplicated util) holds its own
  `null` Lenis, and the hand-over then fails silently.
- The driver remembers the hand-over: after Lenis is rebuilt (for example
  when reduced motion toggles) it reattaches to `addEffect` if a Canvas is
  mounted. When the last Canvas unmounts, release it and return to the
  fallback: R3F's loop stops with the last Canvas, and a stale `addEffect`
  leaves the page unable to scroll.
- The hand-over component needs `"use client"` if a server component
  imports it through a barrel file; otherwise the production build fails.

## Reduced motion

- Rebuild on change: the Lenis owner depends on the reduced-motion hook
  (`matchMedia('(prefers-reduced-motion: reduce)')` with a change listener).
- Reduced mode uses native scroll: no Lenis and no driver. Compute
  `scrollY / (scrollHeight − innerHeight)` on `scroll` and `resize`, clamp to
  0–1, and write it to the store. The browser dispatches `scroll` before rAF,
  so the frame order still holds.

## Scrolling to a progress value

- One function converts progress to pixels and scrolls (Lenis `scrollTo`, or
  `window.scrollTo({ behavior: "instant" })` in native mode). Components never
  compute pixels themselves.
- Browsers snap scroll positions to device pixels, so a target can land less
  than 1 px short and show the previous state. Bias the target 1 CSS px into
  the section it should land in, clamp with `lenis.limit`, and do not bias at
  progress 0.

## Areas that scroll themselves

Elements that handle the wheel themselves (OrbitControls in a debug view, a
scrollable panel) get `data-lenis-prevent`. Lenis checks with
`hasAttribute`, and React renders `false` as the string `"false"` (still
present), so pass `undefined` to remove it.
