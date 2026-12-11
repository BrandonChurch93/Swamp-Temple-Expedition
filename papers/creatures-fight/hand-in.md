# creatures_builder: hand-in for n3808 (three stops for a person in the spider's hall)

Branch `agent/creatures-fight`, cut from main `5d548964c`, head `43679153e7f05f42580b71c601852884b1c835d7` (pushed): `220e2501e` (the three mends), `f0e4ac984` (the sweep is the hand's own), `43679153e` (merge of main's head `c636f3d40`, `--no-ff`). Only the spider's own files, its cases and `parts/PARTS.json`; no line of `config/`, `src/walk/` or `src/perform/`.

## What a person gains

1. He stands at the cut webs and does nothing: after 2.5 s the spider drops all the same and the fight goes on.
2. He backs a little (or not at all) and stands: once it has landed and come as far as it may, the spider rears wherever he stands in the hall.
3. A slow hand wins: a sweep of 300 px/s of the mouse hits.

## Mend 1, the time-out (n3787 point 1, n3808 point 1)

- Way: `src/creatures/spider/system.ts`, `case 'webs'`. When the drop is due and the walker is nearer than `fightGapM` to where it lands, the spider waits (slot `waits`, `waitsSince`). Once it has waited `standOffTicks` AND his feet are at least `clearM` from where its body comes down, it drops. Nearer than `clearM` it goes on waiting: it never drops onto him.
- Number: `standOffTicks` = 150 ticks = 2.5 s, read by code from config `creatures.spider.standOffSeconds`. Why: it is the wait the fight already has between a strike and the next rear; no new number.
- `clearM` = (the longer side of its body + `walk.bodyWidthM`) / 2, about 1.1 m: the same rule as `ontoWalkerFaults` of `tests/creatures/checks.ts`. At the cut webs he stands 1.4 m off (MEASURED: feet z -25.6, landing z -27).
- A walker who walks in under it while it falls is not stopped, as before.

## Mend 2, the rear without 8 m of backing (n3808 point 2)

- Way: `system.ts`, `case 'come'`. When it has come as far as it may, all feet planted, the table still stands at the cut webs and he is not backing up the hall this tick, the spider reports the table's going itself: `ctx.act({ verb: n.meets.verb })`, then rears. `n.meets` is the table's act from the cut webs to the rear that names no thing, found by code in `rig.ts` (today `roots.cutWebs:back`).
- No change in `src/walk/`: the act is the table's own and is reported through the same door the walk uses. A walker who backs all the way is told by the walk as before (place `roots.curtains`).

## Mend 3, the slow hand (n3808 point 3)

- The number that decides: `creatures.spider.build.hitSwingMps` = 2 m/s, `config/showcase.json` line 2177 at the merged head. NOT changed: `src/perform/whole.ts` line 3186 reads it for the performer's swing, and config is outside my label. No test line holds the old number.
- Mended by the rule that reads it (`system.ts` lines 179-197): while a hit may count (table at the opening, spider standing off or reared again by itself) a hit is the blade within `hitReachM` (1.3 m) of the body's ball AND either a one-tick move of `hitSwingMps` (as before) OR a sweep whose path within that reach is `sweepM` long. `sweepM` = `hipRadiusM` of the config (0.35 m), read by code.
- The path is the hand's own: the blade's move less the move of his feet in the same tick. A blade held out still and carried in by his step hits nothing (the existing case "counts a swing and not a hand that rests near" stands unchanged and is green).
- What a headset's hand is asked (by code): 0.35 m of the hand's own path within 1.3 m of the body's ball inside one stand-off of 2.5 s (0.14 m/s on average), or the old swing of 2 m/s in one tick (3.3 cm). Holding the blade still near it does nothing.

## Lines that read against each other (rule 8; neither settled silently)

- `kit/addenda/008` rule 10 ("There is no time-out, and that is meant"; "The 2.5 m governs") against n3787 / n3808 point 1. Built as the notes say; the 2.5 m still governs every drop that does not wait.
- The config's note on `hitSwingMps` ("a swing, and not a hand that only comes near") against n3808 point 3. Built so that a moving hand hits and a resting one does not.

## Cases

- New: `tests/creatures/spider-person.test.ts`, 5 cases on the as-built world. Red first on the code before the mends: `red-first-log.txt`, 5 of 5 red, RC 1 (case 4 is red there only because the old rig has no `meets` name).
- Changed, an existing case of `tests/creatures/spider.test.ts` ("drops only when the webs are cut into..."): the walker who stays is now run `spiderDropTicks + standOffTicks - 1` ticks instead of 1500 and the drop is asserted one tick on, with him at least `clearM` off; its other lines stand. No threshold of a check was changed.
- The full suite (`npx vitest run tests/creatures src/creatures`): at `f0e4ac984` 19 files, 155 cases, RC 0 (`full-3-log.txt`); at the merged head `43679153e` 19 files, 155 cases, RC 0 (`full-4-log.txt`).
- The hand-in log at `43679153e` (`hand-in-log.txt`): `node tools/parts.mjs --check` RC 0; `npx tsc --noEmit -p .` RC 0; the four spider files 42 cases RC 0; `npm run build` RC 0.
- At `220e2501e` the suite had one red (`full-2-log.txt`): the blade carried by his step counted as a sweep. `f0e4ac984` mends it in the code; the case is not touched.

## Page runs at `43679153e` (the built site of that head)

Workspace Chromium shell, headless, desktop device, preset at the cut webs, wheel 0 notches, mouse swept 100 px each side of the middle. Nothing judged by eye, no picture opened.

Stepped clock (`window.showcase.step(1)` a tick), all MEASURED:

| run | file | RC | set-backs | hits at tick | drop at tick (his z) | seconds of the world |
|---|---|---|---|---|---|---|
| backs to his place, 300 px/s | `page-far-300.txt` | 0 | 0 | 651, 909, 1167, 1424 | 90 (-23.67) | 23.7 |
| backs to his place, 480 px/s | `page-far-480.txt` | 0 | 0 | 651, 881, 1111, 1342 | 90 (-23.67) | 22.4 |
| backs to his place, 1200 px/s | `page-far-1200.txt` | 0 | 0 | 651, 853, 1055, 1257 | 90 (-23.67) | 20.9 |
| stands still at the cut webs, 300 px/s | `page-stands-300.txt` | 0 | 0 | 447, 673, 916, 1157 | 240 (-25.6) | 19.3 |
| backs a little (1.9 m) and stands, 300 px/s | `page-little-300.txt` | 0 | 0 | 377, 636, 894, 1152 | 90 (-23.67) | 19.2 |

Every run ends with the table in `roots.fallen`. Standing still: the spider waits from tick 90, drops at tick 240 (150 ticks on), rears at tick 319 where he stands.

Read with care: the first hit of the three runs that back to his place falls at the same tick (651) at every rate, and the fastest move of the blade's tip in each run is about 12.7 m/s in one tick. That is most likely the hand's jump as E is first held, a swing by the old rule; I did not look further. Hits 2 to 4 come every 258, 230 and 202 ticks at 300, 480 and 1200 px/s, and the longest path of a sweep within reach is 0.355 to 0.374 m, just past `sweepM`: those are the sweep's. The node case "a slow sweep hits" holds the blade under `hitSwingMps` at every tick and hits by the path alone.

Live clock (`mode=live`, the page's own clock): the page gives one, and in this headless shell it goes on at under one tick a second (MEASURED at `43679153e`: tick 28 to tick 92 in about four and a half minutes with the suite running beside it; in the second run, tick 33 at 6:54:33 PM MT and not yet tick 90 at 6:56:29 PM). A fight is about 1,150 ticks, so no run on the live clock came to its end here: the two runs were cut off by their time limit (exit 124). What they showed up to there agrees with the stepped runs (he backs, the drop comes at tick 92). Whether a person wins on the live clock in a real browser: UNKNOWN, not measured.

The runs at `220e2501e` before the second commit gave the same outcomes (RC 0 five times).

## The performer's whole take

The code of the fight changes what the spider's slot carries while a hit may count (`stood`, `sweptM`) and when it drops for a walker who stands. The whole-take cases of the suite are green. The stored bytes of the take: UNKNOWN, it was not performed again.

## Parts

`node tools/parts.mjs --check` RC 0. `parts/PARTS.json`: the kept sums of `rig.ts` in three rows of the spider moved; no state word changed, nothing marked built or complete.

## n3780 task 2 (by node: pass and set-back at the creatures' moments)

Written after this hand-in's head, not yet committed: `tests/creatures/passes.test.ts` (the spider: passes by the table's rows and walks on; a miss at the rear and a miss in the opening put him back at the cut webs on the row's point) and `tests/creatures/passes-take.part.ts` (the performer's whole take comes to every beat of the alligator and the spider and goes on, with no set-back). The whole take was running as this was written; a second report follows.
