# Hands quality, round 1: the lantern's tin

Written 2:42 PM MT, December 12, 2026 (read from the machine). Nothing here is called finished; no score is given by the builder.

## The fault taken

Readers A, B and C (STATED, brief n4609): "Blue-grey with painted-on rust dabs; not dull worn tin with real rust and dents." / "Blotchy blue-grey with white flecks, like dabbed paint, not worn tin with rust." / "Metal is blotchy blue-grey with white smears like paint, not worn dull steel with rust at the joints."

## Waiting on a ruling (named first, as the brief asks)

- src/hands/built.test.ts line 161 is red (MEASURED: 1 failed, 7 passed of 8): it holds the tools' branch name in src/hands/model.json (line 207) equal to the record's own (line 3, "agent/hands-bake"). The made files of this round come from agent/hands-quality-bake 4c0a7133 (STATED: the deputy's n4612 gave that branch), and the record names it truly. The test is not edited; no untrue name is written; line 3 is not written (STATED: n4630, wait for the deputy's word).
- tests/hands/tin-tint.test.mjs is green and untouched. Its second clause (the tin's mean as laid bluer than red) bounds how neutral the grey may be and how much rust the sheet may carry (MEASURED: the mean as laid stands at blue minus red +0.0026).

## Head

- Code branch: agent/hands-quality, head 460b8647a9919f73edd3e1a828d46bd97fc5f4f6, cut from main 8f77a8ff6e78805de4325f560918f555af3e98d4 (MEASURED).
- Three commits: f48c7c7b (the lantern's two tin sheets, the lantern's file, the two records), ba0bbe72 (src/hands/parts.json: three rows name the bake), 460b8647 (the register by npm run parts, a commit of its own).
- Bake branch: agent/hands-quality-bake, head 4c0a71336f73a6742895ab6086b0144d08b44858, cut from agent/hands-bake 9b0d450e. Never merged. No file importing bpy is on agent/hands-quality (MEASURED: the commits' file lists).

## Pictures in this folder

- p1.png and p2.png: main as it stands and this build, the judged view hands.test at tick 0, by the brief's own command (preview tier, 1280 by 720). Which is which is told to the deputy alone.
- build-beside-T-B.png: this build (left) beside the approved picture DS L1 (right). Unmarked.

## What changed (ten lines)

1. The two colour sheets of the lantern's tin (public/models/hands/lantern-tin.colour.png, rusted-tin.colour.png) are baked anew; the lantern's file is handed in again with them (16 bytes longer; its shape is not changed: the swatches alone were edited).
2. The bare tin and every grey layer are one grey a little to the violet (as seen: 0.2805, 0.2665, 0.3478 linear). A grey of equal parts stood mint in the world's green light (MEASURED on trial stills), so it leans the other way.
3. Gone: the pale band of the hood, the pale patches, the pale streaks and the bright rim in the planes (the readers' white flecks and smears).
4. New: a light and a dark blotch of the size of a thumb, a dark grime in the creases, rub streaks.
5. Rust sits where the parts meet: where the tubes stand on the tank, in the creases, along the pressed ridges, with a dark heart; fewer specks in the open planes.
6. The cap and the rusted tin are near black, as T-B's cap (22, 22, 24 of 255, MEASURED in the picture).
7. The look's rows are not touched (config/look.json as on main). The bake divides the look's tint of the row out of each colour (sheets.laidUnder in the bake's tools.json), so the numbers written there are the colours as seen.
8. The pits are fewer and wider and no layer's detail is finer than a point of the sheet (it stood as a stipple).
9. src/hands/model.json and public/models/hands/models.json: the sums and sizes of the three files, and the bake's branch and commit for the tools. src/hands/parts.json: the same branch and commit in three rows.
10. No code, no config, no test, no view, no camera, no tick changed.

## Tests (MEASURED, one file at a time, at head 460b8647)

- npx tsc --noEmit -p . : exit 0.
- tests/hands/tin-tint.test.mjs 1 of 1; tests/hands/sheets.test.mjs 1 of 1; src/hands/tools.test.ts 18 of 18; src/hands/draw.test.ts 4 of 4; tests/hands/lid-ring.test.mjs 3 of 3; tests/hands/flame-row.test.mjs 2 of 2.
- src/hands/built.test.ts 7 of 8: the one red is the branch name above.
- Not run: the whole-world page tests, npm run gate, the whole npm test (the brief forbids them).

## Other views (MEASURED, rough tier, 1280 by 720, main 8f77a8ff against this build, pixels differing)

| view | pixels differing |
| --- | --- |
| boardwalk.test | 0 |
| crossing.test | 0 |
| causeway.test | 0 |
| gate.test | 0 |
| sideroom.test | 0 |
| heart.test | 0 |
| landing.test (counted apart: the lantern hangs on its post there) | 1,835, all inside one box of 40 by 119 pixels on the lantern |

## The frame's cost (MEASURED, the still's own line, preview tier, hands.test)

- main 8f77a8ff: 111.62 s to draw. This build: 111.81 s at f48c7c7b and 113.16 s at 460b8647 (the same picture both times, sha256 ae85875b...0505). The draws differ by the machine's own spread; the sheets are smaller on disk (776,917 and 202,118 bytes against 824,268 and 269,992).

## What still stands beside T-B (seen by the builder; not a score)

- The glass is murky, the wire guard is too thin to be seen, the flame is small and lights nothing: the next round.
- The globe is taller and narrower than the picture's and the tubes thinner: a change of form, to be handed in as a pair of its own for a reader's line before it lands.
- One pale tab on the chimney's wall under the hood is on main and is still here: not cured.
- A fine checker stipple on the lit tank is on main and still here; it is not in the sheet (MEASURED) and comes from the draw, which is not this unit's to change.
- Faces that look up still take a little green from the leaves' light.
- One repeat of the bake gave a lantern file differing in 2 bytes of 3,488,136 (MEASURED once; two other repeats were the same byte for byte). The files handed in are the ones the record sums.
- ASSETS.md and pipeline/blender/hands/RECIPE.md carry no new line: neither is in this builder's list of files; a line is asked of the deputy.
