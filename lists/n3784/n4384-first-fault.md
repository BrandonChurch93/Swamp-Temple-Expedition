# n4384: the first named fault of walk's that a visitor meets from the landing to the heart (walk_builder, written 12:41 AM MT, Dec 12)

Nothing built. A scratch probe by node, not committed; the tree is clean and agent/walk-spider-stand stands at c7e82eedf.

## The fault (named in n4123, lists/n3784/n4123-wall-end.md)
A walker who meets the end of a wall or a post at its corner and holds W stands: src/walk/state.ts, `moved`, tries only the move's two parts along a box's own sides, never the way round its end.

## Where it is first met (MEASURED, real world of gatherSystems(), seed of the config, 60 ticks a second, body 0.4 m)
The probe: from a preset, turned by turnDeg in steps of 5 degrees (72 headings; to which side a positive turnDeg turns was not established), W held 12 s; where he has not moved for half a second he is said to stand; then one second more of W on main's step and on the step of the parked mend (state.ts of cb6349523 read into a scratch file; state.ts and geometry.ts are the same on ad22a5e4e and on this head but for the mend). A stand at a wall's end = 0 m more on main and over 0.3 m with the mend.
The probe ended with the first preset that has such a stand: the start. The presets after it were NOT scanned.

```
tickHz 60; bodyWidthM 0.4
preset start: at landing.boat, feet [3.100, -1.100, 75.611]
  WALL END: heading 320: stands at [3.514, -0.900, 64.579] in landing.boat, 11.04 m from the preset's place, tick 655; a second more of W: 0.000 m on main, 0.975 m with the mend, to [3.961, -0.700, 63.712]
  WALL END: heading 325: stands at [3.493, -0.900, 64.523] in landing.boat, 11.09 m from the preset's place, tick 656; a second more of W: 0.000 m on main, 1.147 m with the mend, to [4.059, -0.700, 63.525]
  preset start: 72 headings: 2 stand at a wall's end, 36 stand otherwise, 34 walk 12 s without standing; 26952 ms
DONE
```

What he stands at, by code from world/layout.json (area 1): the Near mooring post (machete stuck in its top, iron hook with the lantern), a box 0.2 x 2.5 x 0.2 m at [3.79, -0.95, 64.38], top at 0.3. His place [3.514, 64.579] in plan lies 0.202 m from the post, beyond its corner (outside both pairs of its sides). The Landing platform of the dock (top -0.7) lies 0.179 m from him; he stands at -0.9, the boat's deck height. With the mend he is on the platform (-0.7) a second later.
Of the 72 headings from the start: 2 stand at the post's corner (320 and 325), 36 stand otherwise (not looked into: a face, an edge, the water), 34 walk 12 s without standing.

## The mend I would make
The one that is built and parked: agent/walk-wall-end cb634952375e56d64bf05444b01d4ba6d60505e8 (src/walk/state.ts 38 in, 10 out; src/walk/wall-end.test.ts, 5 cases). It turns four standing lines red (lists/n3784/n4155-four-negatives.md: three of far's, one of walk's) and waits for the lead's ruling; I touch nothing there without the word. On a yes: main merged into it, the list of n4125 run again, and this place at the landing added as a sixth case (real world, by node).

## What it writes
Node cases only: under 1 MB (one test file and the records of the runs). No still. A page run would need a build: dist/ rewritten in place, 342 MB, no growth.

## Not said here
The persons of the take and of the keys never stood (0 of 21,637 and 0 of 21,616 ticks asked to move, n4123): the route's own line is free. This is a person who steps off the boat toward the post a little off the straight line.

## The probe
```ts
// A scratch probe, not for git: where on the route a person who holds W first stands at the end of a wall that the
// parked mend (agent/walk-wall-end cb6349523, its state.ts read into a scratch file) would take him round.
import { it } from 'vitest';
import { appendFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { TickInputs, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../src/walk/state.ts';
import { stepState as stepMended } from '../../src/walk/zz-scratch-state-wallend.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const OUT = 'out/work/scratch/wall-end-route.txt';
it('scratch: the first end of a wall on the route', () => {
  const sources = readWalkSources(resolve(__dirname, '..', '..'));
  const world = makeWorld(sources, gatherSystems());
  const seed = sources.config.seed;
  const hz = Math.round(1 / world.tickSeconds);
  writeFileSync(OUT, `tickHz ${hz}; bodyWidthM ${sources.config.walk.bodyWidthM}\n`);
  const flat = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
  const f = (p: readonly number[]): string => `[${p.map((c) => c.toFixed(3)).join(', ')}]`;
  for (const preset of ['start', 'landing', 'boardwalk', 'crossing', 'causeway', 'gate', 'logrun', 'roots', 'flooded', 'sideroom', 'heart']) {
    let first: WorldState;
    try { first = makeState(world, seed, preset); } catch (e) { appendFileSync(OUT, `preset ${preset}: NOT MADE: ${String(e).slice(0, 160)}\n`); continue; }
    const t0 = Date.now(); let finds = 0; let faces = 0; let free = 0;
    appendFileSync(OUT, `preset ${preset}: at ${first.walker.table.at}, feet ${f(first.walker.feet)}\n`);
    for (let h = 0; h < 360; h += 5) {
      const walk: TickInputs = { ...stillInputs(world), move: { forward: 1, right: 0, run: false } };
      let state = stepState(world, first, { ...walk, move: { forward: 0, right: 0, run: false }, turnDeg: h }).state;
      let still = 0; let stood = false;
      for (let i = 0; i < 12 * hz; i += 1) {
        const before = state.walker.feet;
        state = stepState(world, state, walk).state;
        still = flat(before, state.walker.feet) < 1e-9 ? still + 1 : 0;
        if (still >= hz / 2) { stood = true; break; }
      }
      if (!stood) { free += 1; continue; }
      let mended = state;
      for (let i = 0; i < hz; i += 1) mended = stepMended(world, mended, walk).state;
      const goesM = flat(state.walker.feet, mended.walker.feet);
      let plain = state;
      for (let i = 0; i < hz; i += 1) plain = stepState(world, plain, walk).state;
      if (goesM > 0.3 && flat(state.walker.feet, plain.walker.feet) < 1e-6) {
        finds += 1;
        appendFileSync(OUT, `  WALL END: heading ${h}: stands at ${f(state.walker.feet)} in ${state.walker.table.at}, ${flat(first.walker.feet, state.walker.feet).toFixed(2)} m from the preset's place, tick ${state.tick}; a second more of W: 0.000 m on main, ${goesM.toFixed(3)} m with the mend, to ${f(mended.walker.feet)}\n`);
      } else faces += 1;
    }
    appendFileSync(OUT, `  preset ${preset}: 72 headings: ${finds} stand at a wall's end, ${faces} stand otherwise, ${free} walk 12 s without standing; ${Date.now() - t0} ms\n`);
    if (finds > 0) break;
  }
  appendFileSync(OUT, 'DONE\n');
}, 2400000);
```
