# Camera on rails

## Pure function and lookup table

- Progress → camera state (position, orientation, extra framing values) is a
  **pure function**. It must not depend on React or scene-graph objects
  (camera, mesh); three's maths classes (`Vector3`, `Quaternion`,
  `CatmullRomCurve3`) are fine.
- Precompute the rail into a dense lookup table (`Float32Array`) at load;
  each frame only interpolates linearly. Do not call `getPointAt` per frame.
- `getCameraState(progress, lut, out)` writes into a caller-owned `out` and
  returns it. **`out` is required, with no default**: a default parameter is
  evaluated on every call and allocates every frame.
- Reduced motion is a **second pure function**, not a flag: the camera does
  not fly; each flight is cut at its midpoint, the first half staying at the
  previous section while an overlay fades to opaque, the second at the next
  while it fades back. The switch always happens under a fully opaque
  overlay. The overlay writes its opacity through `store.subscribe` + ref.

## Orientation: parallel transport and levelling

A fixed up vector `(0, 1, 0)` with `lookAt` flips the camera when the rail
nears vertical. Carry the up vector along the rail instead, and store it in
the lookup table:

- At each step, rotate `up` by `Quaternion.setFromUnitVectors(prevTangent,
  tangent)`, then Gram–Schmidt it against the new tangent and normalise.
  Projection alone (no rotation) drifts when sampling is sparse.
- The initial up is world up made orthogonal to the first tangent; the first
  tangent must not be near vertical.
- **Levelling**: parallel transport is continuous but not upright; a
  non-planar rail leaves a residual roll (holonomy). At each step, lerp `up`
  a little towards world-up-orthogonal-to-tangent, by the product of:
  - distance: `1 − e^(−rate × stepLength)`,
  - a steepness gate (less on steep rail, 0 near vertical),
  - an upright gate (0 when `up · target` is too small, so an upside-down
    camera in a loop is not forced over a second time).
- **Rates depend on arc length, never on sample index**: the result must not
  change with the table's resolution. Test that.
- Test pure transport (`rate: 0`: the up vector turns no more than the
  forward vector) separately from levelling (exits upright, independent of
  sample count, loop apex stays upside down).
- Avoid three's `computeFrenetFrames`: its initial normal is chosen by the
  tangent's smallest component (it can point down) and it computes the whole
  set at once, leaving no place for levelling.

## Responsive framing

- Place the subject on the camera's optical axis and shift the projection
  with `camera.setViewOffset` to move it on screen (beside the text on
  desktop, upper half in portrait). Do not move world positions: the rail,
  the placement and any lead-in lines stay valid, and the vanishing point
  moves with the subject.
- Compute the offset and `zoom` from a pure framing function; apply it when
  the canvas size changes. The cost: the field of view during flights is
  scaled too.
- Per-section overrides are fine (a shape that hits the text on phones).
- Interpolate framing between states by progress (for example a globe's own
  framing, a dive framing, the next shape's framing). Rebuild the projection
  only when the result changes; cache on every input that can jump.
- **Large sphere, strong perspective**: a sphere filling much of the view
  bulges towards the reader and pushes features to the edges. Place it small
  in the view and enlarge with `zoom`: same size on screen, much flatter,
  closer to an orthographic design.

## Right-to-left layouts

- Mirror the framing (`1 − center.x`), not the 3D content: calligraphy and
  maps must never be flipped.
- Read direction from `<html dir>` (a `MutationObserver` hook), never from
  the locale, and keep it in a ref read by `useFrame` so the scene is not
  rebuilt.
- Precompute both framings; slide between them on change, switch instantly
  in reduced motion, and take the page's direction on the first frame
  without sliding.
