# Timeline: one source for every progress range

## Data and ranges

- One module (`timeline.ts`) defines the progress range of every section.
  The camera, the section index, skip buttons, navigation and morph steps all
  read from it. **No other module writes its own numbers.**
- Each section is a **flight** (camera travels) followed by a **dwell**
  (camera slows or stops and the section's shape is shown).
- Data holds only relative weights, `{ id, flight, dwell }`; pure functions
  turn them into `flightStart`, `flightEnd`, `dwellEnd`. Test zero-length
  ranges.
- A dwell can hold its own sequence of steps (for example path → cloud →
  shape → shape (hold) → cloud → path), also as weights, compiled to
  sub-ranges by a pure function.
- Shape placement in world space (position, orientation, scale) belongs
  here too; normalisation only centres and scales to the unit sphere.
- Progress 0 sitting on the first section is a data choice (its `flight` is
  0), not an invariant; keep the functions correct for a non-zero first
  flight.
- **Look sections up by id, never by index.** Order comes only from the
  timeline; copy keys, palettes, shapes and quotes are keyed by id, so
  inserting a section does not shift everything. Test that every timeline id
  has data.

## Narrative text and landing points

- **Text shows only during the dwell**: it fades in at `flightEnd` and out at
  `dwellEnd`, never during the flight (the camera is moving, and the next
  section's text would appear early).
- The section index switches when the flight *starts*, so a text layer must
  not decide visibility from it. A timeline function returns "the id being
  dwelt in, or `null` while flying"; the text layer selects that value and
  re-renders only on entry and exit.
- **Landing point**: the start of the first *holding* step of the dwell
  (`from === to`), where the shape is fully formed. Skip and navigation land
  there, not at `flightEnd` (where the line is still a path).
- Navigation to the current section before its landing point moves to the
  landing point; after it, do nothing.

## Reduced motion

Derive the reduced ranges from the same data with a pure function; do not
keep a second set of numbers.

- A section runs from the midpoint of its own flight to the midpoint of the
  next one; the switch happens at the midpoint, where a fade is fully opaque.
- Dwells keep only the holding steps; transitions between two different
  holds become zero-weight cuts.
- Scene components get the transition through one hook that picks the full
  or reduced version; the reduced section index changes at the flight
  midpoint, so scene components use the transition's index, not the store's.

## Text over the scene

A gradient behind the text keeps it readable over bright lines. Avoid
`backdrop-filter: blur`: it repaints every frame. On wide screens, where the
shape sits beside the text, mask the gradient off after the text column so
the shape keeps its full brightness; when you change the column width, change
the mask lengths with it.
