# The hands' quality, the round after cd121b2a: the lantern's metal, rust, brass, pits, sheen and flame

Written 6:15 PM MT, December 12, 2026 (read from the machine), by builder two. The builder gives no score. Each claim is marked MEASURED, STATED or UNKNOWN.

## Heads (all pushed)

- Code: `agent/hands-quality-two` at `e08179883d64b061812aa0ef660e25c2289fc7f9`, four commits on `cd121b2a` (two hand-ins of the bake, each followed by `npm run parts` as a commit of its own). MEASURED.
- Bake (never merged, never handed in): `agent/hands-quality-two-bake` at `67e394c05cbfdd6a3877703a11e116fd57cac946`, two commits on `87cf192d`. MEASURED.
- Base: `agent/hands-quality` at `cd121b2a` (on main `8f77a8ff`). Main has since moved; nothing of it is merged here. STATED (deputy's notes n4751, n4759).

## For the lead's ruling: a record rewritten (deputy's note n4751, way A)

`src/hands/built.test.ts` line 161, `expect(tools.branch).toBe(record.branch);`, and line 347, `expect(tools.more.branch).toBe(record.branch);`, ask one branch for the hands' scripts and their tools' bake. The test is untouched. The rows rewritten name `agent/hands-quality-two-bake` where they named `agent/hands-quality-bake`:

- `src/hands/model.json`: `branch` (commit `89076570`, unchanged), `tools.more.branch` (commit `06c2db59`, unchanged), `tools.branch` with `tools.commit` (`87cf192d` before, `67e394c05cbfdd6a3877703a11e116fd57cac946` now).
- `src/hands/parts.json`: nine rows. `hands.main`, `hands.other` (commit `89076570`, unchanged); `hands.beltHook`, `hands.postHook`, `hands.disc`, `hands.idol` (commit `06c2db59`, unchanged); `hands.machete`, `hands.sheath`, `hands.lantern` (commit `87cf192d` before, `67e394c0…` now).
- The ancestor checks, word for word (MEASURED): `git merge-base --is-ancestor 89076570 78735bdfe -> exit 0 (ancestor)`; `git merge-base --is-ancestor 06c2db59 78735bdfe -> exit 0 (ancestor)`; `git merge-base --is-ancestor 87cf192d 78735bdfe -> exit 0 (ancestor)`; and `git merge-base --is-ancestor 37c72567 78735bdfe -> exit 1 (not an ancestor)`. `67e394c05` is a child of `78735bdfe`.
- The first builder's bake head `37c72567` is one commit past `87cf192d` ("Blade, grip and cord: the recipe of trial b5, kept safe, not yet seen in the page"); my bake does not descend from it, so the old branch name cannot simply be moved forward to my commit without a merge of the two. MEASURED.
- A block `tools.kept` is added to `src/hands/model.json`: it names the four sheets that stay round 2's bytes and why.

Two other things said plainly: `ASSETS.md` has two lines added (one for each hand-in, in the form of the lines above them); `tools.py` on the bake branch has two additions (the wick's dome may be worn; a wear layer may name a blend), and `q3.py` is new there (it writes `tools.json` from round 2's by rule, with each number's reason).

## What was to be undone, and what was done

The reader's lines on round 2 of `hands.test`: a mauve cast and flatter metal, rust too orange, the brass under the globe lost, the pitting and the tank's sheen lost, the flame a little too large. Round 2's shapes are kept.

Found first (MEASURED, `hands.test`, preview, 1280 by 720, tick 0, seed 1936): round 1's and round 2's stills have the same tin pixels on the uprights, the tank and the hood; they differ only in the globe, flame, chimney wall, lid and burner dome. So the tin's faults were measured against the approved picture DS L1, not against round 1.

Mean colours of the tin, red over green and blue over green (MEASURED, the same boxes of pixels in each still; rust left out by rule):

| Place | Approved picture | cd121b2a | This head |
|---|---|---|---|
| Upright wall | 1.03 to 1.05, 0.94 to 0.97 | 1.169, 0.998 | 1.044, 0.975 |
| Tank's ring | (as above) | 1.147, 0.979 | 1.037, 0.976 |
| Hood wall | (as above) | 1.111, 0.947 | 1.022, 0.932 |
| Hood's skirt, looking up | (as above) | 1.031, 0.887 | 1.017, 0.956 |
| Lid | 1.02, 1.07 | 1.122, 0.779 | 1.047, 0.977 |

- Metal: one grey for the walls and a tint of their own for the faces that look up (they take the green of the light among the leaves); the tin's value a quarter higher; paler worn edges. Upright's green 65.4 before, 75.4 now, of 255. MEASURED.
- Rust: browner and in smaller, crisper patches. Rust's red over green on the upright 1.22 before, 1.13 now; on the tank's foot 1.42 before, 1.30 now. MEASURED.
- Brass under the globe: the burner's dome is a worn brass again (round 2 made it tin). 1,659 points of brass in `lantern.glb` (1,384 before). MEASURED.
- Pits and sheen: more pits; a band of sheen on the tank's shoulder. Spread of the tin's green on the tank's dome 10.8 before, 20.6 now. MEASURED.
- Flame: 0.86 of round 2's width and height, the same shape about the same middle (box 0.0152 by 0.0223 m; 0.0177 by 0.0259 before). MEASURED.
- Second take: on the first take the lid stood red over green 1.17 in `hands.test` and in the alligator's view, the very mauve to be undone; one number of the bake changed; now 1.047 and 1.058. MEASURED.

## Files

Taken from the bake: `lantern.glb` (3,464,060 bytes; 3,462,936 before), `machete.glb` (1,062,916; same size, bytes differ), `sheath.glb` (605,784; the same bytes as main `8f77a8ff`), `lantern-tin.colour.png`, `rusted-tin.colour.png`, `tool-brass.colour.png`. Kept as round 2's bytes: `machete-steel.colour.png` (held, note n4715; the bake's by-product stays in scratch, unopened), `sheath-leather.colour.png`, `tool-grip-wood.colour.png`, `tool-copper.colour.png`. No row of `config/look.json` changed; no file under `config/`, `tools/`, `kit/` or `tests/` changed. MEASURED.

Hosted bytes under `public/` (`git ls-tree -r -l`, summed; MEASURED): main `8f77a8ff` 533,085,252; `cd121b2a` 533,010,407; this head 533,075,377. Against main: 9,875 fewer. Against `cd121b2a`: 64,970 more.

## Counts by code (MEASURED; no picture drawn on, none opened for it)

`tool-brass.colour.png` (256 by 256; 34,597 texels inside a face):

- against round 2's: 45,734 texels differ, 28,891 inside a face and 16,843 margin fill or ground;
- against main's: 4,867 differ, 2,330 inside a face and 2,537 margin fill or ground.

`machete.glb` against round 2's: only `machete/tool-brass` TANGENT (117 of 462 points), TEXCOORD_0 (462 of 462) and indices differ; no accessor of the steel, wood, copper or leather differs. `sheath.glb` against round 2's: only `sheath/tool-brass` TANGENT (26 of 514), TEXCOORD_0 (514 of 514) and indices; it is byte for byte main's.

`machete-steel.colour.png`, the by-product not handed in: against round 2's 1,793 texels differ (62 inside a face, 1,731 margin fill); against main's 66 (5 and 61). One line for the deputy's point 5: with the burner's dome brass again, the brass faces go back to main's places and the steel's and leather's sheets fall back to main's bytes or near them, so those texels follow the bake's margin fill around moved faces, not a change to the steel.

Other sheets against round 2's: `lantern-tin` 692,094 texels differ (236,881 inside a face); `rusted-tin` 138,583 (105,622); `tool-copper` 0; `sheath-leather` 3,474 (299 inside a face; not taken); `tool-grip-wood` 7,475 (371 inside a face; not taken).

`check-sheets.py` of the bake branch reports one fault, on round 2's own bake and on this one alike, word for word: `"lantern-tin": lantern-tin.colour.png is 1024 by 1024; the record says 1024, tools.json asks 256`. Left as found.

## The judged views: pixels that differ between cd121b2a and this head

Preview, 1280 by 720, each view's own tick, seed 1936; both builds drawn on this machine; boxes are left, top, right, bottom. MEASURED.

| View (tick) | Pixels that differ | Box | By 9 or more of 255 | Where |
|---|---|---|---|---|
| `hands.test` (0) | 55,868 | 241, 128, 1045, 696 | 31,941 | the lantern, and 107 pixels of the brass pin on the machete's grip |
| `landing.test` (600) | 2,080 | 837, 129, 933, 416 | 753 | the lantern hung on the post |
| `alligator.test` (479) | 28,630 | 0, 477, 1148, 719 | 7,861 | the lantern at the frame's lower left (26,339), the lower middle (2,066), 211 at the lower right |

`hands.test`, outside the lantern's own outline (its outline is the flat colour of the lantern in the still drawn with `--diagnostic ids`, 65,726 pixels): 856 pixels differ, all but 107 within two pixels of the outline; the 107 lie in the box 1033, 616, 1045, 627 (the brass pin of the machete's grip), greatest step 20 of 255. Grown by two pixels and by four the count is the same 107.

Round 2's `hands.test` drawn again here has the same bytes as at setup (sha256 `354e3712…d468`); each still of this head was drawn twice across the record-only commits with the same bytes. MEASURED.

## Tests (MEASURED, one file at a time, at this head)

`npx tsc --noEmit -p .` exit 0. `tests/hands`: tin-tint 1 of 1, sheets 1 of 1, flame-row 2 of 2, lid-ring 3 of 3, all-drawn 3 of 3. `src/hands`: tools 18 of 18, draw 4 of 4, light 2 of 2, built 8 of 8, held-up 5 of 5. `tests/tools`: parts 38 of 38, parts-hash 11 of 11. `tests/hands/route-hands` 13 of 13 at the first hand-in (not run again after the second). Not run: the whole suite, the gate, any page test.

## What the builder believes got worse or is still wrong (belief, unless marked)

- The faces that look up (the hood's and the collar's skirts) still stand a little greener than the walls: blue over green 0.92 to 0.96 against 0.975 on the upright. MEASURED.
- The sheen on the tank's dome is a speckled band; it may read as grit or noise rather than a sheen.
- The brass dome under the flame is dark and small in the frame; a reader may still not see brass there.
- The collar under the hood is darker than before (green 60.7 before, 51.3 now, MEASURED) and stands red over green 1.14: the soot there is warmer than the walls.
- In the alligator's view the lid now reads a cool slate in a brown frame, where it read olive before.
- The brass pin on the machete's grip is a little duller than round 2's (it is near main's again).
- The lantern hung on the post in `landing.test` is small in the frame; the change there is slight and may read as nothing.

## The pictures

Six single stills in `singles/`, JPG at quality 92, 1280 by 720, preview, each view's own tick, seed 1936, unmarked, under neutral names. Which is which is told to the deputy alone.
