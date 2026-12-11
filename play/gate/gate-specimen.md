# The gate's test batch of n4126: a live waiting row kept, a specimen in memory only where none waits

Branch `agent/scenes-near-gate-specimen`, head bbb1be7b530e931f8348a5b980d21d32af86e72c: the batch's one commit 9b4408e0cef3d1f5fa26c21e126a8e10f19f5ef8 on main ad22a5e4efe84fdc594cdce0f0360d6d970a34e8, then main's head d12e29ab70e23f75a2f875cca5e13ded470e19d0 (batch 119) merged in, never rebased; main's six files of that step touch nothing of the gate. Against main's head the branch differs in the two test files alone. Test files only: `src/scenes/gate/stone.test.ts` (18 lines in, 6 out) and `src/scenes/gate/gate.test.ts` (26 lines in, 0 out). No case removed, no case added, no title changed. `gate.test.ts` line 40 (`wordWaits` naming the door) is not changed. No file of `src/` other than the two test files, no config, no register row, no picture. All below MEASURED unless marked.

## What stopped the room's last stand-in from turning

- `stone.test.ts`, the case "calls a flag that does not match its row a fault, both ways…": old lines 310 to 312 found a handed-in file whose row waits and held `expect(flagged).toBeDefined()`. With no waiting row of the gate that line is red: raw `raw-old-none-waits.log` (the old two test files on a scratch copy where the door's row reads built: 1 failed, `stone.test.ts:312:21`, "expected undefined to be defined").
- `gate.test.ts`, the case "lists in parts.json every part it draws…": lines 123 to 130 (the branch `files.length && wordWaits.has(row.id)`) hold a waiting row with drawn made files to: no whole stand-in beside it, its drawn files named, its state no built state (old line 129), no script (old line 130). When line 40 names no row (the batch of the door's take), that branch runs for no row and the two negatives of lines 129 and 130 would be held by nothing. That is what "needs it" there.

## What the change does

- `stone.test.ts` (the one case): `live` is the first handed-in file whose row waits in the register. Where there is one, the list is the register itself (`list === rows`) and the case runs as before. Where there is none, `turned` is the first handed-in file whose row reads built, and `list` is a copy of the register's rows in memory with that one row's state set to the waiting word; the register file is not written. In both worlds every file's flag is read from `list` by `readsStandIn`, the function `stoneOf` reads it by on the page (`shown`), and the same three checks run on `shown` and `list`: no fault as shown; the flag put on a file of a built row is a fault; the flag taken off the file of the waiting row is a fault. Added beside them: `stoneOf`'s own flags equal `readsStandIn` on the register, file for file (so the specimen's path is the page's); the copy is made only where no handed-in row waits; the flagged file is the live row's, or the turned row's where none is live. The two checks on the page's own files against the register (at rest and at every state of the route) stand unchanged.
- `gate.test.ts` (the one case): the four checks of the loop's first branch are also written as a function, `waitingFaults(row, files)`, which gives the faults as a list. The four expect lines of the branch stay as they are, and the live row is run through the function beside them (one new line in the branch). After the loop: `live` is the first row that `wordWaits` names and that has drawn made files; where there is none, the specimen is the first built row of the gate with drawn made files and a script, copied in memory with the waiting word, the waiting maker and no script; the register file is not written. Live row or specimen, it goes through the same function: no fault as it stands; called built: one fault; given a script: one fault; its drawn files not named: one fault a file.
- The negatives of today, each with the same expectation: a waiting row called built on no word (line 129 for a live row; the function for both); a waiting row given a script (line 130 for a live row; the function for both); the flag on a drawn file of a built row and none on a waiting one (`stone.test.ts`, the two last lines of the case, now on `shown` and `list`, which are the page's files and the register where a live row waits). A row without its table path: no line of these two cases holds that; nothing of it was touched (`stone.test.ts` holds each file to the tables elsewhere, unchanged).

## The raws of term 3 (folder `play/gate/` of this branch)

Each raw begins with WHO, HEAD, the variant, the scratch copy's difference from the branch's tree, COMMAND, and ends with RC. The scratch copy is `/dev/shm/near-gate-scratch` (a `git archive` of the head without `references`, `out`, `planning`; `references` linked for the config's startup check; `node_modules` linked). It is on the memory disk, lands nowhere, and its edits are written by `variant.py`, run by `variants.sh`. The raws here were run on the merged head bbb1be7b5 (the copy brought to it file for file); the same seven on 9b4408e0c before the merge gave the same RC, counts and fault lines (kept in my scratch, not pushed). The line of `raw-old-none-waits.log` that names main ad22a5e4e reads the two test files from main's head, where they are the same bytes.

| Case | Raw | What the copy changes | RC | Count line | First fault of the changed case |
|---|---|---|---|---|---|
| both | `raw-green-as-stands.log` | nothing: the branch's tree (the door waits) | 0 | Tests  25 passed (25) | none |
| both | `raw-none-waits.log` | the door's row reads built by a script; line 40 names no row | 0 | Tests  25 passed (25) | none |
| stone | `raw-stands-stone-broken.log` | `readsStandIn` of `stone.ts` never says stand-in (the door waits) | 1 | Tests  4 failed, 21 passed (25) | `stone.test.ts:326:32` expected [ 'gate.round-stone-door' ] to deeply equal [] |
| stone | `raw-none-stone-broken.log` | no row waits, and `readsStandIn` never says stand-in | 1 | Tests  2 failed, 23 passed (25) | `stone.test.ts:330:37` expected [ 'gate.door-jamb-left' ] to deeply equal [] |
| gate | `raw-stands-gate-script.log` | the waiting door's row is given a script | 1 | Tests  1 failed, 24 passed (25) | `gate.test.ts:138:43` gate.round-stone-door: expected { …(3) } to be undefined |
| gate | `raw-none-gate-broken.log` | no row waits, and the function no longer sees a script on a waiting row | 1 | Tests  1 failed, 24 passed (25) | `gate.test.ts:171:121` expected [] to deeply equal [ Array(1) ] |
| stone, before the change | `raw-old-none-waits.log` | the two test files as on main; the door's row reads built; line 40 names no row | 1 | Tests  1 failed, 24 passed (25) | `stone.test.ts:312:21` expected undefined to be defined |

- In `raw-stands-stone-broken.log` three more cases are red with it, none changed by this batch: `stone.test.ts` "is drawn at every state of the route…" (216:33) and "flags each handed-in file…" (284:55), `gate.test.ts` "draws every thing of its area…" (82:164). In `raw-none-stone-broken.log` the other red is `stone.test.ts` "flags each handed-in file…" (301:170), unchanged by this batch: its own turned copies were there before.
- The specimen where no row waits: `gate.door-jamb-left` in `stone.test.ts` (the first handed-in file of a built row), and the first built row with drawn files and a script in `gate.test.ts`.
- What the reds prove and do not: with a live waiting row a fault in the register or in the page's function is caught as before. Where no row waits the specimen catches a fault in the function that reads the word (`readsStandIn`), and the negatives catch a check that has stopped seeing a script; a fault in a register row cannot be shown there, since no row of the register waits.

## What was run on the head bbb1be7b5 (raws in the same folder)

| Command | Raw | RC | Count |
|---|---|---|---|
| `npx tsc --noEmit -p .` | `raw-checks.log` | 0 | no line of output |
| `node tools/parts.mjs --check` | `raw-checks.log` | 0 | 10 stand-in, 336 built, 0 fallback, 2 ended; the register on disk reads as the lists give it |
| `npm test -- src/scenes/gate/stone.test.ts src/scenes/gate/gate.test.ts` | `raw-green-as-stands.log` | 0 | Test Files 2 passed (2); Tests 25 passed (25) |
| `npm run build -- --mode working` (once, so that no case reads a stale built page) | `raw-quick-build.log` | 0 | free disk 561 MB before and after |
| `npm test -- <the 297 files of tests/QUICK-SET.txt, in its order>` (the quick list whole, `tests/tools` in it) | `raw-quick.log` | 0 | Test Files 297 passed (297); Tests 2838 passed, 1 expected fail, 2 skipped (2841); 272 s; least free disk 420 MB |

- The one expected fail and the two skipped are the tree's own, not of this batch (the two skipped stand in `tests/tools/audiomap.test.mjs`); the same run on 9b4408e0c before the merge gave 297 files and 2835 passed, 1 expected fail, 2 skipped, in 274 s.
- `tests/core/page.test.mjs` was not run (n4013: not on this machine). This batch touches no file the page loads.
- No row's state is changed, no config number is new, no slow file is added: the two files stand in the quick list as before.

## Every changed line, before and after

`git diff -U0 ad22a5e4e 9b4408e0c`, whole (the same lines as `git diff -U0 d12e29ab7 bbb1be7b5`) (a line with `-` is the line before, with `+` the line after; `@@ -a,b +c,d @@` gives the old and the new line numbers):

```diff
diff --git a/src/scenes/gate/gate.test.ts b/src/scenes/gate/gate.test.ts
index 28a618a32..7c092eb1b 100644
--- a/src/scenes/gate/gate.test.ts
+++ b/src/scenes/gate/gate.test.ts
@@ -112,0 +113,8 @@ describe('the gate', () => {
+    /** The faults of a row whose made files are drawn while its word waits: what the loop's first branch holds, as a list, for a live row and for a specimen alike. */
+    const waitingFaults = (row: PartsRow, files: readonly string[]): string[] => [
+      ...(wholeStandIns.has(row.id) ? [`${row.id} is a model and a stand-in`] : []),
+      ...files.filter((f) => !row.madeOf.files.includes(f)).map((f) => `${row.id} does not name ${f}`),
+      ...(builtStates.includes(row.state) ? [`${row.id} is called ${row.state} on no word`] : []),
+      ...(row.madeOf.script !== undefined ? [`${row.id} is given a script`] : []),
+    ];
+    const filesOf = (id: string): string[] => [...new Set(models.filter((m) => m.part === id).map((m) => m.file))];
@@ -130,0 +139 @@ describe('the gate', () => {
+        expect(waitingFaults(row, files), row.id).toEqual([]);
@@ -147,0 +157,17 @@ describe('the gate', () => {
+    // While a live row of this room waits with its made files drawn, the case keeps it. Only where none waits does it make its specimen: a built row of this room
+    // turned back to waiting on a copy in memory, never in the register file, and held by the same function as a live row (the lead's word of Dec 11, 2026,
+    // 6:42 AM MT, term 1): no skip, no second path. And the negatives stay (term 2): a waiting row called built on no word, a waiting row given a script,
+    // a waiting row that does not name a file the page draws for it.
+    const waits = Object.keys(partsOf.madeBy)[0];
+    const live = partsFile.parts.find((row) => wordWaits.has(row.id) && filesOf(row.id).length > 0);
+    const turned = partsFile.parts.find((row) => !wordWaits.has(row.id) && filesOf(row.id).length > 0 && builtStates.includes(row.state) && row.madeOf.script !== undefined)!;
+    expect(turned).toBeDefined();
+    const specimen: PartsRow = live ?? { ...turned, state: waits, madeOf: { by: partsOf.madeBy[waits][0], files: turned.madeOf.files } };
+    const specimenFiles = filesOf(specimen.id);
+    expect(partsFile.parts.includes(specimen)).toBe(live !== undefined);
+    expect(specimenFiles.length).toBeGreaterThan(0);
+    expect([specimen.state, partsOf.madeBy[specimen.state].includes(specimen.madeOf.by)], specimen.id).toEqual([waits, true]);
+    expect(waitingFaults(specimen, specimenFiles), specimen.id).toEqual([]);
+    expect(waitingFaults({ ...specimen, state: turned.state }, specimenFiles)).toEqual([`${specimen.id} is called ${turned.state} on no word`]);
+    expect(waitingFaults({ ...specimen, madeOf: { ...specimen.madeOf, script: turned.madeOf.script } }, specimenFiles)).toEqual([`${specimen.id} is given a script`]);
+    expect(waitingFaults({ ...specimen, madeOf: { ...specimen.madeOf, files: specimen.madeOf.files.filter((f) => !specimenFiles.includes(f)) } }, specimenFiles)).toEqual(specimenFiles.map((f) => `${specimen.id} does not name ${f}`));
diff --git a/src/scenes/gate/stone.test.ts b/src/scenes/gate/stone.test.ts
index 2dc0a718c..6c3291dbf 100644
--- a/src/scenes/gate/stone.test.ts
+++ b/src/scenes/gate/stone.test.ts
@@ -307 +307 @@ describe('the made stone of the gate', () => {
-    const flagFaults = (models: readonly BuiltModel[]): string[] => models.filter((m) => m.standIn !== rows.parts.some((row) => row.id === m.part && row.state === waits)).map((m) => m.part);
+    const flagFaults = (models: readonly BuiltModel[], list: { parts: readonly { id: string; state: string }[] } = rows): string[] => models.filter((m) => m.standIn !== list.parts.some((row) => row.id === m.part && row.state === waits)).map((m) => m.part);
@@ -309,3 +309,13 @@ describe('the made stone of the gate', () => {
-    const stateOf = (part: string): string | undefined => rows.parts.find((row) => row.id === part)?.state;
-    const flagged = models.find((m) => stateOf(m.part) === waits)!;
-    const plain = models.find((m) => stateOf(m.part) === built)!;
+    const stateOf = (part: string, list: { parts: readonly { id: string; state: string }[] } = rows): string | undefined => list.parts.find((row) => row.id === part)?.state;
+    // While a live row of this room waits, the case keeps it. Only where none waits does it make its specimen: a built row of this room turned back to
+    // waiting on a copy in memory, never in the register file (the lead's word of Dec 11, 2026, 6:42 AM MT, term 1). Live row or specimen, the flag of
+    // each file is read by the function the page reads it by (readsStandIn), from the list the row stands in: no skip, no second path.
+    const live = models.find((m) => stateOf(m.part) === waits);
+    const turned = live ? undefined : models.find((m) => stateOf(m.part) === built);
+    const list = turned ? { parts: rows.parts.map((row) => (row.id === turned.part ? { ...row, state: waits } : row)) } : rows;
+    const shown = models.map((m) => ({ ...m, standIn: readsStandIn(m.part, list) }));
+    // The register file itself is never the copy, and where a live row waits what is shown is the page's own files, flag for flag.
+    expect(models.map((m) => ({ ...m, standIn: readsStandIn(m.part, rows) }))).toEqual(models);
+    expect(live === undefined ? list !== rows && rows.parts.every((row) => row.state !== waits || !models.some((m) => m.part === row.id)) : list === rows).toBe(true);
+    const flagged = shown.find((m) => stateOf(m.part, list) === waits)!;
+    const plain = shown.find((m) => stateOf(m.part, list) === built)!;
@@ -313,0 +324 @@ describe('the made stone of the gate', () => {
+    expect(flagged.part).toBe((live ?? turned)!.part);
@@ -319,2 +330,3 @@ describe('the made stone of the gate', () => {
-    expect(flagFaults(models.map((m) => (m === plain ? { ...plain, standIn: true } : m)))).toEqual([plain.part]);
-    expect(flagFaults(models.map((m) => (m === flagged ? { ...flagged, standIn: false } : m)))).toEqual([flagged.part]);
+    expect(flagFaults(shown, list)).toEqual([]);
+    expect(flagFaults(shown.map((m) => (m === plain ? { ...plain, standIn: true } : m)), list)).toEqual([plain.part]);
+    expect(flagFaults(shown.map((m) => (m === flagged ? { ...flagged, standIn: false } : m)), list)).toEqual([flagged.part]);
```
