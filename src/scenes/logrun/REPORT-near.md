# The log run: report of scenes_near_builder

Written Dec 4, 2026, 3:55 PM MT (clock). It lies beside `REPORT-far.md` by the lead's note n2510, point 1. Nothing here is called finished: it is a first pass, shown rough.

## agent/scenes-near-logrun: the log run's first built pass (n2500 point 2, n2510 point 1)

MEASURED
- 8 of the log run's 11 rows are built files now, in the place of their grey stand-ins: the floor slabs, the left wall, the right wall, the roof slabs near and far, the two wall piers, the beam between the piers. Together 34,832 triangles and 1,913,836 bytes; the largest file is 661,704 bytes (the right wall).
- Three rows stay stand-ins and are named so: `logrun.spiked-log-1`, `logrun.spiked-log-2`, `logrun.spiked-log-3`. They are drawn as before, posed by the walk's state.
- The key, granted in n2510 point 1: `units.logrun.build.models` = `public/models/boardwalk/logrun.models.json`, with `modelsNote`. No other key.
- The bake: take 1, `pipeline/blender/logrun/stone.py` with `pipeline/blender/logrun/stone-shapes.json` at `68703e6b` on `agent/scenes-near-bake` (remote head `833a6dba`). It runs scenes_far_builder's `pipeline/blender/roots/build.py`, merged there from `origin/agent/scenes-far-bake` `f73ae722`, with the heart's shapes, only the log run's eight things, and no facing by name. Blender 4.5.17 LTS; it ran clean at 3:49 PM MT.
- The files wear two surfaces of `config/look.json`: `wet-wall-block-stone` (floor, walls, roof, beam) and `ripple-ring-carved-stone` (the two piers). No sheet is made or used. The bake's rough set is not laid.
- The view `logrun.test`, film tier, 1360 by 765, the preset `logrun` at tick 135: the list names 111 built models of 111 parts and 214 stand-in pieces of 197 parts in the whole world; sha256 of the still `29880e102ae12672eb9ee0ad7fb6b29d8973571b9a9aed331a4193d5d987a1b9`.
- New code, in new files: `stone.ts` (the table, the rows handed in, the drawing with the stone in the stand-ins' place) and `stone.test.ts` (5 tests; each finds its broken copies, among them a table with a part twice or with a log in it, a material of no surface, a copy pushed aside by its solid's width). `draw.ts` hands the grey list on as `grey` and draws `withStone` of it. `logrun.test.ts` reads the grey list where it checks the stand-ins. `blockout.ts`, `takes.ts`, `checks.ts` and `words.ts` are as they stood.
- Run before the commit: `npx vitest run src/scenes tests/scenes tests/world`, 47 files, 491 tests passed; `npx tsc --noEmit -p .` clean; `npm run build` built.

STATED
- The stone is the method of the hall of roots and of the temple's front, used again: blocks laid over the layout's boxes. The carved rings are the look's surface on the two piers only; the walls carry none.
- No point and no solid of `world/layout.json` is moved; the walk's floor and walls are the layout's, as before.

The pair `logrun-test-S06-and-first-built-pass-take-1-film.jpg` (S06 left, the build right):
- Seen: a passage of brown stone blocks, floor, two walls and a roof of slabs, runs to a pale opening with hanging roots beyond; two large pale grey boxes fill the left half and the right middle of the frame, where the logs swing; the light is even and flat.
- Differs from target, the three largest gaps: (1) The logs: S06 shows three dark spiked logs hung on thick ropes; ours are plain pale boxes without rope or spike, and they hide most of the passage. (2) The stone: S06's walls are huge grey-green blocks, wet, streaked with moss, with ripple rings carved large on their faces and bracket fungi; ours are small even brown blocks, dry, with no moss, no fungi, and no ring on a wall. (3) The light and the floor: S06 has sun rays through a gap in the roof at the far end, haze, a warm lantern glow at the left, and a wet floor strewn with leaves and splinters; ours has no ray, no haze, no glow and a bare dry floor.
- Mend next: the three logs with their ropes and spikes, posed by the state as the stand-ins are; larger blocks with the rings on the walls, moss and fungi; leaves on the floor. The rays, the haze and the wet shine are the look's.

The four on the head that holds this file: named in the mail and in `src/scenes/REPORT-near.md` once they have run.
