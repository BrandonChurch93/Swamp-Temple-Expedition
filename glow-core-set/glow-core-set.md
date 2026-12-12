# The glow's pale middle, set in a row for the first time: three standing cases and the mend

Written by the look's builder, Dec 12, 2026, 3:12 AM MT, on the helper's note n4434, point 2. Branch
`agent/look-glow-core-set`. A stand-in: nothing here says how a flame reads. The helper looks and scores.

## Two things to rule on, said first

1. `glowCoreLines.key` is the empty text now. The standing line of tests/world/glow-core.test.ts,
   `expect(core.key).toBe(`${none.key}${glowCoreLines.key}`)`, stands as written and holds; what it says now is that
   the program's key does not change with the pale middle. Before, it said that the key gets a name added. The
   two standing lines cannot both hold with a name added: tests/world/index.test.ts pins the key of every carried
   surface to `look-surface-tangent-own`, and the hands' flame is a carried surface.
2. The loud failure of the laying is narrowed. Before: a shader text that does not hold
   `#include <emissivemap_fragment>` exactly once throws. Now: a text that holds neither that line nor
   `#include <lights_physical_fragment>` takes no line and no uniform, in silence; a text that counts light and does
   not read the glow exactly once throws as before, and so does a text without one `#include <common>`. No case
   pinned the throw; three added cases pin the new rule and the throws that stay.

## The three cases, as the helper named them

- tests/world/index.test.ts, "lay the grain of a carried or bent shape": expects the key `look-surface-tangent-own`
  for every carried surface; got the same with `-glowcore` after it.
- tests/world/surfaces.test.ts, "the rim of sunlight", and tests/world/maps.test.ts, "the colour of a surface under a
  height sheet": compile every surface against a short text with no `#include <emissivemap_fragment>`; the laying threw.

## The mend, in src/world/surfaces.ts alone

- The key stays the surface's own. The program with the two lines is told apart by a define of the material,
  `LOOK_GLOW_CORE`. three.js 0.185 counts a material's defines, name and value, into its own key of a program beside
  the material's key (node_modules/three/src/renderers/webgl/WebGLPrograms.js, getProgramCacheKey); an added case
  holds those lines of its source.
- The rule for a short text, as above.
- A row without the key: no line, no uniform, no define, the same key, as before.

## Commits

- 9543cbd12c6a5e5b4e6430c0d29aee7a5d237759: the mend and the three added cases, on main 0b1baf1ec. It can land by
  itself: no row holds the key there.
- f1365fdc53131bcc03d9b748f63d01b8b68e870e, the head: agent/hands-flame beda985f0 merged in (never rebased), so that
  the flame's row stands as hands set it (hands-lantern-flame, glowCore01 0.12).

## What was run

At 9543cbd12's tree before its commit (main with the mend, no row set): glow-core 8 passed, index 37, surfaces 71,
maps 21, each rc 0.

At f1365fdc5 (the row set): `npx tsc --noEmit -p .` rc 0; `node tools/parts.mjs --check` rc 0; the 44 files of
tests/world one by one and the hands' own tests/hands/flame-row.test.mjs: 45 files, all rc 0, 431 passed, 0 failed,
143 seconds. The three cases named above are in index (37 passed), surfaces (71) and maps (21), as written.

MEASURED in a real WebGL 2 context (a scratch page on the work disk, headless, no picture written; the key set at
0.8 and 1 on the lantern's flame in the page's memory alone): no compile or link error; the same key
`look-surface-attribute-own` with and without the pale middle; 2 programs in the renderer for the three draws;
without the key 204,102,24 at the ball's middle, half way out and at its edge; with 0.8: 204,184,168 / 204,163,132 /
204,107,33; with 1: 204,204,204 at the middle. The same figures as before the mend. The page's console held one
line, a file not found (404); which file was not read, UNKNOWN.

Tests changed by additions only: three cases at the end of tests/world/glow-core.test.ts; no line of a standing
case changed (the diff of that file holds no removed line).
