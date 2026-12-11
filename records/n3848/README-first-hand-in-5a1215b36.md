# The round door's last gap for a person who holds W (note n3848; written 8:08 PM MT, Dec 10)

The job (the deputy, n3848, 7:34 PM MT): "By node with the desktop's own device, keys alone: reproduce it, then the simplest mend that lets a person who holds W get through the gap from anywhere he can come to it (a wider take of his middle, or the gap's sides steering him in). If it needs a new config number, name it; hand in alone."

**The hand-in: branch `agent/scenes-far-gap`, head `5a1215b366c6bba0d8866ef9f1439839a92a3eb0`** (main `8d45e1c6f628b6bda50fb55153286c49f1ad95a8` merged in, never rebased; two commits of mine, 48fdcca1b and 59b20e584). Three files: `src/scenes/escape/system.ts`, `src/scenes/escape/gap.test.ts` (new), `config/showcase.json` (one new number and its note).

## Reproduced (MEASURED, by node; `red1.*`, main 08b79011c with the new case alone)

The desktop's own device (`src/capture/desktop.ts`), W down and no other key, no move of the mouse, the table at the state in which the door follows the walker. From 44 free places 0.1 m apart across the way, on the lines 1.2 m and 0.75 m inside the door's middle: **through 0, stood 44** after 1,200 ticks (20 s) each, set back 0; he ends at z -0.513 against the door's flat face at the x he came with. The way the log run leaves him lies x -1.05 to 1.05; the gap takes his middle only x -1.30 to -1.20: nobody who walks straight comes within it.

Cause (MEASURED by reading `src/walk/state.ts`, `moved` and `along`): the walk slides a body along the thing that stopped it only by the part of his move that lies along its sides; straight at a flat face that part is 0.

## The mend (in my folder; the gate's and the walk's files are as they were)

While the escape's slot stands in `shutRows(world).follows`, the escape hands the walk one unseen solid, `escape.gapSteer` (`solid: true, touch: false`): a low slanted kerb before the door's inner face. Its near end lies 0.225 m beside the gap's line (x -1.025) and a quarter of a body's width (0.1 m) before the face; it runs the door's length (2.6 m) across, to **`units.escape.build.gapSteerInM` = 0.9 m** (THE NEW CONFIG NUMBER, with its note) before the face at its far end. It stands from a step's rise under the floor to 0.45 m over it. A body that walks at the door meets the slant, slides along it to the gap, rounds the near end and goes through. Nothing is drawn of it. The gap is 0.5 m as it was; `world/layout.json` is as it was.

## Proved (MEASURED; `hand4.*` on the head 5a1215b36: RC 0, 7 files, 105 cases, 8:03:58 to 8:07:08 PM MT)

- `gap.test.ts`, 4 cases: 32 of 32 free places 0.1 m apart on the two lines through, set back 0, at most 535 ticks (8.9 s, from the far wall, x 1.05); 35 of 35 free places 0.01 m apart close before the door (from 0.04 m on the jamb's side to 0.30 m on the door's side of the line, the creatures' 0.08 m among them) through, at most 84 ticks; on the gap's line he walks through in the same ticks with the side and without it; a copy of the escape without the side is caught (44 of 44 stand).
- The escape's `slow`, `escape`, `door`, `sinking` cases and `src/scenes/gate/gate.test.ts`: green.
- **The performer's whole take is as it was**: its six sums (inputs, events, the escape's slot at every tick, the walker at every tick, the last state; 41,152 ticks, 77 of 77 acts, 887 events) are equal on main 930c193f2 (`before1.sums.lines.txt`) and on the head (`hand4.sums.lines.txt`, `cmp`). His way keeps 0.2257 m at least from the side in the plan (the `N3848 PATH` line of `hand2.raw.log`, the near end where it is now; lowering the side moved nothing in the plan).
- `npx tsc --noEmit` RC 0 and `node tools/parts.mjs --check` RC 0 on 5a1215b36 (`tsc3.log`, `parts3.log`).

## What went wrong on the way (MEASURED)

1. `green1` RED (RC 1): my first mend handed the side only before the boat had left its landing; in the door's state the boat has long left. Mended; `green2` green.
2. `hand1` green, but the take's sums differed from main's (`hand1.sums.lines.txt`: 41,158 ticks): the side, then as high as the door and 0.25 m before the face at its near end, stood in the take's way (least gap 0.1548 m, `path1`). Near end drawn back to 0.1 m before the face: `hand2`, ticks, events, slot and last state equal, inputs and the walker's ticks not (the performer reads every solid of a tick with his eyes and hands, `src/perform/performer.ts` `solids`, `gapAt`; `src/perform/route.ts` `thingsToSee`). The side made a low kerb: `hand3`, `hand4`, all six sums equal.

## UNKNOWN

- On a page, with a live clock: not run (the page is creatures' measure; mine is by node with the same device).
- How it feels: he is stopped by nothing he can see about 1 m before the door's face at the far wall (by the numbers: the kerb's face lies 0.74 m before the door's face at x 1.05, and half a body more) and drifts sideways at 0.16 m/s in the log run's last metre and 0.31 m/s past it (MEASURED `probe1`, on the side as it then stood, a little flatter; why the two speeds differ, not looked for). His eye judges; a stand-in.
- A walker who comes to the door with the view turned, or with A or D: not measured; the kerb only ever adds a slide toward the gap, and the gap's line is clear of it.
- No other suite than the cases named was run.

## The runs (all in `out/work/wt-far2`, one worker; each has `.head` (WHO, HEAD, COMMAND), `.raw.log`, `.end` (RC))

- `red1`: head 08b79011c, 7:44:14 PM MT to 7:44:52 PM MT, RC 1, ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
Tests 1 failed | 2 passed (3).
- `green1`: head 08b79011c, 7:45:42 PM MT to 7:46:21 PM MT, RC 1, ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
Tests 1 failed | 2 passed (3).
- `green2`: head 08b79011c, 7:46:47 PM MT to 7:47:17 PM MT, RC 0, Tests 3 passed (3).
- `green3`: head 08b79011c, 7:48:45 PM MT to 7:49:14 PM MT, RC 0, Tests 4 passed (4).
- `probe1`: head 08b79011c, 7:49:57 PM MT to 7:50:08 PM MT, RC 0, Tests 1 passed (1).
- `hand1`: head 72651d829, 7:51:36 PM MT to 7:54:51 PM MT, RC 0, Tests 105 passed (105).
- `before1`: head 930c193f2, 7:55:06 PM MT to 7:55:53 PM MT, RC 0, Tests 1 passed (1).
- `path1`: head 72651d829, 7:56:33 PM MT to 7:57:18 PM MT, RC 0, Tests 1 passed (1).
- `hand2`: head 72651d829, 7:58:06 PM MT to 7:59:55 PM MT, RC 0, Tests 6 passed (6).
- `hand3`: head 72651d829, 8:01:56 PM MT to 8:03:06 PM MT, RC 0, Tests 5 passed (5).
- `hand4`: head 5a1215b36, 8:03:58 PM MT to 8:07:08 PM MT, RC 0, Tests 105 passed (105).
