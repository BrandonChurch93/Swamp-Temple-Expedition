# The flag on the eight: the check and test lines an eight passes through

Far, for the deputy's note n3641, point 3 ("mail me first: file, line, the line before, the line you propose"). Written 7:51 PM MT, Dec 9. Read through git on engine's head `agent/core-model-flag` `057efa0dbb97572019508873857ad348b08283f0` (one commit over main `c660244ee`; my files there are main's). No line named here has moved. None moves before the lead's word.

## What is laid now, needing no such line

Three lines, one in each of my three files, each from `standIn: false` to the word of the part's own row:

- `src/scenes/flooded/made.ts` line 53 (`builtOf`), `src/scenes/sideroom/made.ts` line 60 (`builtOf`), `src/scenes/gate/stone.ts` line 58 (`stoneOf`): `standIn: readsStandIn(part)`.
- `readsStandIn` is new in each file: true where the part's row in that folder's `parts.json` reads stand-in. Each file imports that list already (`rows`).
- MEASURED by code on that head: of the files handed in, the rows that read stand-in are 4 of 53 (flooded), 3 of 25 (sideroom), 1 of 21 (the gate's stone): the eight of n3619 by id, and no other. In `parts/PARTS.json` the same eight read stand-in.

The row is read from the folder's `parts.json`, not from `parts/PARTS.json`: the register is written from the folders' lists and the batch writes it last (n3567), so a test that read the register would stand red on a builder's branch between a row's flip and the batch. If the lead wants the register read, the three helpers change and nothing else.

## The four lines (A and B are the same text)

Each proposed line asks more than the line before, never less: the flag must be true for a file whose row reads stand-in, and false for every other file. A file of a built row that carries the flag stays a fault, as today.

**A. `src/scenes/flooded/made.ts`, line 95** (in `madeFaults`; held empty by `made.test.ts` line 73; the four rows of the flooded room pass through it)

Before:
```ts
    if (t.is !== 'model' || t.standIn !== false) { faults.push(`${row.part}: it is not drawn as its made file`); continue; }
```
Proposed:
```ts
    if (t.is !== 'model' || t.standIn !== readsStandIn(row.part)) { faults.push(`${row.part}: it is not drawn as its made file`); continue; }
```

**B. `src/scenes/sideroom/made.ts`, line 102** (in `madeFaults`; held empty by `made.test.ts` line 62; the three rows of the side room pass through it)

Before:
```ts
    if (t.is !== 'model' || t.standIn !== false) { faults.push(`${row.part}: it is not drawn as its made file`); continue; }
```
Proposed: the same text as A's proposed line.

**C. `src/scenes/gate/gate.test.ts`, line 81** (every model of the gate's list at rest; the round door's file is among them)

Before:
```ts
    expect(models.every((m) => m.unit === UNIT && m.standIn === false)).toBe(true);
```
Proposed (`partsFile` is the folder's list as line 35 reads it from disk, `partsOf` the config's `tools.parts` as line 34 reads it; its first state is the word stand-in):
```ts
    expect(models.every((m) => m.unit === UNIT && m.standIn === partsFile.parts.some((row) => row.id === m.part && row.state === Object.keys(partsOf.madeBy)[0]))).toBe(true);
```

**D. `src/scenes/gate/stone.test.ts`, line 210** (every file of `stoneOf`; the round door's among them)

Before:
```ts
      expect(m.standIn).toBe(false);
```
Proposed (`rows` is the folder's list as line 21 imports it; `waits` is a new line of the new case, the config's word for stand-in):
```ts
      expect(m.standIn, m.part).toBe(rows.parts.some((row) => row.id === m.part && row.state === waits));
```

## Lines an eight does not pass through (not proposed, not touched)

- `src/scenes/gate/gate.test.ts` lines 145 and 257: the disc in the door's seat, the hands' file under the hands' own part; it is not the door's row.
- `src/scenes/logrun/dressing.ts` 88, `src/scenes/logrun/stone.ts` 75, `src/scenes/roots/dressing.ts` 135, `src/scenes/escape/made.test.ts` 187, 254, 309, `src/scenes/heart/stone.test.ts` 189: other units' files; none of the eight is drawn by them.
- `src/capture/interface.ts` line 486: not mine (n3641, point 4).

## What stands red until the word

With the three flag lines laid and A to D not moved, the cases that run through A to D fail on the eight, by those lines alone. Which cases, with file and line, is measured on my branch and mailed with the head. The new cases (each of the eight carries the flag; no file of a built row does) are seen red first on the head without the flag, then green with it.
