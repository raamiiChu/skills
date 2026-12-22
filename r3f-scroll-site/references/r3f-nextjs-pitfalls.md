# R3F and Next.js pitfalls

## Next.js

- A component containing `<Canvas>` must be a client component.
- `dynamic(() => import("./Scene"), { ssr: false })` may only be called in a
  client component (an error in Server Components since Next.js 15)
  *(version-bound)*: make a `'use client'` loader that calls `dynamic`, and
  import the loader from the page.
- Keep the Canvas and the components rendered only inside it together (a
  `Scene/` folder); DOM components and the loader sit outside.
- **3D never depends on locale**: no locale as a `key` or prop of the Canvas
  or scene components, or switching language rebuilds the scene. Read
  `<html dir>` when direction matters.
- Cache Components / partial prerendering cannot wrap `<html>` in
  `<Suspense>`; if the root layout reads a cookie for `<html lang>`, leave
  them off *(version-bound)*. Reading a cookie makes the page dynamic, which
  is an acceptable cost here.
- Generated agent files (`AGENTS.md` blocks written by `next dev`) reappear
  if removed; commit them rather than fighting them.

## R3F

- **Lowercase `three`-prefixed elements need `extend`** *(version-bound,
  R3F 9.8)*: `<threeLine>` is created fine, but on update R3F looks up
  `threeLine` in its catalogue and throws "ThreeLine is not part of the THREE
  namespace" on the first re-render. Call `extend({ ThreeLine: Line })` at
  module level in the file that uses it (not in a server `page.tsx`).
- **`<shaderMaterial uniforms={…}>` copies the uniforms** *(version-bound)*:
  `applyProps` copies each uniform into the material's own
  `material.uniforms`. Per-frame `.value = …` must go to
  `material.uniforms` (via a ref); writing to the object from `useMemo` does
  nothing. Shared `Color` / `Vector3` objects mutated in place happen to
  work, which hides the bug: colour animates, time stays at its initial value.
- **Editing a GLSL string does not recompile** under Fast Refresh: the new
  string is assigned but `needsUpdate` is not set. Reload the page after
  shader edits.
- **drei's `GizmoHelper` and `<Hud>` take over rendering** with
  `useFrame(..., 1)`; any positive priority stops R3F's automatic render.
  Never combine them with `EffectComposer`, or the scene bypasses
  postprocessing.
- Geometry that depends on data and must be replaced wholesale (switching a
  rail): remount the subtree with a `key` so R3F disposes the old geometry.
  Data that changes every frame: write into existing buffers instead.
- Generated geometry data (point clouds, outlines, map dots) is computed in
  **build scripts** and committed as JSON, not computed in the browser.
  Output coordinates with a fixed convention (Y up) and a fixed precision;
  the front end never flips them again.

## Dotted globe

- Sample the sphere evenly with a **Fibonacci sphere** (a lat/lon grid
  crowds the poles), and keep land points with `d3-geo`'s `geoContains`
  (spherical, handles the antimeridian).
- Use `world-atlas` TopoJSON (`land-110m.json`) through
  `topojson-client`'s `feature()`. **Not plain Natural Earth GeoJSON**:
  d3-geo expects the opposite ring winding to RFC 7946, reads each landmass
  as "the whole sphere minus this land", and the union fills the globe.
- Routes on the globe: slerp great-circle arcs between points, lifted off the
  surface, longer arcs lifted higher so they read as arcs.
- **Back-face occlusion**: glowing lines and points do not write depth, so
  the far side shows through. Put an opaque, depth-writing sphere slightly
  inside (radius 0.99 for points at 1, to avoid z-fighting) with
  `renderOrder={-1}`, and keep `depthTest` on the lines and points. Its dark
  silhouette doubles as the globe's night side.
- Screen-space star fields (vertex shader writes clip space) ignore camera,
  zoom and view offset, so they need no reduced-motion handling; keep their
  brightness under the Bloom threshold, and keep depth testing so the globe
  hides the stars behind it.
