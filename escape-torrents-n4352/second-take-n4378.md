# Report 110: the torrents' second take (note n4378, point 2)

Written 12:28 AM MT, Dec 12, 2026 by hero_second_builder. A first pass, unjudged: the deputy looks and scores. The row stays stand-in.

- Branch `agent/hero-escape-torrents`, head `a630ae9d668d` (one commit over `8544a3101`; main `8f8401fca` is in it).
- Waits on the lead as before: `src/scenes/escape/torrents.test.ts` proves other things than on main (four sources to eight, two longer lists, the spray's surface). Not touched in this take.

## The way chosen, the simplest

The pieces are the engine's plain opaque squares of `sizeM` metres; there is no round or soft piece in the contract. So the one way that changes no engine line: no piece larger than main's specks. Only four numbers of my own under `units.escape.build.torrents` of `config/showcase.json` moved; the tan, the three falls a wall, the counts and the speeds stand.

| number | main | first hand-in (8544a3101) | second take (a630ae9d6) |
|---|---|---|---|
| fall.sizeM | 0.015 | 0.04 | 0.015 |
| more[2].sizeM | none | 0.03 | 0.013 |
| more[3].sizeM | none | 0.022 | 0.011 |
| spray.sizeM | 0.012 | 0.028 | 0.012 |

## The side of a piece, by code (MEASURED)

`side-px.py` (beside this paper), raw output in `logs/side-px.log`. The still's camera is the layout's camera of S13; at 640 by 360 its focal length is 319.2 px. The left fall's foot with the water at the floor stands 3.06 m before the camera: 104.2 px a metre. With the water 0.5 m up: 3.19 m, 99.9 px a metre.

| piece | main | first hand-in | second take |
|---|---|---|---|
| first fall | 1.56 px | 4.17 px | 1.56 px |
| second fall | none | 3.13 px | 1.35 px |
| third fall | none | 2.29 px | 1.15 px |
| spray at the foot | 1.25 px | 2.92 px | 1.25 px |

## Count and cost

- In the air: 2,046 at most of the list's 2,048 (STATED by the numbers: counts and lives did not move; the case of `tests/scenes/hero-escape-torrents.test.ts` that holds the count is green).
- Cost, MEASURED, `pageDrawSeconds` of `escape.test`, preview, 1280 by 720, twice, nothing else running: main `4bf39c647` 163.155 and 164.845; this head 160.258 and 159.689. Mean 164.00 to 159.97, 2.46 percent lower; no rise, cap 5 percent. The spread from run to run is 1 to 2.4 percent, and the after holds main's later mends as well, so read it as no rise, not as a gain.

## Tests at a630ae9d6 (raw logs in `logs/`)

- `tsc-a630ae9d6.log` RC 0.
- `mine-a630ae9d6.log` RC 0, 29 passed: `tests/scenes/hero-escape-torrents.test.ts`, `src/scenes/escape/torrents.test.ts`, `tests/world/risen-water.test.ts` (unchanged), `tests/world/flying-water.test.ts`.
- `parts-check-a630ae9d6.log` RC 0; `npm run parts` wrote nothing new (2 stand-in as before).
- `build-a630ae9d6.log` RC 0; the two stills' logs.
- Not run by me: the quick list whole (n4377) and `tests/core/page.test.mjs`.

## The pair, same place, unmarked

- `escape-test.before-beside-after.640.jpg`: main `06aac2f4f` left, this head right.
- `escape-test.after-beside-S13.640.jpg`: this head left, S13 right.

My own look, a trial only and no score: the pieces read as fine tan specks along the falls and at each foot; I see no square. Against S13 the falls are still thin lines of specks over the made sheets, far from its thick torn mass: that is the made file's part (point 3), not the specks'.
