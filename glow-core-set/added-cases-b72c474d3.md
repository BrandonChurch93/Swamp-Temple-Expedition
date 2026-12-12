# The glow key: the two things the lead asks of the cases (ASK 73 b)

Written by the look's builder, Dec 12, 2026, 3:54 AM MT, to the helper's note n4455, point 1. Branch
agent/look-glow-core-set, head b72c474d3d07d7cdf415f3aa4cd664b6c4733c73: one commit on f1365fdc5, 55 lines added
to tests/world/glow-core.test.ts, no line taken out, no other file. All line numbers are of that file at that head.

## 1. Three's physical shader text takes the line

- Standing, line 112 ("with the key the surface gets two lines and one uniform more, and nothing else of it
  changes"): compiles three's whole fragment text for a standard surface with the key and without.
- Added with the mend, line 198, and line 227 (every row of the look file as it stands that holds the key over 0,
  in the whole shader).
- Added now, lines 255 to 276 ("lays the two lines in the text three.js hands a surface of the world: its shader
  for a physical surface, and no other text"). It reads three's own source for the rule: a standard material is
  drawn by the shader named physical (node_modules/three/src/renderers/webgl/WebGLPrograms.js, lines 262 to 264 of
  the case); that shader's fragment text is ShaderChunk.meshphysical_frag and the same text the other cases compile
  (266 to 268); the surface's own hook lays each of the two pieces in it exactly once and sets the uniform (269 to
  275).

## 2. A text with neither include comes back untouched

- Added with the mend, line 198 ("takes no line and no uniform where the text is no whole shader of a standard
  surface, and fails loudly where ...").
- Added now, lines 278 to 305 ("hands a text with neither place back as the surface without the key has it, letter
  for letter, whatever the row holds"): three short texts, each checked to hold neither include (287), by three
  shares of the key and three kinds of grain; the fragment text, the vertex text and the uniforms are those of a
  row without the key, letter for letter (297 to 299), no uniform of the key (300), no word of it (301).
- Said plainly: "untouched" is proven as "what a row without the key gets". The surface lays its other lines of
  other terms in any text it is handed, with the key or without; the key adds nothing and changes nothing there.

## Which program in the world today has neither include

None. MEASURED by reading: every surface of the world is a THREE.MeshStandardMaterial (src/world/surfaces.ts line
1674), and three hands that kind its physical shader, which holds both includes (the case at 255). Texts with
neither stand in tests alone: tests/world/maps.test.ts lines 200, 217, 228 and 500, tests/world/surfaces.test.ts
line 109, and this file's own.

## What ran at b72c474d3

- tsc: rc 0 (tsc-raw-b72c474d3.log).
- node tools/parts.mjs --check: rc 0 (parts-raw-b72c474d3.log).
- Cases: the 44 files of tests/world and tests/hands/flame-row.test.mjs, 45 files, 433 passed, none failed, 131 s
  (cases-summary-b72c474d3.txt, cases-raw-b72c474d3.log). tests/world/glow-core.test.ts: 10 passed.
- Slow files: lamp-follow 14 s, roofed-waters 10 s.
- No new number in the look file.
