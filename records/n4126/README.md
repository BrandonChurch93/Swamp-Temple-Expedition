# n4126, part (b): the test batch of the flooded room and the side room

Written by far (the agent scenes_far_builder) at 7:15 AM MT, Dec 11, 2026. Nothing here is judged by eye; nothing is called finished.

- Branch: `agent/scenes-far-specimen`, head `266fc5ce46e4c5f552229a92af1d326bbb8e5bbb`, one commit off main `ad22a5e4efe84fdc594cdce0f0360d6d970a34e8`. TEST FILES ONLY.
- Files touched (MEASURED, git numstat): `src/scenes/sideroom/made.test.ts` 42 lines in, 8 out; `src/scenes/flooded/made.test.ts` 53 lines in, 11 out. No other file.
- Raw logs: the proof branch `agent/scenes-far-proof` da06086f3, folder `n4126/` (each run: `<name>.who.txt` with WHO, HEAD, COMMAND, RC and the times; `<name>.raw.log`).

## What changed, in words

1. The specimen (both rooms, two cases each: "a waiting row called built on no word, given a script…" and "calls a flag that does not match its row a fault, both ways"). On main these cases read the first row of the room that waits and names a made file; with no such row they fail. Now: `heldRows(rows)` gives the live rows while one such row waits (MEASURED: the tree as it stands takes this way in both rooms). Only where none waits does it give a copy in memory in which the first built row that names a made file is turned back to waiting; the register file is not written. `roomOver(held)` gives the room's own `draw` and `madeFaults`: the live modules while a live row waits, else the same two files (`draw.ts`, `made.ts`) loaded afresh over the copy, so the specimen runs through the same functions as a live row. No skip, no second path of checks: every expect line after it is the one that stood.
2. The floors (flooded only, the case "holds every file of both sets in its own thing's box of the layout…"). On main a row of the table whose part is no thing of the layout is a fault ("no thing of the layout"). Now such a part is looked up among the room's joined floors (`joinsOf`, `src/scenes/logrun/blockout.ts`) and its file is held to that join's box by the same lines and the same `proudM`; a part that is neither a thing nor a joined floor is the same fault as before. This is the way "rows in the room's own table" (two lookups widened, no expect line changed); the other way (a table of its own) would have changed the count of line 101 and needed a new case for the box.

## The terms, one by one

| Term | Met? | How (MEASURED unless said) |
|---|---|---|
| 1. keeps a live waiting row; else a specimen in memory, same functions, no skip | yes | green-tree2 (live rows), green-none2 (specimen); the register file is read, never written |
| 2. every negative of today with the same expectation | yes | the lines of the four negatives stand word for word but for the name of the rows they read (`file.parts` -> `held`, `madeFaults` -> `room.madeFaults`); see the lines below |
| 3. each changed case red and green | yes | the table of runs below |
| 4. test files only; no case removed; no expect dropped without its equal | yes | cases: sideroom 9 before and after, flooded 10 before and after; expect lines out 8 (sideroom 3, flooded 5), each standing again with only the name of what it reads changed; new expect lines beside them 3 (sideroom 2: the rows pass the row check before one is broken, a waiting row is found; flooded 1: the rows pass the row check before one is broken) |
| 5. gate.test.ts line 40 | not in this batch | it changes in the batch that lands the round door's take, with the comment the term gives |
| Floors: held to its own box, never left out of a check | yes | floor-green, floor-red, floor-old |

One thing to know, STATED: the case "flags each made file whose row reads stand-in and no made file of a row that reads built…" is not changed. It is green with a waiting row and with none (green-tree2, green-none2); where none waits, its list of flagged files is expected empty and is.

Not in this batch, because it is no test file (named for the takes): `src/scenes/flooded/made.ts` lines 74, 87 and 107 read `thingOf` alone; the floors' take will have to let a joined floor through there, and its drawing in `draw.ts`.

## The runs (term 3)

Scratch copies were laid over the scratch tree for one run and the tree's own files copied back after it (the sha256 of `git diff` is the same before and after each run, in each who file). None landed.

- `none`: the tree as it stands.
- `ov2-none`: the two register files with every waiting row that names a made file turned built (sideroom 2 rows, flooded 1): no row of either room waits.
- `ov2-red`: the guarded checks broken: in `made.ts` of each room the flag is no longer compared with the row's word; in each made.test.ts the row check of the first case returns no fault.
- `ov2-red-none`: both of the above.
- `ov2-old-none`: main's own two test files over `ov2-none`.
- `ov-floor`: a row of the first joined floor added to both tables of the flooded room, its file a plain block in the join's box, kept outside the tree; `ov-floor-red`: the same row naming the second floor's block; `ov-floor-old`: `ov-floor` with main's test file.

| Run | Scratch copy | Start | End | RC | Cases | Red at (room:line:column) |
|---|---|---|---|---|---|---|
| green-tree2 | (none) | 7:07:29 AM MT | 7:07:35 AM MT | 0 | 19 passed (19) |  |
| green-none2 | (ov2-none) | 7:07:35 AM MT | 7:07:41 AM MT | 0 | 19 passed (19) |  |
| red-tree2 | (ov2-red) | 7:07:41 AM MT | 7:07:47 AM MT | 1 | 4 failed, 15 passed (19) | flooded:281:82 flooded:336:104 sideroom:212:75 sideroom:263:104  |
| red-none2 | (ov2-red-none) | 7:07:47 AM MT | 7:07:53 AM MT | 1 | 4 failed, 15 passed (19) | flooded:281:82 flooded:336:104 sideroom:212:75 sideroom:263:104  |
| old-none2 | (ov2-old-none) | 7:07:53 AM MT | 7:07:59 AM MT | 1 | 4 failed, 15 passed (19) | flooded:248:21 flooded:288:30 sideroom:181:75 sideroom:223:30  |
| floor-green | (ov-floor) | 7:06:59 AM MT | 7:07:03 AM MT | 0 | 1 passed, 9 skipped (10) |  |
| floor-red | (ov-floor-red) | 7:07:08 AM MT | 7:07:10 AM MT | 1 | 1 failed, 9 skipped (10) | flooded:197:25  |
| floor-old | (ov-floor-old) | 7:07:15 AM MT | 7:07:17 AM MT | 1 | 1 failed, 9 skipped (10) | flooded:161:25  |
| green-tree | (none) | 7:03:06 AM MT | 7:03:13 AM MT | 0 | 19 passed (19) |  |
| green-none | (ov-none) | 7:03:18 AM MT | 7:03:24 AM MT | 0 | 19 passed (19) |  |
| red-tree | (ov-red) | 7:03:37 AM MT | 7:03:43 AM MT | 1 | 4 failed, 15 passed (19) | flooded:273:82 flooded:328:104 sideroom:212:75 sideroom:263:104  |
| red-none | (ov-red-none) | 7:03:43 AM MT | 7:03:49 AM MT | 1 | 4 failed, 15 passed (19) | flooded:273:82 flooded:328:104 sideroom:212:75 sideroom:263:104  |
| old-none | (ov-old-none) | 7:03:30 AM MT | 7:03:37 AM MT | 1 | 4 failed, 15 passed (19) | flooded:248:21 flooded:288:30 sideroom:181:75 sideroom:223:30  |
| probe1 |  | 7:01:11 AM MT | 7:01:15 AM MT | 0 | 2 passed (2) |  |

The first five runs of the lower block (green-tree to old-none) were made before the floors' two lines were written; the upper block repeats them on the file as committed. floor-red's two faults read "it stands 3.245 m out of its thing's box" (both sets); floor-old's two read "no thing of the layout".

At the committed head 266fc5ce4: `npx tsc --noEmit -p .` RC 0 (tsc-b2, 7:08:35 to 7:08:37 AM MT); the quick list whole RC 0 (quick-b1, 7:08:38 to 7:13:25 AM MT): 297 files passed of 297; 2,835 cases passed, 1 expected fail, 2 skipped (2,838); in it sideroom made 9 of 9, flooded made 10 of 10, flooded 24 of 24, sideroom 11 of 11, checks-parts 11 of 11.

Not run here: `tests/core/page.test.mjs` (this batch changes nothing the page loads), the slow guards (no drawn file, floor or solid changes).

# Every changed line, before and after

Line numbers: BEFORE is main ad22a5e4e, AFTER is the branch 266fc5ce4.

## src/scenes/sideroom/made.test.ts (42 lines in, 8 out)

### main after line 16, nothing out -> branch 17

```
AFTER  17: import { vi } from 'vitest';
```

### main after line 39, nothing out -> branch 41 to 66

```
AFTER  41: /**
AFTER  42:  * The rows a case takes its waiting row from (the lead's ruling of Dec 11, 2026, 6:42 AM MT, in the deputy's note n4126).
AFTER  43:  * While a live row of the room waits and names a made file, they are the register file's own rows, as they stand. Only
AFTER  44:  * where none waits are they a copy in memory: the first row that reads built with a made file is turned back to waiting
AFTER  45:  * (its word and its making the first state, no script named). The file on disk is never written.
AFTER  46:  */
AFTER  47: function heldRows(rows: Row[]): { rows: Row[]; live: boolean } {
AFTER  48:   if (rows.some((row) => row.state === waits && handedIn.some((r) => r.part === row.id))) return { rows, live: true };
AFTER  49:   const turned = rows.findIndex((row) => row.state === built && handedIn.some((r) => r.part === row.id));
AFTER  50:   return { live: false, rows: rows.map((row, i) => (i === turned ? { ...row, state: waits, madeOf: { by: waits, files: [...row.madeOf.files] } } : row)) };
AFTER  51: }
AFTER  52: /**
AFTER  53:  * The room's drawing and its check as they read those rows: for the file's own rows the modules as loaded; for a copy,
AFTER  54:  * the same modules loaded anew with the copy in the place of `./parts.json`, so that a row of the copy is drawn and
AFTER  55:  * checked by the functions that draw and check a live row.
AFTER  56:  */
AFTER  57: async function roomOver(held: { rows: Row[]; live: boolean }): Promise<{ drawing: typeof drawing; madeFaults: typeof madeFaults }> {
AFTER  58:   if (held.live) return { drawing, madeFaults };
AFTER  59:   vi.resetModules();
AFTER  60:   vi.doMock('./parts.json', () => ({ default: { ...file, parts: held.rows } }));
AFTER  61:   const drawn = await import('./draw.ts');
AFTER  62:   const made = await import('./made.ts');
AFTER  63:   vi.doUnmock('./parts.json');
AFTER  64:   vi.resetModules();
AFTER  65:   return { drawing: drawn.drawing, madeFaults: made.madeFaults };
AFTER  66: }
```

### main 179 to 180 -> branch 206 to 211

```
BEFORE 179:     const first = file.parts.findIndex((row) => row.state === waits && handedIn.some((r) => r.part === row.id));
BEFORE 180:     const withFirst = (change: (row: Row) => Row): Row[] => file.parts.map((row, i) => (i === first ? change(JSON.parse(JSON.stringify(row))) : row));
AFTER  206:     // The waiting row of the three broken copies below: a live one while the room has one, else the copy's (heldRows above). The copy is read by the same check as the file's rows, and is clean.
AFTER  207:     const held = heldRows(file.parts).rows;
AFTER  208:     expect(rowFaults(held)).toEqual([]);
AFTER  209:     const first = held.findIndex((row) => row.state === waits && handedIn.some((r) => r.part === row.id));
AFTER  210:     expect(first).toBeGreaterThan(-1);
AFTER  211:     const withFirst = (change: (row: Row) => Row): Row[] => held.map((row, i) => (i === first ? change(JSON.parse(JSON.stringify(row))) : row));
```

### main 218 to 220 -> branch 249 to 254

```
BEFORE 218:   it('calls a flag that does not match its row a fault, both ways: a made file that carries the flag while its row reads built, and one that carries none while its row reads stand-in', () => {
BEFORE 219:     const list = drawing.draw(undefined, 0, world);
BEFORE 220:     const stateOf = (part: string): string | undefined => file.parts.find((row) => row.id === part)?.state;
AFTER  249:   it('calls a flag that does not match its row a fault, both ways: a made file that carries the flag while its row reads built, and one that carries none while its row reads stand-in', async () => {
AFTER  250:     // The rows the case reads (heldRows above): the file's own while a live row waits; where none waits, the copy, drawn and checked over by the same modules.
AFTER  251:     const held = heldRows(file.parts);
AFTER  252:     const room = await roomOver(held);
AFTER  253:     const list = room.drawing.draw(undefined, 0, world);
AFTER  254:     const stateOf = (part: string): string | undefined => held.rows.find((row) => row.id === part)?.state;
```

### main 227 -> branch 261

```
BEFORE 227:     expect(madeFaults(sources, list)).toEqual([]);
AFTER  261:     expect(room.madeFaults(sources, list)).toEqual([]);
```

### main 229 to 230 -> branch 263 to 264

```
BEFORE 229:     expect(madeFaults(sources, list.map((t) => (t === plain ? { ...plain, standIn: true } : t)))).toEqual(fault(plain.part));
BEFORE 230:     expect(madeFaults(sources, list.map((t) => (t === flagged ? { ...flagged, standIn: false } : t)))).toEqual(fault(flagged.part));
AFTER  263:     expect(room.madeFaults(sources, list.map((t) => (t === plain ? { ...plain, standIn: true } : t)))).toEqual(fault(plain.part));
AFTER  264:     expect(room.madeFaults(sources, list.map((t) => (t === flagged ? { ...flagged, standIn: false } : t)))).toEqual(fault(flagged.part));
```

## src/scenes/flooded/made.test.ts (53 lines in, 11 out)

### main after line 12, nothing out -> branch 13

```
AFTER  13: import { joinsOf } from '../logrun/blockout.ts';
```

### main after line 15, nothing out -> branch 17

```
AFTER  17: import { vi } from 'vitest';
```

### main after line 42, nothing out -> branch 45 to 71

```
AFTER  45: type Row = (typeof file.parts)[number];
AFTER  46: /**
AFTER  47:  * The rows a case takes its waiting row from (the lead's ruling of Dec 11, 2026, 6:42 AM MT, in the deputy's note n4126).
AFTER  48:  * While a live row of the room waits and names a made file, they are the register file's own rows, as they stand. Only
AFTER  49:  * where none waits are they a copy in memory: the first row that reads built with a made file is turned back to waiting
AFTER  50:  * (its word and its making the first state, no script named). The file on disk is never written.
AFTER  51:  */
AFTER  52: function heldRows(rows: Row[]): { rows: Row[]; live: boolean } {
AFTER  53:   if (rows.some((row) => row.state === waits && handedIn.some((r) => r.part === row.id))) return { rows, live: true };
AFTER  54:   const turned = rows.findIndex((row) => row.state === built && handedIn.some((r) => r.part === row.id));
AFTER  55:   return { live: false, rows: rows.map((row, i) => (i === turned ? { ...row, state: waits, madeOf: { by: waits, files: [...row.madeOf.files] } } : row)) };
AFTER  56: }
AFTER  57: /**
AFTER  58:  * The room's drawing and its check as they read those rows: for the file's own rows the modules as loaded; for a copy,
AFTER  59:  * the same modules loaded anew with the copy in the place of `./parts.json`, so that a row of the copy is drawn and
AFTER  60:  * checked by the functions that draw and check a live row.
AFTER  61:  */
AFTER  62: async function roomOver(held: { rows: Row[]; live: boolean }): Promise<{ drawing: typeof drawing; madeFaults: typeof madeFaults }> {
AFTER  63:   if (held.live) return { drawing, madeFaults };
AFTER  64:   vi.resetModules();
AFTER  65:   vi.doMock('./parts.json', () => ({ default: { ...file, parts: held.rows } }));
AFTER  66:   const drawn = await import('./draw.ts');
AFTER  67:   const made = await import('./made.ts');
AFTER  68:   vi.doUnmock('./parts.json');
AFTER  69:   vi.resetModules();
AFTER  70:   return { drawing: drawn.drawing, madeFaults: made.madeFaults };
AFTER  71: }
```

### main 139 -> branch 168 to 175

```
BEFORE 139:     const faults = (proudM: number, known: readonly string[], boxOf = (part: string) => things.find((t) => t.part === part)?.solid, leavesM: Record<string, number> = build.leavesM ?? {}): { faults: string[]; most: number } => {
AFTER  168:     // A joined floor is no thing of the layout: where the layout lists no floor under the room's way, the blockout joins the floors on both sides with a box
AFTER  169:     // (`joinsOf`, src/scenes/logrun/blockout.ts). A made file of one is held to that box as a thing's file is held to its thing's, by the same lines below
AFTER  170:     // (the lead's word of Dec 11, 2026, 6:42 AM MT, in the deputy's note n4126: "A floor is held to its own box or area of the layout, never left out of a check").
AFTER  171:     const joinBoxOf = (part: string): { centre: readonly number[]; size?: readonly number[] } | undefined => {
AFTER  172:       const join = joinsOf(sources, UNIT).find((j) => j.part === part);
AFTER  173:       return join && join.shape.kind === 'box' ? join.shape : undefined;
AFTER  174:     };
AFTER  175:     const faults = (proudM: number, known: readonly string[], boxOf = (part: string) => things.find((t) => t.part === part)?.solid ?? joinBoxOf(part), leavesM: Record<string, number> = build.leavesM ?? {}): { faults: string[]; most: number } => {
```

### main 169 -> branch 205

```
BEFORE 169:     const proudest = bake.parts.filter((row) => !(row.part in (build.leavesM ?? {}))).map((row) => ({ part: row.part, proud: outOf(readGlb(`${folder}/${row.file}`), things.find((t) => t.part === row.part)!.solid) })).sort((p, q) => q.proud - p.proud)[0];
AFTER  205:     const proudest = bake.parts.filter((row) => !(row.part in (build.leavesM ?? {}))).map((row) => ({ part: row.part, proud: outOf(readGlb(`${folder}/${row.file}`), (things.find((t) => t.part === row.part)?.solid ?? joinBoxOf(row.part))!) })).sort((p, q) => q.proud - p.proud)[0];
```

### main 247 -> branch 283 to 286

```
BEFORE 247:     const waiting = file.parts.findIndex((row) => row.state === waits && handedIn.some((r) => r.part === row.id));
AFTER  283:     // A live one while the room has one, else the copy's (heldRows above). The copy is read by the same check as the file's rows, and is clean.
AFTER  284:     const held = heldRows(file.parts).rows;
AFTER  285:     expect(builtFaults(held)).toEqual([]);
AFTER  286:     const waiting = held.findIndex((row) => row.state === waits && handedIn.some((r) => r.part === row.id));
```

### main 249 to 250 -> branch 288 to 289

```
BEFORE 249:     expect(builtFaults(file.parts.map((row, i) => (i === waiting ? { ...row, state: built } : row)))).not.toEqual([]);
BEFORE 250:     expect(builtFaults(file.parts.map((row, i) => (i === waiting ? { ...row, madeOf: { ...row.madeOf, script: { branch: 'b', commit: 'c', path: 'p' } } } : row)))).not.toEqual([]);
AFTER  288:     expect(builtFaults(held.map((row, i) => (i === waiting ? { ...row, state: built } : row)))).not.toEqual([]);
AFTER  289:     expect(builtFaults(held.map((row, i) => (i === waiting ? { ...row, madeOf: { ...row.madeOf, script: { branch: 'b', commit: 'c', path: 'p' } } } : row)))).not.toEqual([]);
```

### main 283 to 285 -> branch 322 to 327

```
BEFORE 283:   it('calls a flag that does not match its row a fault, both ways: a made file that carries the flag while its row reads built, and one that carries none while its row reads stand-in', () => {
BEFORE 284:     const list = drawing.draw(undefined, 0, world);
BEFORE 285:     const stateOf = (part: string): string | undefined => file.parts.find((row) => row.id === part)?.state;
AFTER  322:   it('calls a flag that does not match its row a fault, both ways: a made file that carries the flag while its row reads built, and one that carries none while its row reads stand-in', async () => {
AFTER  323:     // The rows the case reads (heldRows above): the file's own while a live row waits; where none waits, the copy, drawn and checked over by the same modules.
AFTER  324:     const held = heldRows(file.parts);
AFTER  325:     const room = await roomOver(held);
AFTER  326:     const list = room.drawing.draw(undefined, 0, world);
AFTER  327:     const stateOf = (part: string): string | undefined => held.rows.find((row) => row.id === part)?.state;
```

### main 292 -> branch 334

```
BEFORE 292:     expect(madeFaults(sources, list)).toEqual([]);
AFTER  334:     expect(room.madeFaults(sources, list)).toEqual([]);
```

### main 294 to 295 -> branch 336 to 337

```
BEFORE 294:     expect(madeFaults(sources, list.map((t) => (t === plain ? { ...plain, standIn: true } : t)))).toEqual(fault(plain.part));
BEFORE 295:     expect(madeFaults(sources, list.map((t) => (t === flagged ? { ...flagged, standIn: false } : t)))).toEqual(fault(flagged.part));
AFTER  336:     expect(room.madeFaults(sources, list.map((t) => (t === plain ? { ...plain, standIn: true } : t)))).toEqual(fault(plain.part));
AFTER  337:     expect(room.madeFaults(sources, list.map((t) => (t === flagged ? { ...flagged, standIn: false } : t)))).toEqual(fault(flagged.part));
```
