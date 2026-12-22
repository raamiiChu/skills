---
name: r3f-scroll-site
description: Architecture rules and hard-won pitfalls for scroll-driven 3D websites built with React Three Fiber - Lenis smooth scroll synced to the R3F frame loop, a zustand progress store, a single timeline of progress ranges, a camera rail as a pure function with parallel-transport orientation, glowing Line2 lines written per frame, Max blending with HDR Bloom, point-cloud morphs, and the R3F + Next.js traps. Use when starting or working on a scroll-driven 3D page, camera-on-rails storytelling, morphing lines or point clouds, glowing lines, Lenis + R3F syncing, or when a 3D scroll page stutters, jumps, flips, shows nothing, or ignores per-frame updates ("捲動式 3D", "R3F", "react-three-fiber", "Lenis", "鏡頭軌道", "發光線條", "點雲", "形變", "Bloom").
---

# Scroll-driven 3D sites with R3F

Distilled from building a scroll-driven 3D journey (Next.js App Router, R3F,
drei, postprocessing, Lenis, zustand, Motion). The red lines below are what
broke, or would have broken, when ignored. Detail and reasons live in
`references/`; read the one that matches the task before writing code.

These are defaults, not a framework. A project's own agent instructions
(`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`) win.

## Red lines

**Scroll and state** ([scroll-driver](references/scroll-driver.md))

- One source calls `lenis.raf()` per frame, always. Lenis uses
  `autoRaf: false`; R3F's `addEffect` drives it once the Canvas exists, a
  cancellable rAF loop drives it before that and after WebGL context loss.
- Per-frame `progress` is read with `store.getState()` in `useFrame` or
  handlers, never subscribed to with a hook. DOM that must follow it every
  frame uses `store.subscribe` + a ref and writes styles directly.
- The store distinguishes "at the start" from "not known yet" (`isSynced`);
  text layers render nothing until synced.

**Timeline** ([timeline](references/timeline.md))

- One module owns every progress range (camera, section index, skip, nav,
  morph steps). Data holds relative weights; pure functions derive bounds.
- Section data is looked up by id, never by index.
- Narrative text shows only while dwelling, decided by a pure function, not
  by comparing `sectionIndex`.
- Progress → pixels happens in one function (with a 1 px bias into the
  dwell), never in components.

**Camera** ([camera](references/camera.md))

- Progress → camera state is a pure function over a precomputed
  `Float32Array` lookup table; no React or scene-graph objects, no
  `getPointAt` per frame, `out` parameter required.
- Orientation by parallel transport plus arc-length levelling, never a fixed
  up vector with `lookAt`.
- Responsive framing shifts the projection (`setViewOffset`), never the
  world.

**Lines and glow** ([line-rendering](references/line-rendering.md))

- Glowing thick lines: build `Line2` + `LineGeometry` + `LineMaterial`
  yourself (not drei `<Line>`); write into the existing instance buffers each
  frame; never `setPositions()` or `new` per frame; `frustumCulled={false}`.
- Blend with Max (`CustomBlending` + `MaxEquation`, `depthWrite: false`);
  control visibility through vertex colours; fade by scaling material
  `color`, not `opacity`.
- Bloom only what glows: HDR colours above 1, threshold about 1, HalfFloat
  frame buffer, `toneMapped: false` on glowing materials.
- Switching `worldUnits` recompiles: keep two materials and swap; pre-warm
  every material with a real render behind the loading screen.

**Morphs** ([morph-pipeline](references/morph-pipeline.md))

- Every shape becomes `Float32Array` points and goes through one pipeline:
  resample by arc length to a fixed count → normalise → align start →
  interpolate. Normalise before align.

**R3F + Next.js** ([r3f-nextjs-pitfalls](references/r3f-nextjs-pitfalls.md))

- `<Canvas>` lives in a client component; `dynamic(..., { ssr: false })` is
  called from a client wrapper.
- 3D never depends on locale (no `key`, no props); read `<html dir>` when
  direction matters.
- Per-frame uniform updates go to `material.uniforms` via a ref: R3F copies
  the `uniforms` prop.

**DOM over the canvas** ([dom-overlay](references/dom-overlay.md))

- Text and buttons are a DOM layer with `pointer-events-none` on the
  container and `pointer-events-auto` only on what is interactive.
- Long jumps fade a mask, jump with `immediate: true`, fade back.

## Working method

1. **Pure functions first, with tests**: timeline maths, camera state,
   resample, normalise, align. They carry the logic and are the only parts
   unit tests can reach.
2. **Look at the canvas**: tests cannot see it. Use the `browser-check`
   skill (with `--webgl`) before theorising about why an effect is invisible.
3. **Probe scripts**: for questions like "how many line points are on screen
   when the camera arrives", write a throwaway script that runs the pure
   functions and projects with a `PerspectiveCamera`, rather than guessing.
4. **Reduced motion is a second pure function**, not a flag inside the first
   (camera, timeline ranges). Switch at runtime without a reload.
5. **Version-bound rules**: the facts marked *(version-bound)* in the
   references were measured on Next.js 16.4, React 19.3, three 0.187,
   R3F 9.8, drei 10.7, @react-three/postprocessing 3.2, Lenis 1.3.27 and
   Motion 14.12. After an upgrade, re-check each before relying on it.
