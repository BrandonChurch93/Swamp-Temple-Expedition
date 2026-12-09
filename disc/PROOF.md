# The door's disc: proof files (never merged)

Written 1:14 AM MT, Dec 9, 2026. Branch `agent/scenes-far-proof`, folder `disc/`. Nothing here is offered; nothing of it lands before the lead's measure.

## Heads

- main, as fetched when its stills were taken and again when this was written: `6bb9734b2f6eabc29a80b7a914661968aa74edeb`
- far (`agent/scenes-far`), the tree the far stills were drawn from: `97d596b21ac0137dce218cfd75fa13d84e826fd9` (the mend of the page fault). The branch's head is one commit later (9895fd5b: report text alone; `git diff --stat` between the two names `src/scenes/gate/REPORT-stone.md` alone).

## The stills (preview tier, 1280x720, PNG, unmarked; drawn on one machine, one at a time)

Stand-ins and ids: frame 951 (the last) of the scratch take, the disc fitted, the door shut. Judged: the view `gate.test` as the config names it (preset gate, tick 0), plain.

| file | tree | bytes | sha256 |
|---|---|---|---|
| `standins-gate-disc-main.png` | main: `6bb9734b2f6eabc29a80b7a914661968aa74edeb` | 5,632 | `5ed700d6f3ba81d8437e5e25254e8b9c6e0b2e5cbe2c2e8878acd7b0c0169821` |
| `ids-gate-disc-main.png` | main: `6bb9734b2f6eabc29a80b7a914661968aa74edeb` | 16,899 | `e73024d32bd046d425c0e3e42c12b4b82c1541afa115c2a2e7ef69508a87c39e` |
| `standins-gate-disc-far.png` | far: `97d596b21ac0137dce218cfd75fa13d84e826fd9` | 4,233 | `68b805a9cc4ff5564f364f11d091647fd91221122da9be013b0c2189bc89f360` |
| `ids-gate-disc-far.png` | far: `97d596b21ac0137dce218cfd75fa13d84e826fd9` | 16,487 | `e723cebbd26a22c588549854f693e7ceeca3fe2e2dccd3d60c56aeb425ed993b` |
| `judged-gate-test-main.png` | main: `6bb9734b2f6eabc29a80b7a914661968aa74edeb` | 1,351,627 | `a0da8de09c44dd684b933b0be019c165e5ee96c748d7a9e9dfaf49db899d9b67` |
| `judged-gate-test-far.png` | far: `97d596b21ac0137dce218cfd75fa13d84e826fd9` | 1,351,627 | `a0da8de09c44dd684b933b0be019c165e5ee96c748d7a9e9dfaf49db899d9b67` |

Free space, MEASURED by the script: main's three stills 1,490 MB before, 1,489 MB after; far's three stills (at the mended head) 1,487 MB before, 1,487 MB after. Floor 700 MB.

## MEASURED by code from the stills (`measure-stills.py`, result `stills-measure.json`; no picture opened)

- Stand-ins view, px of the flag's colour and its shades: main 24,118, far 0. The two pictures differ at 24,118 px, all inside x 528..717, y 360..549 (the hole); outside it no px differs and no px is flagged on either tree.
- Ids view, px of the colour of `hands.disc` and its shades: main 0, far 23,252 (100 or more asked). The door's own part: main 663,259, far 640,007.
- The gate's judged view, preview tier: 0 px differ; sha256 equal on both trees (the table). This is the preview tier; the film-tier proof of the 22 rows is not drawn yet (it waits for main's head from the deputy, n3379).

## A fault found by these stills, and its mend

The first far stills (from 0fc0d54f, the code of 156e5458) were byte for byte main's: the cylinder still stood in the hole on the page. Cause: the page carries the config cut to the keys the folders list; `tools.parts.handsUnit` is on no list; `discBuilt` handed back nothing on the page, and every test (whole config) was green. Mend 97d596b2: `src/scenes/gate/draw.ts` alone (+8 -5), the hands' unit from the hands' own exported name; no test line changed; my four folders green on it and on 9895fd5b. Those first stills are not kept as proof of anything.

PROPOSED, not committed (a new test line needs the lead's word): one case more in `src/scenes/gate/gate.test.ts`, wording NOT YET RUN:

```ts
it('hands the built disc back from the config as the page carries it (cut to the keys the folders list)', async () => {
  const cut = cutToPaths(named, pathsForFolders(await gatherConfigPaths(ROOT)));
  const onPage = discBuilt({ ...sources, config: cut as never });
  expect(onPage).not.toBeNull();
  expect(onPage).toEqual(discBuilt(sources));
});
```

Its broken copy: `draw.ts` as it stood in 156e5458 (the unit read from `tools.parts.handsUnit`): the first expect must be red there.

## The 22 judged rows: named beforehand (n3379)

Expected to change: NONE of the 22.

- No disc in the hole in the row's state (10 rows): landing.test, boardwalk.test, boardwalk.look, crossing.test, crossing.walker, causeway.test, causeway.head, gate.test, alligator.test, hands.test. MEASURED for the gate's lists of things (`lists-proof.json`: before and after the same at each of the 14 states with no disc); `gate.test` MEASURED above at the preview tier (0 px).
- The disc in the slot, the door rolled aside, turned 90 (12 rows): logrun.test, roots.test, roots.walker, roots.murals, flooded.test, flooded.under, sideroom.test, heart.test, escape.test, escape.walker, spider.test, spider.walker. In these states the disc lies at x 2.9, y 1.45, z -0.05..0.05 on the door's outer face (`disc-numbers.json`); each of these rows' cameras stands inside the temple at z -1.15 or deeper (the layout's cameras: z -1.15, -15.086, -32.861, -32.274, -36.677, -39.8; the murals' stop at z -16) and the cameras of the layout look further in, away from the door. So the disc should lie outside every one of these frames: STATED from the numbers, not drawn. If one of these twelve changes, I stop and write, as the lead says.

## Other files here

- `red-once.md`, `red-once.json`: every new expect red once on a broken copy (the lead's list: copy, line, red).
- `disc-numbers.json`: the two numbers. The built disc after its pose: 0.4 by 0.4 m across, 0.1 m through, at all 39 states with the disc (of 53), beside the cylinder's 0.4 by 0.1 m; the file's carved face (+y) goes to the world's +z, out of the door toward the forecourt.
- `take-gate-disc.take.json`, `take-gate-disc.inputs.json`, `take-gate-disc.page.json`, `take-gate-disc.log.json`: the scratch take (preset gate, seed 1936, 1,779 inputs, 952 frames); never on the batch line. `scratch-disc.sh`: the draw, to repeat it (`bash scratch-disc.sh <ref> <label>`).
