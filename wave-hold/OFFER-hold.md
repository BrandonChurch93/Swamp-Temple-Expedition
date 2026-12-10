# The wave's hold: a test that holds term (a) for good (n3605, point 2)

Written 5:04 PM MT, Dec 9. Offered, not landed; nothing is called finished. MEASURED unless marked.

## 1. Branch and commit
- Branch: `agent/scenes-far-wave-hold` (a new branch of far's own; local = origin).
- Commit: `9cf504939e209f57597e18d38b713777d8699300` (origin reads `9cf504939e209f57597e18d38b713777d8699300`).
- Parent: `3d9f7ba87d86ee839c3372f68083683b12c3f248`; `origin/lead/batch17` reads `3d9f7ba87d86ee839c3372f68083683b12c3f248`.
- `git diff --numstat origin/lead/batch17 <commit>`: `77	0	src/scenes/escape/made.test.ts` (that file alone; the file now has 417 lines).

## 2. Every file and every test line it carries
One file: `src/scenes/escape/made.test.ts`, 77 lines added, 0 removed, no existing line moved within its text.
- New line 32, one import: `import { boatOf, lengthOf } from './system.ts';` with its comment.
- New lines 341 to 416, one case inside `describe('the made things of the escape')`: line 341 blank, lines 342 to 350 its comment, line 351 the `it(`, line 416 its end.
- The case's name, word for word (line 351):
  > with the wave\'s file drawn the made files of the blocks and the boat stand, at every state, at every stage of the fall and at every place of the boat, exactly where they stood before the wave had a file, and the wave alone stands otherwise; a drawing that moves them as the wave is moved, one that leaves one of them out and a try in which the wave is never drawn beside them are caught

The case's expect lines, by line number (read by code from the file at the commit):
- 353: `expect(waves.length).toBe(1);`
- 355: `expect(handedIn.some((r) => r.part === wave), wave).toBe(true);`
- 357: `expect(others).toContain(boatOf(sources).part);`
- 358: `expect(others.some((part) => travellers(world).some((t) => t.inRoom >= 0 && t.thing.part === part))).toBe(true);`
- 361: `for (const part of others) expect(restOf(part), part).toEqual(solidOfPart(part)!.centre);`
- 363: `expect(lift[0]).toBe(0);`
- 364: `expect(lift[1]).toBeGreaterThan(0);`
- 365: `expect(lift[2]).toBe(0);`
- 393: `expect(heldFaults((slot) => drawing.draw(slot, 0, world), true)).toEqual([]);`
- 395: `expect(tried).toBe(slots().length * places.length);`
- 396: `expect(beside).toBeGreaterThan(0);`
- 403: `expect(file === undefined, `${slot.at}, the boat at ${boatM} m`).toBe(box === undefined);`
- 406: `expect(file.pose.p.every((v, k) => Math.abs(v - (box.pose.p[k] - centre[k] - lift[k])) <= 1e-12), `${slot.at}, the boat at ${boatM} m: the wave stands …`
- 409: `expect(lower).toBe(beside);`
- 412: `expect(heldFaults(moved).length).toBeGreaterThanOrEqual(beside * others.length);`
- 414: `expect(heldFaults(leftOut).length).toBeGreaterThan(0);`
- 415: `expect(heldFaults(before)).toEqual([]);`

## 3. What it holds
- The state without the wave's file is built in the test itself (`before`): the grey drawing with every other handed-in thing (not the dressing, not the wave) put in as its file, moved by what its grey box is moved from its solid's centre in `world/layout.json`; the wave stays a grey box. That is the reckoning the page had before the wave had a file.
- At every slot of the file's own `slots()` and, in each, at eleven places of the boat (nine places at the eighths of its line from its start to its end, its metre 10.5, a third of its line), the drawing of today has as many files of each other thing, the same file, at the same place and the same turn, compared with `!==` on every number: no tolerance.
- The others' rest equals the layout's centre exactly; the wave's lift is straight up and above zero.
- The try is not empty: it counts every slot and place, and the wave's file is drawn with every other beside it at some of them.
- The wave alone stands otherwise: wherever the escape has its grey box, its file is drawn lower than the box's move by the lift (within 1e-12), and nowhere else.
- Broken copies are caught: the others moved as the wave is moved (at least one fault for each other thing at each place where the wave is beside them); one of them left out. The state without the wave's file held against itself gives no fault.

## 4. Runs (one at a time, nothing beside them, in `out/work/wt-far2`)
- `npx tsc --noEmit`: rc 0 (`wave-hold/tsc.log`), run before the commit on the changed tree.
- `npx vitest run src/scenes/escape/made.test.ts`: 4:59:53 to 5:00:35 PM MT, rc 0, "Test Files 1 passed (1)", "Tests 8 passed (8)" (7 before; the new case 539 ms) (`wave-hold/made.log`).
- `npx vitest run src/scenes/escape/escape.test.ts` on the committed head: 5:03:13 to 5:03:49 PM MT, rc 0, "Test Files 1 passed (1)", "Tests 68 passed (68)" (`wave-hold/escape.log`).

## 5. Not run, not shown
- NOT run: the whole `npm test`, the build, determinism, the page tests, the other test files of the escape, any four. No draw, no bake, no still.
- NOT shown red on a changed `draw.ts`: no tracked file but the test was changed, so the old reckoning was not put back. Its red is shown on its own broken copies inside the case.
- No existing test line moved; no expect loosened or removed; no config line, no row, no file under `world/`, `kit/`, `references/`, `sound/`.
- The spray and the dusk stay not given; no look round on the wave. None of the three next rows is begun; no trial.

Free by df when written: 1467 MB.
