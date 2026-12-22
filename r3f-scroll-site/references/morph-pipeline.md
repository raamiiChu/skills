# Morph pipeline

## One format, one pipeline

Every source (parametric curves, star polygons, font outlines, SVG paths, map
routes) becomes a flat `Float32Array` of 3D points
(`[x0, y0, z0, x1, y1, z1, …]`), then goes through:

**resample** (by arc length to a fixed `POINT_COUNT`) → **normalise** →
**align start** → **interpolate** → draw.

- **Normalise before align.** Alignment compares distances; if two shapes
  differ in position and size (font units vs a unit star), translation
  dominates the sum and the chosen start is meaningless.
- Normalise changes coordinates, never order; align changes order, never
  coordinates. They do not interfere.
- `normalize`: centre on the **bounding-box centre** (unaffected by point
  density, visually centred), scale uniformly so the farthest point is at
  distance 1, return a new array. If all points coincide, centre without
  scaling (0 / 0 gives NaN, and NaN in a buffer makes the line vanish
  silently). Throw a `RangeError` on empty input.
- Pick `POINT_COUNT` by testing the most detailed shape (dense calligraphy
  needed 2048; 1024 lost strokes). Keep it in one constants module.

## Resampling

`resample(src, count, { closed })` returns `{ points, sourceT }`:

- Open curves: spacing `L / (count − 1)`. Closed curves count the closing
  segment in the length: spacing `L / count`, and the last point does not
  repeat the first. Rotating the start index only works for closed sampling.
- `sourceT` is the exact arc-length fraction of each source vertex. Map it
  to the nearest sample when an index is needed (locking a point, revealing
  up to a vertex, `instanceCount`).
- Use exact-in-binary values in tests (0.25, 0.375), not 0.2: floating-point
  boundaries otherwise fail correct code.

## Several segments and the start point

- Multi-part shapes (layered stars, glyphs with several contours) are joined
  into one line in order; the connecting strokes are part of the design (or
  darkened through vertex colours at the `jumps`).
- Aligning the start:
  - **One closed contour**: rotate the start index to the position with the
    smallest summed distance to the previous shape.
  - **Joined parts**: decide each part's order and start *before* joining;
    after joining, compare only forward and reversed.
  - In both cases test clockwise and anticlockwise, so the line does not
    flip mid-morph.
- For a lead-in entering the shape, choose the join by a stated rule (for
  example: closed parts start at their lowest point; open parts at their
  lower end; the part holding the lowest point goes first; text starts at the
  first glyph in reading order) and order the data to match.

## Interpolating

- Plain per-point lerp between aligned arrays, written into the existing
  buffer.
- An intermediate "cloud" step (points scatter, then regather) reads as the
  line loosening and re-weaving, and hides changes that cannot interpolate
  well (different topology, a material or width switch). Give each point its
  own delay (by distance from an origin for a ripple, or random), and let
  the line stay dark until the points have arrived.
