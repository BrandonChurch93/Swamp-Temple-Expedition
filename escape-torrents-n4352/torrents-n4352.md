# The escape's torrents: each wall's one fall as a few along the lip (report 109, on note n4352)

Hero (hero_second_builder), Dec 12, 2026, 12:18 AM MT. A first pass, unjudged; the row reads stand-in and was not turned;
nothing here is marked built or complete. Labels: MEASURED (run or counted by me), STATED (another's paper), UNKNOWN.

## For the lead's ruling first: what a test proves changed

`src/scenes/escape/torrents.test.ts` (the old case of the torrents' flying water), three places:

1. The spray's surface: the case held `foam` for the two sprays; it now holds every source to `torrent-water`
   (n4352 point e; commit 1d21c4627, shown red once on the old value, log `logs/tan-red-1d21c4627.log`, RC 1:
   "expected 'foam' to be 'torrent-water'").
2. The count of sources a part hands: was `dressing x sides x 2` (4), now `dressing x sides x (2 + more.length)` (8).
3. Two lists of piece names (`left.fall, left.spray, right.fall, right.spray`) now end with the further falls
   (`left.fall.2, left.fall.3, right.fall.2, right.fall.3`); the four first stand first as they did.

No check was loosened or removed: every other line of that case runs as it was, and the lines "a side whose lip the
water has reached hands nothing" hold unchanged. The further falls have a case of their own, by addition:
`tests/scenes/hero-escape-torrents.test.ts` (4 cases; shown red once before the code, commit 25f82d453, log
`logs/further-red-25f82d453.log`, RC 1, 3 failed).

## The branch

`agent/hero-escape-torrents`, head 8544a3101dc56d76c1ffdec489287733a68bff68 (main 8f8401fca merged in, never rebased). Commits of mine:
1d21c4627 (tan, test step), b9ece3654 (tan, config step), 25f82d453 (further falls, test step), 8ab16bc30 (the
build), 168000401 (smaller squares), merges dc0060824 (main 285082067), 484caff13 (main 06aac2f4f) and 8544a3101 (main 8f8401fca).
Files against main: `config/showcase.json` (one line: `units.escape.build.torrents`), `src/scenes/escape/torrents.ts`,
`src/scenes/escape/torrents.test.ts`, `tests/scenes/hero-escape-torrents.test.ts` (new), `parts/PARTS.json` (as
`npm run parts` writes it: the sum of torrents.ts; the row's state reads `stand-in`).
The made file `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb` stays, untouched.

## What a visitor gains

In the escape, at each side wall, the water that flies off the lip was one thin run of white specks with a white
puff at its foot. It is now three runs from the same lip at three speeds (2.95, 2.6 and 2.25 m/s), of tan squares
of 4, 3 and 2.2 cm, so the arc between the wall and the first fall's foot holds flying water and is seen to run;
the spray at the foot wears the fall's tan (2.8 cm). What it does not yet do (my own trial look, not a score): the
squares are plain flat squares, and read as such close by; S13's falls are torn sheets with a churn at the foot.
A first trial with squares of 12, 8 and 5 cm read as flat cards and was made smaller before this hand-in.

## The count in the air

Per side: first fall 320/s x 0.8 s = 256, further falls 2 x 256, spray 425/s x 0.6 s = 255. Both sides: 2,046 at
most, of the 2,048 a list may have (`PARTICLES_MOST_LIST`); 256 or 255 a source, of the 512 a source may have.
MEASURED at tick 600: 1,957 in the air (240, 255, 242, 255, 239, 241, 243, 242). Before: 2,044 at most (4 sources).

## The cost (n4352 point b; cap 5 percent of the frame's time at the escape's view)

MEASURED, `pageDrawSeconds` of the still's own paper, view `escape.test`, preview tier, 1280 by 720, my machine
(software drawing), each drawn twice with nothing else running:

| what | run 1 | run 2 | mean |
|---|---|---|---|
| before: main 4bf39c647 | 163.155 s | 164.845 s | 164.00 s |
| first sizes (12/8/5 cm; 6 cm spray), 8ab16bc30 | 161.780 s | 157.887 s | 159.83 s (-2.5%) |
| handed in (4/3/2.2 cm; 2.8 cm spray), 484caff13 | 159.506 s | 161.470 s | 160.49 s (-2.1%) |

No rise is measured: both after pairs are a little faster than the before pair, which is inside what two runs of one
build differ by here (1.0 to 2.4 percent). So the cost is under the cap, and the first fallback (fewer and smaller)
is not called. Two things read against a clean measure, named: (1) the handed-in head has main 06aac2f4f merged in
(the feet's foam mend, far's murals), the before pair is of main 4bf39c647, so the after holds more than my change;
(2) my machine draws by software, about 160 s a frame, engine's paper (agent/core-state-report 8c4c37ddd,
particle-cost.md) has about 112 s. By engine's line (STATED: cost follows covered area; 2,074 patches of 0.15 to
1.2 m cost +6.5 percent) 2,046 squares of 2.2 to 4 cm cover far less than a hundredth of that area.

## The numbers (n4352 point c): each of mine under `units.escape.build.torrents`, before and after

| number | before | after |
|---|---|---|
| `spray.surface` | "foam" | "torrent-water" |
| `fall.perSecond` | 640 | 320 |
| `fall.sizeM` | 0.015 | 0.04 |
| `spray.perSecond` | 850 | 425 |
| `spray.sizeM` | 0.012 | 0.028 |
| `more` (new) | none | `2`: speedMps 2.6, scatterMps 0.2, perSecond 320, lifeS 0.8, sizeM 0.03; `3`: speedMps 2.25, scatterMps 0.3, perSecond 320, lifeS 0.8, sizeM 0.022; both `torrent-water` |
| `moreLeastDropM` (new) | none | 0.25 |

Not touched: `lips`, `pullMps2` 9.81, `fall.speedMps` 2.95, `fall.lifeS` 0.8, `fall.scatterMps` 0.1, `spray.upMps`
3.6, `spray.scatterMps` 0.1, `spray.lifeS` 0.6, `spray.halfWidthM` 0.2, the place the spray is born at.

No number of mine moves a foot. The further falls stand after the four first sources in the list, are born in
the lip (not at the water's line), and are held back once the water stands within `moreLeastDropM` (0.25 m, over
the look's `water.mirrorKeepUnderM` 0.12) under their lip, so none is ever born at the water's height; the case
"moves no foot" of my test sweeps the water from the hall's floor to over the lips and holds `feetOf`
(src/world/pool.ts) equal to what the four first sources give alone, and catches a copy that hands the further
falls at every height. `tests/world/risen-water.test.ts`: MEASURED green, unchanged from main 06aac2f4f, 11 passed
at 484caff13 (`logs/risen-484caff13.log`). `config/look.json` not touched.

## The spray's tan (n4352 point e)

One named colour: the look's row `torrent-water` (0.27 / 0.185 / 0.11), the fall's own; the same tolerance as the
old case (the name held exactly, `toEqual`); the new case shown red once on the old white (`logs/tan-red-1d21c4627.log`).
Record line, why, by S13: "at the foot of each fall S13 shows a churn of pale tan to cream foam, the fall's brown
made lighter, white only in small glints".

## Tests (raw logs with WHO, HEAD, COMMAND, RC under `logs/`)

At 484caff13, MEASURED: tsc RC 0; `tests/scenes/hero-escape-torrents.test.ts`, `src/scenes/escape/torrents.test.ts`,
`src/scenes/escape/made.test.ts`, `tests/world/flying-water.test.ts`: 27 passed, RC 0; `tests/world/risen-water.test.ts`
11 passed, RC 0; `npm run parts -- --check` RC 0 (2 stand-in, 344 built: the torrents' row among the stand-ins);
the quick list whole: 3,184 passed, 1 expected fail, 2 skipped, RC 0 (`logs/quick-484caff13.log`).
At 8ab16bc30 the whole of `src/scenes/escape` ran with one red: `src/scenes/escape/site-config.test.ts` asks for a
built `dist/`, and my test tree holds none (it is built only in the other tree, for stills): run at 8544a3101 in that other tree with its `dist/` built of that head, 4 passed, RC 0 (`logs/site-config-8544a3101.log`).
At 8544a3101 (the head), MEASURED: tsc RC 0; my new case, the old case, `tests/world/risen-water.test.ts` and
`tests/world/flying-water.test.ts`: 29 passed, RC 0; `npm run parts -- --check` RC 0. The quick list whole was
started on 8544a3101 and stopped by me a minute later on the deputy's note n4377 ("you do not run it whole
again"): `logs/quick-8544a3101.log` is no result.
Cases by file, main against the head: `src/scenes/escape/torrents.test.ts` 8 and 8;
`tests/scenes/hero-escape-torrents.test.ts` none and 4. No other test file is touched.
`tests/core/page.test.mjs`: not run by me.

## The pictures (n4352 point f): plain, nothing drawn on them, sizes by code

- `escape-torrents-n4352/escape-test.before-beside-after.640.jpg` on `agent/hero-report`: 1292 by 360 px, 155060 bytes, read by code.
- `escape-torrents-n4352/escape-test.after-beside-S13.640.jpg` on `agent/hero-report`: 1292 by 360 px, 153352 bytes, read by code.

Each half is a whole still made smaller to 640 by 360, a plain black gap of 12 px between; no line, mark, cell or
word is on either (made by `pair.py`, beside this paper). Left of the first: main 06aac2f4f, the same view (one
still, drawn while the quick list ran: its time is not a cost measure). The after is `after-484caff13-1`, of
484caff13; the head 8544a3101 differs from it by main's batches 153 and 154 alone (no file of mine), not drawn again.
MEASURED by `pair.py` at the size drawn: 41,806 of 921,600 pixels differ by more than 8 of 255 in a channel (4.54
percent), all between x 177 and 1,200; over those pixels the mean colour is 136.8 / 115.2 / 85.5 before, 150.0 /
121.9 / 85.8 after, 137.9 / 115.6 / 95.6 in S13: the after is lighter there than S13.

## Disks

MEASURED at 12:17 AM MT: work disk 536 MB free (line 500), memory disk 2,162 MB free (line 2,000); nothing of this went to the memory disk. The work disk stood at 663 MB before the three merges of main and their fetches.
