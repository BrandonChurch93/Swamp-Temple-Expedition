# The torrents' source: a first pass, unjudged

Branch `agent/roomwater-torrents-source`, head `5eb0b89efd05555c4395d4028eaf2b261f8f685e`, one commit on main
`d12e29ab70e23f75a2f875cca5e13ded470e19d0` (batch 119). The deputy's notes n4122, n4127 and n4133 of Dec 11, 2026.
Nothing here was judged by eye: no page opened, no picture, no render. Every word below is MEASURED by a run on
this machine at that head unless it says STATED, RECKONED or UNKNOWN.

## First: what a test proves, and the lists of keys

- No existing test file is changed. No kit sentence is bent.
- No test file holds a list of the keys of `units.escape.build` or a count of them, as READ by search
  (`gapSteerInM`, `sheetClimbMps`, `blockFallSeconds`, `setBackRiseShare`, `lateStateReading`, `waveFrontReading`,
  `Object.keys` of a build) and by the runs below, which pass unedited. The nearest: `src/scenes/logrun/readings.test.ts`
  line 36 names two keys of the escape's build by name (`lateStateReading`, `waveFrontReading`), not the list;
  `src/scenes/escape/config-paths.ts` line 7 names `units.escape.build` whole, so the page's cut carries the new key
  with no line changed.

## What is handed

Four sources of particles (src/core/draw.ts, `Particles`), by the escape's own folder, under the torrents' own part
`escape.torrents-through-the-side-walls-of-the-hall`, beside the made file, which stays as it is:

| piece | where it is born | surface | a second | life | in the air |
|---|---|---|---|---|---|
| `left.fall` | the made file's lip in the wall at x -2.7 (y 2.480 to 2.993, z -19.050 to -17.546) | `torrent-water` | 480 | 0.8 s | 384 |
| `left.spray` | on what the fall falls into, 1.195 m in from the wall on the bare floor (x -1.505) | `foam` | 256 | 0.5 s | 128 |
| `right.fall` | the made file's lip in the wall at x +2.7 (y 2.483 to 2.992, z -18.562 to -17.550) | `torrent-water` | 480 | 0.8 s | 384 |
| `right.spray` | the same on the other side (x +1.505) | `foam` | 256 | 0.5 s | 128 |

1,024 in the air at once of the 2,048 a list may have (RECKONED from the config, printed by the test).

- In the scene where the made file is: from the escape's first state on, none before; lower with the room as the
  file is.
- A fall leaves its wall level at 1.6 m/s toward the middle of the hall and is pulled down at 9.81 m/s². What it
  falls into is the rising water's sheet where that stands over the hall's floor (0.5 m in six states of the
  table), else the floor: no particle is drawn under it (`floorYM`). A side whose lip the water has reached hands
  nothing.
- A source is plain data: nothing is added to the state, no stream is drawn from, `bornTick` 0, the seed the
  bake's table's (1936). The seconds of the fall are found by halving (adding, multiplying, comparing): no root.
- Every number is the config's: one key added, `units.escape.build.torrents` (config/showcase.json line 931, one
  line in, none out, no other line of config/ changed). Each is "the build's starting number" (addendum 005, rule
  23); the lips are MEASURED from the made file and rounded to a millimetre.

## Files (against d12e29ab7)

| file | in | out |
|---|---|---|
| config/showcase.json | 1 | 0 |
| src/scenes/escape/torrents.ts (new) | 106 | 0 |
| src/scenes/escape/torrents.test.ts (new) | 383 | 0 |
| src/scenes/escape/draw.ts | 5 | 1 |
| src/scenes/escape/made.ts | 2 | 2 |
| src/scenes/escape/parts.json | 2 | 1 |
| parts/PARTS.json (as `npm run parts` wrote it) | 15 | 11 |

- draw.ts: one line of the head comment in, one import in, one comment in, and the last line of the dressing's
  list out and in again with a comma where it ended the list, then the sources' line.
- made.ts: the type of `bake` names `seed` (the table has it); its comment says so.
- parts.json: the torrents' row names `src/scenes/escape/torrents.ts` among its files. Its state is not touched.
- Test files touched: one, new: `src/scenes/escape/torrents.test.ts`, 383 lines in, 0 out, 8 cases. It stands in
  neither tests/QUICK-SET.txt nor tests/SLOW-SET.txt (about 1.1 s of tests): yours to place.

## The row and the count

- Before (d12e29ab7, unedited): `parts: 10 stand-in, 336 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it.` RC 0.
- `npm run parts` on the branch: `parts: 10 stand-in, 336 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. Written: parts/PARTS.json` RC 0.
- After (5eb0b89ef, unedited): `parts: 10 stand-in, 336 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it.` RC 0.
- The hash line reads the same before and after: `of 336 part(s) that read built, by the sums the register keeps: 235 passes; 59 relabel (...); 42 no kept sums.`
- The torrents' row stays `stand-in`, `madeOf.by` `stand-in`. Nothing by hand. The made file is still drawn with
  the stand-in's flag (`readsStandIn`), so the part reads a stand-in's on the page whatever the look answers for
  its sources: RECKONED from the code, not measured on a page.

## Runs at 5eb0b89ef

1. `npx tsc --noEmit -p .`: RC 0.
2. The quick list whole, every line of tests/QUICK-SET.txt (297) and the new file, one run: 298 files passed of
   298; 2,846 cases passed, 1 expected fail, 2 skipped; 255.76 s; RC 0 (`quick.txt`).
3. `src/scenes/escape/torrents.test.ts`: 8 of 8 (in that run, and alone: 2.7 s).
4. The escape's slow files, one at a time (`escape.txt`): made.test.ts 9 of 9 (43 s); escape.test.ts 68 of 68
   (36 s); slow.test.ts 6 of 6 (51 s); gap.test.ts 8 of 8 (35 s); gap-angles.test.ts 5 of 5 (33 s);
   gap-leads.test.ts 4 of 4 (52 s); src/walk/escapelists.test.ts 11 of 11 (88 s). In the quick list:
   sinking.test.ts, torrents-top.test.ts, door.test.ts, gap-corner.test.ts, tests/scenes/escape-waters.test.ts.
5. `npm run walk -- --escape`: RC 0, 80 s, 37 reports written, every one at head 5eb0b89ef with the tree
   unchanged. The run's own lines: stops oooo, turns back oooo, keeps moving oooo, doorway ooo, round door 21 of
   21 held; the round door measured from the world PASS; the door's roll PASS (971 of 1,112 ticks). The record is
   NOT kept on this branch: `out/keep/phase-4` is still the one of 2ef19f1c0 and is stale here, as it is on main.
6. The take's sums: THE SAME. `npm run perform -- --take whole` RC 0 (53 s); `npm run take -- --file
   out/work/takes/whole.take.json`: `kept take: THE SAME: 41152 ticks, sum
   620e0983a1a3562d0fc39b3e3b2213f7c877f9fe23e004ca57c265b1a0b31700, as tools/kept-take.json keeps it`, RC 0;
   `npm run walk -- --inputs out/work/takes/whole.inputs.json` RC 0, ended in `escape.away` after 41,152 ticks
   (`sums.txt`).
7. `tests/core/whole-take-draws.test.ts` (the whole take's lists drawn; not asked, run because the escape's list
   is in it): 3 of 3, 125 s, RC 0 (`page.txt`, its first part).
8. `npm test -- tests/core/page.test.mjs`, tried once, the whole file: 84 of 84 cases passed, 1,019.75 s, RC 0 (7:35 to 7:52 AM MT). This machine can run it. Free disk 3,196 MB before and 3,195 MB after (the need was RECKONED at 1,310 MB). The colour codes of the runner are taken out of `page.txt`; nothing else.

NOT RUN: the rest of tests/SLOW-SET.txt, among it `src/scenes/escape/site-config.test.ts` (it wants `dist/` built
of this head by `npm run build`; my `dist/` is the working build of 2ef19f1c0, kept); `npm run determinism` (its
world line holds the same take check as line 6, and draws).

## What the new test holds (each with a broken copy that is caught)

1. No fault of the contract (`faultsOf`) at any state, as it stands and with the temple settled; four sources from
   the escape's first state on, with the config's numbers, the bake's seed, tick 0, not turned, not a stand-in's,
   beside the made file once; none before. Red: one left out, handed before the escape, another seed, a
   stand-in's, the made file gone, a second source of one piece.
2. The config's lips are the made file's, read from the full set's file, within 1 mm, between the layout's two
   heights; the fall is born in its lip and leaves toward the middle. Red: a lip 1 cm off, the other side's lip.
3. Down with the room: every source lower by what the file is lower, and the same particles lower by it. Red: a
   source left up.
4. At 9 ticks (0 to 36,000), in every state: no particle outside the hall, over 3 m over its floor (the layout's
   words), under what it falls into, or within half the walker's body (0.2 m) of his way out. Red: thrown out
   through its wall, thrown up, thrown across the way, no life; and a fall with no floor goes through the floor.
5. What it falls into is the sheet where it stands over the floor, else the floor; the spray is born there, under
   where the middle of the lip's water comes down (held against the root). A copy with the sheet at the left
   lip's low edge: the left side hands nothing, the right falls into that water; a millimetre lower, four again.
6. Under `PARTICLES_MOST` and `PARTICLES_MOST_LIST`; the same tick, the same numbers, in any order. Red: twice as
   many, by the contract.
7. `fallSeconds` against the root within 1e-12 s; never over the most; 0 with no drop or no pull.
8. Both names of surface are answered for by the look's own function (`sourceDrawn` of src/world/flying.ts on the
   look file as `readLook` reads it). Red: a name of no row; a thing that is no source.

## Shortfalls, named

- Unjudged: how the water looks, how thick, how fast, how white. Nobody has seen it. The made file's own water is
  still drawn, so the two overlap; whether that reads is a look's question.
- No state of the table has the water at a lip (the sheet stands 0.5 m over the hall's floor at the most): the
  "hands nothing" branch is held on a copy of a list only.
- The lips are the full set's file's. The rough set's file has its left lip's top at 2.992 where the full set's
  is 2.993 (MEASURED by torrents-top.test.ts): the sources are the same in both sets.
- The sources are in full flow from the first tick of any take (`bornTick` 0): there is no first burst.
- The spray is one strip under the middle of the lip's water; particles are cut at what they fall into, with no
  ring on the sheet and no sound.
- The spray and foam of the rising water (the lead, n4081) are not in this: still owed.
- The row is not turned: it waits for the command, as n4122 says.
