# The join of step 1 over far's flag head (note n3668)

Written 9:41 PM MT, Dec 9. Nothing here is offered for a batch; the register is not rewritten; no site was built, no
page test run, no picture drawn or opened. T5 stays text. Each line says MEASURED, STATED or UNKNOWN.

## 1. The branch and its commits (MEASURED, git ls-remote and git log)

- agent/core-built-water, head d60704efb164295df9442d22ac61359baff7d0a2.
- d60704efb: the comment of Way 1, a commit of its own. src/core/look-hook.ts 70 and 71, two comment lines on
  surfaceOf: "The answer is asked of a picture whose eyes stand where the sheet's own part of the world is drawn:
  outside for an outdoor sheet, in its room for a room's." No line of code, no test line.
- 1f7e14888af1e18358b00ef7f1eb0ee0ff2c8169: the merge. Its two parents:
  ba8c673caffa768b8e7de8a93d781126ef86a4cc (step 1, agent/core-built-water before the join) and
  d35e6bca9fc9a70ef19def275b2a0bca82698b58 (agent/scenes-far-flag, the base named in n3668).
- A merge, no rebase; nothing else rides on it: not the three lines of look's record, not way (3).

## 2. Files the merge settled by hand, with their lines on the head (MEASURED)

Four files; in each, both sides are kept whole. Every other file came by git alone.

- src/core/draw.ts 418 to 443: step 1's WaterSheet (419), waterSheetsOf (422) and builtWaterOf (430), then the
  flag's flaggedOf (441). No line of either side is changed.
- src/core/standins.ts 10, the import of draw.ts: flaggedOf and type BuiltModel (the flag's) beside type BuiltWater
  (step 1's). 979 to 1003, partsOfList: the row holds pieces, models, flaggedModels, sheets and ball; the loop
  takes a stand-in, a model and a built sheet (990), counts a sheet (993) and a flagged model (996); the comment
  holds both sides' sentences.
- src/core/draw.test.ts 6, the import; step 1's case T1 at 125 to 170, then the flag's case of a flagged model at
  172 to 183.
- tests/core/standins.test.ts 6, the import; T2 at 179 to 209, T4 at 211 to 252, then the flag's case at 254 to
  293; T3 at 512. Line 222 is the one line changed past keeping both sides (section 3).
- By git alone, in my own files: src/core/standins.ts 437, 917 and 1010 read flaggedOf where step 1's head read
  standInsOf (the flag's mend); src/core/models.ts, three lines of the flag's.

## 3. Existing test lines that move, before and after (MEASURED, git diff against each parent)

Named to the deputy by mail at 9:34 PM MT, before the merge was committed (n3648).

By hand, three:
- src/core/draw.test.ts 6. Step 1 had: builtWaterOf, faultsOf, NO_TURN, standInsOf, turnAboutY, waterSheetsOf and
  the four types. The base had: faultsOf, flaggedOf, NO_TURN, standInsOf, turnAboutY and the four types. Now:
  builtWaterOf, faultsOf, flaggedOf, NO_TURN, standInsOf, turnAboutY, waterSheetsOf and the four types.
- tests/core/standins.test.ts 6 (step 1's line 5). Step 1 had: builtWaterOf, faultsOf, NO_TURN, standInsOf, type
  PlanPoint, type StandIn, type StandInShape, type WaterMark. The base had the same without builtWaterOf and with
  type BuiltModel. Now: both builtWaterOf and type BuiltModel.
- tests/core/standins.test.ts 222 (step 1's line 220), T4's expected row. Before:
  expect(was).toEqual({ part: pool.part, unit: pool.unit, pieces: 1, models: 0, sheets: 0, ball: was.ball });
  After:
  expect(was).toEqual({ part: pool.part, unit: pool.unit, pieces: 1, models: 0, flaggedModels: 0, sheets: 0, ball: was.ball });
  Why: the row of partsOfList holds both fields on the joined head.

Against the base (d35e6bca9), no other existing line of the two files changes: each has one line taken out (its
line 6) and the rest put in (47 lines in draw.test.ts, 108 in tests/core/standins.test.ts).

Against step 1's head, by git alone and as they stand on the base (the flag's own lines, read by the deputy in
057efa0db): src/core/draw.test.ts 84 (standIn: true became standIn: 'yes') and 96 ('thing 6 (small.idol): it is
a built model and carries the flag of a stand-in' became 'thing 6 (small.idol): it is a built model and its flag
is neither true nor false'); tests/core/standins.test.ts 3 (a new import of Group), 8 (a new import of type
ModelsDrawer) and 9 (the import of standins.ts gains modelTintOf).

Step 1's cases shift by number alone: T1 stays at 125; T2 177 to 179; T4 209 to 211; T3 469 to 512.

## 4. Counts on the joined head (MEASURED, vitest on the two files alone)

- src/core/draw.test.ts 11 of 11; tests/core/standins.test.ts 27 of 27; 38 of 38. Run on the settled tree before
  the commit and again on d60704efb. (Step 1's head: 10 and 26. The base: 10 and 24.)
- The four broken copies, each made anew on the joined sources, run once, then the source put back and compared
  equal to the head's. Outputs: out/work/red-green/J-red-T1.txt to J-red-T4.txt (not tracked).
  - T1 (standInsOf also takes a built sheet): 2 red of 38. src/core/draw.test.ts 139, and
    tests/core/standins.test.ts 519 (T3's line on standInsOf).
  - T2 (the line that answers a built sheet in standins taken out, src/core/standins.ts 645): 1 red of 38, at
    tests/core/standins.test.ts 194.
  - T3 (the drawer keeps no shape for a built sheet, src/core/standins.ts 306): 3 red of 38, at
    tests/core/standins.test.ts 529, and T2 at 201 and T4 at 223.
  - T4 (partsOfList leaves the kind out, src/core/standins.ts 990): 1 red of 38, at tests/core/standins.test.ts
    223.
- Two lines that read against each other, and why. On step 1's head T1's broken copy was red at three lines (139,
  and tests/core/standins.test.ts 226 and 476); on the joined head it is red at two. The line that fell is T4's
  "expect(world.describe().standInParts).not.toContain(pool.part)", now 228: on the joined head the drawer counts
  its stand-in parts by flaggedOf (src/core/standins.ts 437, 917, 1010), no longer by standInsOf, so a broken
  standInsOf does not reach it. A fifth broken copy, extra and outside the four: flaggedOf also takes a built
  sheet; 1 red of 38, at tests/core/standins.test.ts 228 (J-red-T1b.txt). So the line still holds what it held.

## 5. tsc (MEASURED on my thin tree; a whole tree UNKNOWN by me)

- npx tsc --noEmit -p tsconfig.json: rc 1, 17 errors, each TS2307 for a JSON file under public/ that my thin
  tree does not hold; all 17 lie in src/scenes/. None in src/core/, src/capture/ or tests/.
- Step 1's paper said 18. The one that fell: src/scenes/causeway/draw.ts 21; the merge wrote
  public/models/boardwalk/causeway.models.json into my tree, so that import is found now.
- On a whole tree I did not run it (the disk, section 6). STATED by the deputy for the base: rc 0.

## 6. The parts check: what it reads (MEASURED; the register is not rewritten)

- The command itself in my thin tree, node tools/parts.mjs --check: rc 1, 329 faults. 327 of them say "its file
  is not in the repo" (my tree lacks public/), 2 say "a record is missing" (my tree lacks the tracked out/). That
  reading is my tree's, not the head's. It wrote its own record under out/work/parts alone.
- A whole tree was not made: public/ is 500 MB and the tracked out/ 143 MB in the head; the disk read 1,279 MB
  free, so it would stand near 636 MB, by the floor of 600 MB.
- So the check's own gathering (readParts of tools/lib/parts-run.mjs, gatherParts of tools/lib/parts-core.mjs,
  unchanged) was run with a reader that takes every file from the head's tree as git holds it (a scratch file,
  out/work/scratch/J-parts-from-git.mjs, not tracked; 1,317 files summed, 66 seconds). It reads: 0 faults, no
  unit waiting, 27 stand-in, 318 built, 0 fallback, 2 ended; the register in the tree does NOT read as the lists
  give it. 82 part rows differ, each in its files alone, for the stale sums of four files and no other:
  src/scenes/escape/made.ts (5 rows), src/scenes/gate/stone.ts (21), src/scenes/flooded/made.ts (31),
  src/scenes/sideroom/made.ts (25). None is mine; no file of the join's own is in a part's sums.
- STATED, not MEASURED: that the command reads rc 1 with those four alone on a whole tree. My reading is the
  same gathering through another reader; it agrees with what n3668 foretold.

## 7. Found: the base does not hold my flag head (MEASURED)

- agent/core-model-flag 1937a260bf1d069eddd354834222bc66adcbc917 is no ancestor of d35e6bca9 (git merge-base
  --is-ancestor: no); 057efa0db and main 8b2bb151c are. So the joined head lacks the one line of
  src/capture/interface.ts (487 on 1937a260: a stand-in where a piece or a flagged model is drawn) and the page
  test's lines laid as text.
- Two lines that read against each other: n3648 item 1, "I join the two and run the whole suite on the joined
  head", and n3668, whose base holds far's flags and main but not 1937a260, with "Nothing else rides on the
  join". I did as n3668 says and merged the base alone.
- Offered, not done: on the deputy's word, one more merge of 1937a260 into agent/core-built-water. Tried in
  memory alone (git merge-tree, nothing written to a branch): it joins without a clash and changes two files,
  src/capture/interface.ts (5 lines) and tests/core/page.test.mjs (12 lines).

## 8. Not done, and why

- The whole npm test, any page test, a site: not run (n3668 point 5; n3594).
- The three lines for look's record and way (3): not laid, nothing more written (n3668 point 4).
- No row of parts/PARTS.json, nothing under world/, sound/, references/, config/ or kit/ changed by me; what the
  merge brought there is the base's own.
