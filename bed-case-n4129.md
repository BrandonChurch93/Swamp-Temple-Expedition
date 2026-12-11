# The bed's case in tests/scenes/hero-waters.test.ts, on the terms of n4129 and the ruling in n4135 (Dec 11, 2026)

Hero. It changes what a test proves; the lead ruled YES on it at 7:22 AM MT (ASK 22, the deputy's note n4135):
the test batch first, then the bed with main merged in. Nothing lands but on the lead's word; nothing here is
marked complete. No page was run, no picture opened, no draw made.

## What stands where

- The case's branch: `agent/hero-bed-case`, head `95341ef7f6e7ad27ecdad5a85ab7a7dc2444d2d7`: the one commit
  `dc97e14f8` (made on main `ad22a5e4e`) with main `d12e29ab7` (batch 119) merged in, never rebased. Against main
  `d12e29ab7` it differs in one file: `tests/scenes/hero-waters.test.ts`, 36 lines in, 5 out. No file under `src/`.
- The take's branch: `agent/hero-bed-take`, head `cd584184e18fc568cffe1831c64b9a984e018549`: main `d12e29ab7`
  (batch 119; main had moved on from ad22a5e4e when I fetched) merged into `134793ebd`, never rebased.
  `npm run parts` after the merge: rc 0, "Written: parts/PARTS.json (unchanged)"; `npm run parts -- --check`:
  rc 0, "hash  passes        causeway.bed-beside-the-causeway: 1 of its 1 made file(s) new or changed since the
  sums kept of its stand-in", "parts: 9 stand-in, 337 built, 0 fallback, 2 ended". The case is NOT on this branch:
  by itself it still has the one red at the standing line until the case lands on main and main is merged again.
- A scratch merge of the two (`56bcec707`, local, detached, never pushed) carried the runs named below as
  "the take with the case". The bed's row leaves the waiting set only when the bed lands: on the case's branch
  the row waits, live.

## How the case reads now

- While the bed's row waits (as on main today), the case keeps it: the live drawing is held, as before.
- Where it does not wait (as on the take), the case first holds that the live drawing carries no flag, then makes
  its specimen: the room's rows copied in memory with the bed's own row turned back to waiting, the module of
  rows stood in by that copy for one drawing (vitest's module stand-in, given back in a `finally`), and the
  causeway drawn anew by the same functions as a live row: `drawn` of tests/scenes/checks.ts, the unit's drawing,
  `bed` and `readsStandIn` of src/scenes/causeway/sample/head.ts. No skip and no second path: the five expectations
  that followed are the same five lines, run on the live thing or on the specimen.
- No file of rows is written: the case holds that `src/scenes/causeway/parts.json` and `parts/PARTS.json` keep
  their bytes across it.

One reading of mine, named: term 1 says "a live row waits in the room". This case reads one part only, the bed, the
causeway's one part whose made file is drawn under its row's word (`readsStandIn` is called in one place of the
room's code). So "a live row waits" is read here as "the bed's row waits", and the specimen is the bed's own row.
Should another row of the causeway wait one day while the bed reads built, this case would still make its
specimen of the bed's row. STATED, for the lead to rule.

## The terms

1. Met as read above. MEASURED by the runs below.
2. Every negative of today stays with the same expectation: MEASURED by text. The file had 31 `expect(` lines and
   has 34; all 31 stand word for word (among them the heart's `expect(thing.standIn).toBe(false);` and the bed's
   `expect(thing.standIn).toBe(true);`, which moved from line 89 to line 120 unchanged); 3 are new:
   `expect(row, part).toBeDefined();`, `expect(live.map((t) => t.standIn)).toEqual([false]);` (only where the
   row does not wait) and `expect(rowFiles.map((file) => readFileSync(file, 'utf8'))).toEqual(bytes);`.
   7 `it(` before and 7 after (10 cases run, with the heart's three twice); no title changed.
3. Red and green, each a raw log with WHO, HEAD, COMMAND, RC in `bed-case-n4129/`:
   On the case's branch, head `95341ef7f` (command: `node_modules/.bin/vitest run tests/scenes/hero-waters.test.ts`):
   - `green-as-it-stands.log`: the tree as it stands, the bed's row waits live: rc 0, 10 of 10.
   - `red-row-waits-flag-broken.log` (+ `.diff`): scratch, `standIn: readsStandIn(...)` of `bed` in head.ts set to
     `standIn: false`: rc 1, 1 failed of 10, `expected false to be true` at hero-waters.test.ts:120.
   - `green-no-row-waits.log` (+ `.diff`): scratch, the bed's row set to built in src/scenes/causeway/parts.json so
     that no row of the causeway waits: rc 0, 10 of 10 (the specimen's path).
   - `red-no-row-waits-flag-broken.log` (+ `.diff`): both scratch edits together: rc 1, 1 failed of 10, the same
     line 120 (the specimen's path guards the same check).
   - One more scratch, not kept as a log (run once at 7:11 AM on `ad22a5e4e` + the case, before the commit): row
     built and the flag always true: rc 1, `expected [ true ] to deeply equal [ false ]` at line 114.
   Every scratch edit was undone by `git checkout -- src`; the tree read clean after each.
   On the take with the case (scratch merge `56bcec707`, the bed truly built by its script, no row of the causeway
   waits):
   - `green-take-and-case.log`: hero-waters.test.ts and src/scenes/causeway/sample/bed.test.ts: rc 0, 15 of 15.
   - `red-take-and-case-flag-broken.log` (+ `.diff`): the flag broken as above: rc 1, 1 failed, line 120.
   The lists:
   - `quick-case.log`: the quick list whole on the case's branch, head `95341ef7f` (297 files of
     `tests/QUICK-SET.txt`, 263 s): rc 0, 297 of 297 files, 2,838 cases passed, 1 expected fail, 2 skipped, 0 failed.
     (An earlier whole run on `dc97e14f8`, before main was merged in, read 297 of 297 files and 2,835 passed; its
     log was written over by this one and is not handed in.)
   - `quick-take-and-case.log`: the quick list whole on the take with the case (scratch `56bcec707`, 258 s): rc 0,
     297 of 297 files, 2,838 passed, 1 expected fail, 2 skipped, 0 failed. The one red of mail142 is gone there.
   - The slow guards of the take's changed files, each alone on the same scratch, rc 0: `slow-head.log` 48 of 48,
     `slow-fallen.log` 18 of 18, `slow-whole-take-draws.log` 3 of 3, `slow-near-held.log` 3 of 3,
     `slow-ending.log` 9 of 9. Chosen as in bed-take-n4119.md, by a search of text (STATED).
   - `tsc.log` (the case's branch) and `tsc-take-and-case.log`: rc 0.
   - The case's file is named in `tests/QUICK-SET.txt` and in no slow list (MEASURED by a search of text).
   - `tests/core/page.test.mjs`: the case's batch changes no file the page loads; the take does. Not run on my
     machine (barred); the deputy's word is that it runs at engine's.
   - No file of the quick list was seen to start a browser by a search of text; UNKNOWN beyond that search.
   Free disk, sampled every 5 s through all of it (`free-disk-samples.txt`): least 432 MB, 466 MB at the end.
4. Own batch before the take, test files only: one commit, one test file. No case removed, no expect line dropped.

## Every changed line, before and after

`git diff -U0 ad22a5e4e dc97e14f8 -- tests/scenes/hero-waters.test.ts` (lines with `-` are before, `+` after):

```diff
diff --git a/tests/scenes/hero-waters.test.ts b/tests/scenes/hero-waters.test.ts
index d54e25b5a..7f05f4ce4 100644
--- a/tests/scenes/hero-waters.test.ts
+++ b/tests/scenes/hero-waters.test.ts
@@ -3 +3,3 @@
-// The bed's row stays stand-in; the heart's two waters are handed in as built sheets (the lead's ruling of Dec 10,
+// The bed's row is held as a row that waits: live while it waits, and where it does not, on a copy in memory of
+// the room's rows with the bed's row turned back to waiting (the deputy's note n4129 of Dec 11, 2026), drawn by the
+// same functions; no file of rows is written. The heart's two waters are handed in as built sheets (the lead's ruling of Dec 10,
@@ -6,2 +8,2 @@
-import { existsSync } from 'node:fs';
-import { describe, expect, it } from 'vitest';
+import { existsSync, readFileSync } from 'node:fs';
+import { describe, expect, it, vi } from 'vitest';
@@ -12,0 +15 @@ import { drawn, farFrom, lastStateOf, pathFaults, pathOf, SEED, sources, stateIn
+import rows from '../../src/scenes/causeway/parts.json';
@@ -82,0 +86,19 @@ describe('the causeway: Bed beside the causeway', () => {
+  // the word of a row that waits, as the scene's code reads it: the first state of tools.parts.madeBy in the config
+  const waits = Object.keys((sources.config.tools as unknown as { parts: { madeBy: Record<string, string[]> } }).parts.madeBy)[0];
+  const rowFiles = ['src/scenes/causeway/parts.json', 'parts/PARTS.json'];
+  // The specimen: the room's rows copied in memory with the bed's own row turned back to waiting, and the causeway
+  // drawn anew over that copy by the same functions that draw a live row (checks.ts `drawn`, the unit's drawing,
+  // `bed`, `readsStandIn`). The module of rows is stood in for this one drawing and given back; no file is written.
+  const specimenOf = async (): Promise<Thing[]> => {
+    const copy = { ...rows, parts: rows.parts.map((row) => (row.id === part ? { ...row, state: waits } : row)) };
+    vi.resetModules();
+    vi.doMock('../../src/scenes/causeway/parts.json', () => ({ ...copy, default: copy }));
+    try {
+      const fresh = await import('./checks.ts');
+      const { makeState: stateOf } = await import('../../src/walk/state.ts');
+      return (fresh.drawn('causeway', stateOf(fresh.world, fresh.SEED, 'causeway')) as unknown as Thing[]).filter((t) => t.part === part);
+    } finally {
+      vi.doUnmock('../../src/scenes/causeway/parts.json');
+      vi.resetModules();
+    }
+  };
@@ -84,2 +106,11 @@ describe('the causeway: Bed beside the causeway', () => {
-  it('stands in the drawing once, the made file as a recorded stand-in at the base of the layout box', () => {
-    const things = thingsOf('causeway', name);
+  it('stands in the drawing once, the made file as a recorded stand-in at the base of the layout box', async () => {
+    const row = rows.parts.find((r) => r.id === part);
+    expect(row, part).toBeDefined();
+    const bytes = rowFiles.map((file) => readFileSync(file, 'utf8'));
+    const live = thingsOf('causeway', name);
+    // While the bed's row waits, the case keeps it: the live drawing is held. Where it does not wait, the live
+    // drawing carries no flag, and the case holds its specimen in the live drawing's place.
+    const rowWaits = row!.state === waits;
+    if (!rowWaits) expect(live.map((t) => t.standIn)).toEqual([false]);
+    const things = rowWaits ? live : await specimenOf();
+    expect(rowFiles.map((file) => readFileSync(file, 'utf8'))).toEqual(bytes);
```
