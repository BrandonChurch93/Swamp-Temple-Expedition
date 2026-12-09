# The door's disc: the three test lines (far, 12:06 AM MT, Dec 9, 2026)

For the lead, by the deputy's note n3340 (12:04 AM MT, Dec 9). Nothing here is committed on my line: `src/scenes/gate/draw.ts` is changed in my working tree alone, and no test line is touched. Each number below is MEASURED by code on my head `ba8c346f` plus that one uncommitted file.

## What changes in the drawing (one file: `src/scenes/gate/draw.ts`)

Where `slot.disc` is not `none`, the gate handed in a flagged grey cylinder under `gate.round-stone-door` (piece `disc`). It now hands in the hands' built file in its place: the file the config names under `hands.build.toolModels`, by the key `units.gate.build.disc.tool`, as a built model with the part id `hands.disc` and the hands' unit (`tools.parts.handsUnit`), at the cylinder's own place, its carved face out of the door's front, turned about the door's line by `slot.turnedDeg`. Every name is read from the config by code. A config that names no file for the thing keeps the flagged cylinder as before. No bake; no row of `parts/PARTS.json` changes (the row `hands.disc` stands built and names the gate in `usedBy`); no file of the hands, of `config/` or of `world/` changes.

## The draw lists, before and after, at all 53 states of the route (MEASURED)

- 14 states hold no disc in the hole: the list after is the list before, thing for thing (the same JSON, the same sha256).
- 39 states hold the disc in the hole: the lists differ in ONE thing, the disc; the flagged things of the gate's list go from 3 to 2.
- Was: `{"is":"standin","part":"gate.round-stone-door","unit":"gate","standIn":true,"piece":"disc","shape":{"kind":"cylinder","size":[0.4,0.4,0.1],"axis":"z"},"pose":{"p":[0,1.45,0],"q":[0,0,0,1]}}`
- Now: `{"is":"model","part":"hands.disc","unit":"hands","standIn":false,"file":"public/models/hands/disc.glb","pose":{"p":[0,1.45,0],"q":[0.7071067811865476,0,0,0.7071067811865476]}}`

## The three lines

Run as they stand, on the changed drawing, three tests of the gate go red, each on a line that asserts the flagged cylinder or that the gate hands in no model but its own. With the lines as I would write them (tried in scratch copies, removed again): the gate's four test files 33 passed, `tsc` 0.

### 1. `src/scenes/gate/gate.test.ts`, line 131

As it stands:

    expect([...new Set([...models.map((m) => m.part), ...standIns])].filter((part) => !ids.includes(part))).toEqual([]);

As I would write it (six lines in its place):

    // The stone disc in the door's seat is the hands' thing, drawn from the hands' built file under the hands' own part id (./draw.ts, discBuilt): its row stands in the hands' list of parts, not in this folder's.
    const lent = discBuilt(sources);
    expect(lent).not.toBeNull();
    expect(json<{ parts: { id: string }[] }>('src', lent!.unit, partsOf.file).parts.map((p) => p.id)).toContain(lent!.part);
    expect(models.filter((m) => m.part === lent!.part).every((m) => m.unit === lent!.unit && m.standIn === false && m.file === lent!.file && existsSync(resolve(ROOT, m.file)))).toBe(true);
    expect([...new Set([...models.map((m) => m.part), ...standIns])].filter((part) => part !== lent!.part && !ids.includes(part))).toEqual([]);

What it still proves: every part the gate draws at every state of the route, model or stand-in, is a row of the gate's own `parts.json`. One part id is left out of that, by name read from the config and not as a literal: the hands' disc. For that one it now proves more than before: its id is a row of the hands' list of parts, each model under it carries the hands' unit, is no stand-in, and is the file the config names, and that file exists.

### 2. `src/scenes/gate/gate.test.ts`, line 199 (the line that goes red) and line 198 (the line I would change)

As they stand (198 to 200):

    const disc = things.filter((t) => t.piece === 'disc');
    expect(disc.length, stateId).toBe(wanted === 'none' ? 0 : 1);
    if (disc.length) expect([disc[0].pose.p[0], disc[0].pose.p[1]], stateId).toEqual([centre[0], centre[1]]);

As I would write them (line 198 becomes four lines; lines 199 and 200 stay word for word):

    const lent = discBuilt(sources)!;
    const disc = modelsOf(drawn(UNIT, state)).filter((t) => t.part === lent.part);
    expect(things.filter((t) => t.piece === 'disc').length, stateId).toBe(0);
    if (disc.length) expect(disc[0], stateId).toMatchObject({ unit: lent.unit, standIn: false, file: lent.file });
    expect(disc.length, stateId).toBe(wanted === 'none' ? 0 : 1);
    if (disc.length) expect([disc[0].pose.p[0], disc[0].pose.p[1]], stateId).toEqual([centre[0], centre[1]]);

What it still proves: at every state of the route there is no disc where the table has none and exactly one where it is fitted or home (line 199, unchanged), and it stands at the door's own x and y where the door has rolled to (line 200, unchanged). New: the one disc is the built file under the hands' unit and no stand-in, and no flagged piece `disc` stands under the door's part at any state.

### 3. `src/scenes/gate/models.test.ts`, line 109

As it stands:

    for (const state of states) expect(modelsOf(drawn(UNIT, stateIn(UNIT, state))), state).toEqual(things);

As I would write it (three lines in its place):

    // And the stone disc in the door's seat, the hands' built file (./draw.ts, discBuilt; `gate.test.ts` holds its count, its place and its file at every state), is none of the dressing either.
    const lent = discBuilt(sources)!;
    for (const state of states) expect(modelsOf(drawn(UNIT, stateIn(UNIT, state))).filter((model) => model.file !== lent.file), state).toEqual(things);

What it still proves: at every state of the route the gate's dressing is the same list of models, none added, none lost, none moved. One file more is left out beside the stone's and the vines' files, which the line already leaves out: the hands' disc, by the file the config names. `gate.test.ts` holds that file's count, place and unit at every state (point 2).

## Other files

- `src/scenes/gate/gate.test.ts` and `src/scenes/gate/models.test.ts`: one import line each (`discBuilt` from `./draw.ts`).
- Two comments say the disc in the seat "stays a stand-in" and would be untrue: `src/scenes/gate/gate.test.ts` line 113 and `src/scenes/gate/stone.test.ts` line 205. I would reword the two comments; no check on those lines changes.
- `src/scenes/gate/REPORT-stone.md`: a note of the change.
- Nothing else: no file of `src/hands/`, `config/`, `world/`, `kit/`, no `parts.json`, no `parts/PARTS.json`.

## Still owed (not done yet)

- The same-pixels proof by stills (a view with no disc in the hole, before and after, byte for byte) and the stand-ins pair at a state with the disc in the hole. One draw at a time; free space 1,506 MB, MEASURED.
- `gate.round-stone-door` stays stand-in until the lead has measured.
