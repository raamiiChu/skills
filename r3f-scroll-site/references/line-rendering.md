# Glowing lines, points and Bloom

## Structure: two layers

- **Camera rail**: an invisible curve (`CatmullRomCurve3`) that only decides
  where the camera is and looks.
- **Visible line**: a single object with a fixed `POINT_COUNT`, morphing
  between states: a **path** (points sampled from the rail just ahead of the
  camera, a line running into the distance), a **shape** at each section,
  and optionally a **cloud** of scattered points between them.
- A lead-in from the bottom of the screen into the shape is the shape's
  *first segment*, sharing the same point budget, not a second line.
  Allocate its points by a fixed fraction, not by arc length, so the shape
  can be normalised on its own.
- **Fractions along the line (`jumps`, lead-in, fades) are arc-length
  fractions of the whole line.** Point spacing differs between the lead-in
  and the shape; convert with accumulated arc length, never by index.
- If the rail drops or turns sharply after a section, the "path ahead" can
  fall entirely off screen at arrival (one case: 0 of 512 points visible).
  Check with a probe script (camera from the pure function, project with a
  `PerspectiveCamera` at a typical size, count points on screen); fix the
  rail's control point first.

## Line2 and per-frame writes

- WebGL's native line width is 1 px on most platforms; use three's `Line2`
  (`three/examples/jsm/lines`).
- **Not drei's `<Line>`**: it updates `resolution` only on the material it
  created, so a second material you swap in gets the wrong width after a
  resize. Build `Line2`, `LineGeometry` and the `LineMaterial`s in `useMemo`,
  mount with `<primitive>`, and update every material's `resolution` from
  `useThree`'s `size`.
- Call `setColors()` once at creation, so the `instanceColorStart` /
  `instanceColorEnd` attributes exist to write into later.
- **Before calling a method every frame, check three's source for `new`.**
  Methods that only write fields are fine (`Color.setRGB`, `Vector3.set`,
  `Color.toArray(array, offset)`); those that allocate are not
  (`setPositions`, `setColors`, `setAttribute(new …)`, `new Color()`), and
  `color.set("#hex")` parses a string. Write into the existing
  `instanceStart` / `instanceEnd` and colour buffers in `useFrame` and set
  `needsUpdate`.
- The bounding sphere does not follow a morphing line: `frustumCulled={false}`.

## Blending: Max

- Use `blending: CustomBlending`, `blendEquation: MaxEquation`,
  `transparent: true`, `depthWrite: false`. Each channel takes the brighter
  value, so black is invisible: per-vertex colours alone control visibility,
  brightness, gradients and the joins between segments.
- **Not additive**: each `Line2` segment is its own quad and neighbours
  overlap at joins; with dense sampling a segment is shorter than the line is
  wide, so additive blending stacks the line on itself and washes the hue
  out to white.
- **Not normal blending**: black covers strokes behind it, and
  `LineGeometry` has no per-segment alpha, so joins turn solid while fading.
- **Fade by scaling the material's `color`, not `opacity`**: MIN and MAX
  ignore blend factors, so alpha never enters the equation. Keep the material
  colour white (it multiplies the vertex colours) and scale it; never mutate
  a shared `Color` constant.
- Max is commutative: crossfading lines and points needs no sorting.
- Same-colour overlaps do not brighten, but **different colours** take the
  per-channel maximum and can be brighter than either (gold over cyan crossed
  a Bloom threshold of 1 at 1.88×). Expect bright spots during crossfades.

## Progressive reveal, points and clouds

- Reveal a line segment by segment with `geometry.instanceCount`, plus colour
  for the leading edge.
- Points (a cloud, dotted islands) are a separate `<points>` crossfaded with
  the line. They can share one morph result array, but each writes its own
  buffer: `Line2` is interleaved (start + end, 6 floats per segment), points
  are a flat position array.
- If points drift in a shader, the CPU morph does not know the offset:
  drive the drift amount with a uniform, 0 during crossfades and in reduced
  motion.
- Sprites (glows, markers) instead of `<points>` when their size must follow
  `camera.zoom`: point size ignores zoom.

## Bloom only what glows

- Give glowing lines and points colours above 1.0 (HDR) and set Bloom's
  `luminanceThreshold` near 1: background and text stay crisp.
- The `EffectComposer` needs a floating-point frame buffer
  (`frameBufferType: HalfFloatType`) *(version-bound: check the default)*,
  or values above 1 are clipped.
- The threshold compares Rec. 709 luminance of linear values
  (`0.2126 R + 0.7152 G + 0.0722 B`), not a single channel.
- Set `toneMapped: false` on glowing materials so they always output raw HDR
  and tone mapping happens once at the end of the chain. (While the composer
  is mounted, three already skips per-material tone mapping; this keeps the
  output the same with or without it.)
- Without tone mapping, bright gold clips R and G at 1 and turns lemon
  yellow. Neutral tone mapping keeps the hue but darkens everything. Decide
  by looking at both; adjust the line colour rather than the effect chain.

## Line width modes and shader warm-up

- `worldUnits: true` gives perspective width (near thick, far thin);
  pixel width keeps a zoomed-out map line visible. Switch while the line is
  dark (a cloud step), where nobody sees it.
- `worldUnits` is a shader `#define`: changing it recompiles. Keep **two
  `LineMaterial`s** and swap `line.material`.
- three caches a program per material; only the *first* draw of each
  material stalls (11–47 ms on a 4× CPU slowdown, mostly in
  `getProgramInfoLog`).
- **Warm up with real renders, not `gl.compile()`**: `compile` only visits
  visible objects, and with postprocessing the scene renders to an offscreen
  target with different settings, so programs compiled outside the composer
  may not match. Behind the loading overlay, swap each material in and let
  the normal pipeline draw one frame per material, then restore the current
  mode. Objects with `visible = false` are skipped, so keep them visible and
  hidden by the overlay. The composer's `useFrame` priority is 1: a material
  set at priority 0 is drawn in the same tick.
