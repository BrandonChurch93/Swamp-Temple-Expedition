# Look lock: a DRAFT for `kit/PROGRESS.md`

Written 6:46 PM MT, Dec 13, 2026 (the clock) by `look_builder`, on the helper's note n4815 of Dec 13, 2026, 5:08 PM MST. A draft on a report branch. It changes no file of `main`; the helper reads it against its sources and enters it. Nothing in it is called approved, built or finished.

Its state, by the lead's ruling in the helper's note n4827 of Dec 13, 2026, 5:27 PM MST: a DRAFT. It enters what has a record, each figure with its source, and names its 17 gaps open. It is not called locked, and nothing in it is marked done.

What it answers: `kit/08-BUILD-ORDER.md`, Phase 3, line 142 (B:142): "It writes "Look lock" in `kit/PROGRESS.md`: settings, what worked and its cost, the result of every method test with its numbers, and recipes for black water, fog and rays, rotten wood, moss, trunks, roots and vines, worn stone, the lantern's light and creature skin, for the units of Phase 4."

## How to read it

- Every source is read at `main` `bd5306b0551f21230a57eeaf6c63a57edf274963`. Short names: `P:n` is `kit/PROGRESS.md`, line n; `F:n` is `kit/FAULTS.md`; `L:n` is `config/look.json`; `S:n` is `config/showcase.json`; `B:n` is `kit/08-BUILD-ORDER.md`; `M:n` is `kit/03-METHOD.md`; `R:n` is `pipeline/blender/look/records/report-look_builder.md`; `H:n` is `pipeline/blender/causeway/sample/REPORT.md`. A commit is named by its short hash on `main`.
- Labels. MEASURED: a count or a run that the source names as measured, by whom the source says. MEASURED (read): I read the value in the file at that line; it says that the file holds the number and nothing about how good the number is. STATED: a word, an eye's reading or a claim of the source with no measure behind it there. ESTIMATE: worked out, with the sum shown. UNKNOWN: not known from these records.
- "No record found" means: my searches of the sources above found none. `kit/PROGRESS.md` was searched by words, never read whole, so a record under other words may stand there; each such search is named in the list of gaps.
- I ran nothing for this draft: no build, no still, no test. No number here is new.

## Where the phase stands

- Phase 3 reads "pending" and Phase 2 "in progress" (P:333, P:332; MEASURED (read)). "Look lock" reads "none" (P:555; MEASURED (read)).
- The look-sample unit `boardwalk` reads "not started", 0 rounds, no score (P:346; MEASURED (read)). Review stop 1 reads "not reached" (P:10; MEASURED (read)).
- So this draft locks nothing that a round has judged. It writes down the numbers the look stands on today and what the records say of each method test.

## 1. The settings

The look's numbers stand in `config/look.json`, 6,219 lines (MEASURED, `wc -l`). Its head note (L:2): "Every number here is the build's starting number until a note says it was measured." 1,983 lines of the file hold the words "starting number" and 197 lines the word MEASURED (MEASURED, counted by `rg -c`). Whether a number below is at its picture's value: UNKNOWN, no round has judged it.

### Tiers and formats (`config/showcase.json`)

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `tiers.rough.samples` | 1 | S:2735 | MEASURED (read) |
| `tiers.preview.samples` | 4 | S:2739 | MEASURED (read) |
| `tiers.film.samples` | 16 | S:2743 | MEASURED (read) |
| `formats.sceneStill` | {width: 2720, height: 1530} | S:2715 | MEASURED (read) |
| `formats.captureFovDegrees` | 70 | S:2729 | MEASURED (read) |
| `quality.clipSeconds` | 8 | S:133 | MEASURED (read) |
| `clock.tickHz` | 60 | S:2703 | MEASURED (read) |
| `walk.eyeHeightM` | 1.65 | S:1733 | MEASURED (read) |
| `method.scenery` | baseline | S:2578 | MEASURED (read) |
| `method.heroMeshes` | script | S:2580 | MEASURED (read) |

### Light groups

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `lightGroups.sun.strength` | 12 | L:6 | MEASURED (read) |
| `lightGroups.sun.colour` | [1, 0.7, 0.42] | L:8 | MEASURED (read) |
| `lightGroups.sky.strength` | 1.1 | L:16 | MEASURED (read) |
| `lightGroups.sky.colour` | [0.49, 0.545, 0.63] | L:18 | MEASURED (read) |
| `lightGroups.sky.groundColour` | [0.42, 0.35, 0.26] | L:24 | MEASURED (read) |
| `lightGroups.sky.awayFromSunColour` | [0.5, 0.53, 0.52] | L:30 | MEASURED (read) |
| `lightGroups.openings.strength` | 4 | L:38 | MEASURED (read) |
| `lightGroups.openings.colour` | [1, 0.9, 0.72] | L:40 | MEASURED (read) |
| `lightGroups.lantern.strength` | 8 | L:48 | MEASURED (read) |
| `lightGroups.lantern.colour` | [1, 0.6, 0.3] | L:50 | MEASURED (read) |
| `lightGroups.lantern.reachM` | 5.5 | L:56 | MEASURED (read) |
| `lightGroups.lantern.flickerShare01` | 0.07 | L:58 | MEASURED (read) |
| `lightGroups.lantern.flickerHz` | 7 | L:60 | MEASURED (read) |
| `lightGroups.lantern.fogScatter` | 0.05 | L:62 | MEASURED (read) |
| `lightGroups.lantern.nearM` | 0.25 | L:64 | MEASURED (read) |
| `lightGroups.lantern.leastM` | 3 | L:66 | MEASURED (read) |
| `lightGroups.dusk.strength` | 0.6 | L:70 | MEASURED (read) |
| `lightGroups.dusk.colour` | [0.24, 0.3, 0.5] | L:72 | MEASURED (read) |

### Exposure, tone curve, grade, shadow, lens, dust, stand-ins

`exposure.byArea` holds 1 for each of the eleven areas 1, 2, 2a, 3, 4, 5, 6, 7, 7a, 8, 9 (L:82; MEASURED (read)).

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `exposure.easeSeconds` | 1.5 | L:96 | MEASURED (read) |
| `exposure.blendM` | 0 | L:98 | MEASURED (read) |
| `toneCurve.a` | 2.51 | L:557 | MEASURED (read) |
| `toneCurve.b` | 0.03 | L:559 | MEASURED (read) |
| `toneCurve.c` | 2.43 | L:561 | MEASURED (read) |
| `toneCurve.d` | 0.59 | L:563 | MEASURED (read) |
| `toneCurve.e` | 0.14 | L:565 | MEASURED (read) |
| `grade.shadowTint` | [1, 1, 1] | L:570 | MEASURED (read) |
| `grade.highlightTint` | [1.02, 1, 0.99] | L:576 | MEASURED (read) |
| `grade.saturation` | 1.06 | L:582 | MEASURED (read) |
| `grade.contrast` | 1 | L:584 | MEASURED (read) |
| `grade.vignette` | 0.18 | L:586 | MEASURED (read) |
| `grade.grain01` | 0.012 | L:588 | MEASURED (read) |
| `shadow.mapSize` | 4096 | L:725 | MEASURED (read) |
| `shadow.bias` | -0.0015 | L:727 | MEASURED (read) |
| `shadow.normalBias` | 0.12 | L:729 | MEASURED (read) |
| `shadow.marginM` | 6 | L:731 | MEASURED (read) |
| `shadow.fogBias` | 0.0008 | L:733 | MEASURED (read) |
| `shadow.sunDistanceM` | 90 | L:735 | MEASURED (read) |
| `lens.apertureM` | 0 | L:1595 | MEASURED (read) |
| `lens.focusM` | 8 | L:1597 | MEASURED (read) |
| `lens.nearM` | 0.1 | L:1599 | MEASURED (read) |
| `lens.farM` | 700 | L:1601 | MEASURED (read) |
| `dust.perCubicM` | 8 | L:1580 | MEASURED (read) |
| `dust.sizeM` | 0.004 | L:1582 | MEASURED (read) |
| `dust.brightness` | 1 | L:1584 | MEASURED (read) |
| `standIn.albedo01` | 0.25 | L:1589 | MEASURED (read) |
| `standIn.roughness01` | 0.95 | L:1591 | MEASURED (read) |

### Fog (the outside's air)

`fog.marchStepsByTier`: rough 12, preview 24, film 48 (L:615 to L:619; MEASURED (read)).

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `fog.densityPerM` | 0.05 | L:593 | MEASURED (read) |
| `fog.lowFalloffM` | 6 | L:595 | MEASURED (read) |
| `fog.highShare01` | 0.5 | L:597 | MEASURED (read) |
| `fog.noiseScalePerM` | [0.035, 0.07, 0.035] | L:599 | MEASURED (read) |
| `fog.driftPerSecond` | [0.011, 0.002, 0.006] | L:605 | MEASURED (read) |
| `fog.noiseFloor01` | 0.45 | L:611 | MEASURED (read) |
| `fog.noiseGain` | 1.1 | L:613 | MEASURED (read) |
| `fog.maxDistanceM` | 150 | L:621 | MEASURED (read) |
| `fog.sunScatter` | 0.34 | L:623 | MEASURED (read) |
| `fog.skyScatter` | 0.028 | L:625 | MEASURED (read) |
| `fog.forwardG` | 0.82 | L:627 | MEASURED (read) |
| `fog.forwardShare01` | 0.2 | L:629 | MEASURED (read) |
| `fog.wideG` | 0.35 | L:631 | MEASURED (read) |
| `fog.wideShare01` | 0.3 | L:633 | MEASURED (read) |
| `fog.noiseSide` | 32 | L:635 | MEASURED (read) |
| `fog.noiseOctaveShares` | [0.55, 0.3, 0.15] | L:637 | MEASURED (read) |
| `fog.noiseContrast` | [0.2, 0.8] | L:643 | MEASURED (read) |
| `fog.nearClearM` | 6 | L:648 | MEASURED (read) |
| `fog.nearFullM` | 16 | L:650 | MEASURED (read) |
| `fog.nearShare01` | 0.08 | L:652 | MEASURED (read) |
| `fog.sunPale01` | 0.5 | L:654 | MEASURED (read) |

The air by place, `fog.byArea` (rows for the areas 1, 2a and 3; no row for the other areas, where the numbers above stand, L:657, the note of the table):

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `fog.byArea.1.densityPerM` | 0.05 | L:659 | MEASURED (read) |
| `fog.byArea.1.skyScatter` | 0.52 | L:661 | MEASURED (read) |
| `fog.byArea.1.sunScatter` | 0.8 | L:663 | MEASURED (read) |
| `fog.byArea.1.sunPale01` | 0.1 | L:665 | MEASURED (read) |
| `fog.byArea.1.ambientTint` | [1.5, 1.1, 0.7] | L:667 | MEASURED (read) |
| `fog.byArea.1.fromEdgeM` | [12, 20] | L:673 | MEASURED (read) |
| `fog.byArea.2a.densityPerM` | 0.03 | L:680 | MEASURED (read) |
| `fog.byArea.2a.skyScatter` | 0.085 | L:682 | MEASURED (read) |
| `fog.byArea.2a.sunScatter` | 0.4 | L:684 | MEASURED (read) |
| `fog.byArea.2a.sunPale01` | 0.25 | L:686 | MEASURED (read) |
| `fog.byArea.2a.ambientTint` | [1.9, 1.0, 0.45] | L:688 | MEASURED (read) |
| `fog.byArea.2a.fromEdgeM` | [0, 3] | L:694 | MEASURED (read) |
| `fog.byArea.3.densityPerM` | 0.025 | L:701 | MEASURED (read) |
| `fog.byArea.3.skyScatter` | 0.1 | L:703 | MEASURED (read) |
| `fog.byArea.3.sunScatter` | 0.1 | L:705 | MEASURED (read) |
| `fog.byArea.3.sunPale01` | 0.0 | L:707 | MEASURED (read) |
| `fog.byArea.3.ambientTint` | [0.5, 0.9, 1.3] | L:709 | MEASURED (read) |
| `fog.byArea.3.fromEdgeM` | [3, 7] | L:715 | MEASURED (read) |

### Sky

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `sky.horizonColour` | [0.6, 0.54, 0.5] | L:740 | MEASURED (read) |
| `sky.zenithColour` | [0.34, 0.36, 0.36] | L:746 | MEASURED (read) |
| `sky.zenithAtUp01` | 0.55 | L:752 | MEASURED (read) |
| `sky.strength` | 0.6 | L:754 | MEASURED (read) |
| `sky.sunGlow` | [0.5, 4, 1.2, 24, 14, 900] | L:756 | MEASURED (read) |
| `sky.domeRadiusM` | 300 | L:765 | MEASURED (read) |
| `sky.domeSides` | 48 | L:767 | MEASURED (read) |
| `sky.byArea.1.horizonColour` | [1.0, 0.8, 0.5] | L:772 | MEASURED (read) |
| `sky.byArea.1.strength` | 2.0 | L:778 | MEASURED (read) |
| `sky.byArea.2a.horizonColour` | [1.0, 0.7, 0.36] | L:782 | MEASURED (read) |
| `sky.byArea.2a.strength` | 1.2 | L:788 | MEASURED (read) |
| `sky.byArea.3.horizonColour` | [0.5, 0.36, 0.2] | L:792 | MEASURED (read) |
| `sky.byArea.3.strength` | 0.25 | L:798 | MEASURED (read) |
| `sky.byArea.3.sunGlow01` | 0.0 | L:800 | MEASURED (read) |

### Inside: the carried light, shafts and mist (the keys with one number)

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `inside.shaftState` | sun shaft | L:103 | MEASURED (read) |
| `inside.shaftHalfWidthM` | 0.6 | L:156 | MEASURED (read) |
| `inside.shaftFromM` | 30 | L:158 | MEASURED (read) |
| `inside.shaftSoft01` | 0.35 | L:242 | MEASURED (read) |
| `inside.shaftEdgeSoftM` | 0.1 | L:244 | MEASURED (read) |
| `inside.shaftCutCells` | 256 | L:246 | MEASURED (read) |
| `inside.bounce01` | 0.12 | L:248 | MEASURED (read) |
| `inside.lanternTimes` | 1.5 | L:312 | MEASURED (read) |
| `inside.lanternLeastM` | 1.5 | L:328 | MEASURED (read) |
| `inside.mistPerM` | 0.01 | L:330 | MEASURED (read) |
| `inside.lowMistPerM` | 0.015 | L:332 | MEASURED (read) |
| `inside.lowMistHeightM` | 0.5 | L:334 | MEASURED (read) |

`inside.lanternTimesByArea` holds one row, area 7a, `times` 0.5 (L:316; MEASURED (read)). The other keys of `inside` are tables by area or by opening (L:101 to L:554) and are not copied here.

### Not on `main`: two tries on my branches

- `agent/look-landing-light` `c42023c4a9f95d0a5bf073800b83cd6c7ce38967`: the landing's row 1 of the air (skyScatter 0.36, sunScatter 0.7, sunPale01 0, ambientTint [1.0, 1.0, 0.76], a new tint [1.0, 0.47, 0.1]). Handed in Dec 12, 6:15 PM MST as a try; it waits on a reading and the lead's ruling. MEASURED on its still beside S01 by me (paper: `agent/look-light-report` `25e7552ea`, `landing/REPORT.md`): the whole frame 87, 76, 56 against the picture's 119, 103, 85: darker.
- `agent/look-boardwalk-light` `8e9450980c031b0084c6735705ba3f4bd78ebfbd`: `exposure.byArea."2"` 1 to 1.35, a try. MEASURED by me on its still beside S02 (my mail of Dec 12, 6:34 PM MST, kept on my machine; in no branch): the whole frame 84, 73, 56 against the picture's 117, 102, 78: darker. A row of the air and sky for area 2 waits on the lead's ruling and is in no commit.
- Neither is a setting of the look until it lands.

## 2. What worked and its cost

### The method in use

- `method.scenery` is "baseline" and `method.heroMeshes` is "script" (S:2578, S:2580; MEASURED (read)). No paid service for shapes or scenery is in use (STATED by those two keys; B:128, B:129).
- The sun on surfaces is drawn with one shadow map, and the fog is marched through that map (commit `f8d660502`, its message; STATED). `shadow.mapSize` 4096 (L:725; MEASURED (read)).
- No record found that any light group of the world as it stands is baked. The one bake on record is Phase 0's test of the `sun` group on the heavy test scene (P:498 to P:500). `config/look.json` names no bake of light (MEASURED: `rg -i bake` finds the word in six notes, all on models or surfaces).
- Surfaces are dressed by the name of a model's material (commit `06ad663b6`, its message; STATED). `surfaces.byName` holds 67 rows (L:1879; MEASURED, counted from the file).
- A model's point colours carry masks, never a colour: red adds moss by `surfaces.mossMask01`, blue says a hollow (commit `06ad663b6`, its message, and P:630; STATED).
- The air by place moves its own area alone: with three keys of row 1 moved, `boardwalk.test`, `boardwalk.look`, the crossing, the causeway and the gate drew the same bytes as before (R:17; MEASURED by me, Dec 8, rough tier).
- Inside, the carried light got a least distance and a strength of its own (`inside.lanternLeastM` 1.5, `inside.lanternTimes` 1.5), after 3 m outside lit wall, floor and roots alike, "an even flood, no pool" (R:1585, R:1623; MEASURED by me, Dec 4, rough tier, scratch trees).

### What it cost

| What | Figure | Source | Label |
| --- | --- | --- | --- |
| Quality clock used | 74.8 of 108.0 hours, 33.2 left, at the tick of Dec 11, 2026, 11:01 PM MT | P:314, P:315 | MEASURED (by `npm run clock`, as the file says) |
| Hours added on Brandon's word | 72.0, in 2 times | P:317 | MEASURED (read) |
| Build time | 108.7 hours (Phase 0: 3.0; Phase 1: 2.7; Phase 2: 103.1) | P:320 | MEASURED (as the file says) |
| Seconds a frame, heavy test scene (813 plain pieces, a stand-in), 4 CPUs, software, at `ab24e5a`: 1280x720 | rough 1.576, preview 4.708, film 16.914 | P:487, P:491 | MEASURED by `engine_builder`, Dec 2 |
| The same, 2720x1530 | rough 4.338, preview 14.255, film 52.387 | P:492 | MEASURED by `engine_builder` |
| The same, 3840x2160 | rough 7.494, preview 24.958, film 93.633 | P:493 | MEASURED by `engine_builder` |
| The same scene on 2 CPUs | rough 1280x720 3.96 s; preview 1280x720 about 9 to 10 s; film 2720x1530 103.4 s | P:495 | MEASURED by the lead |
| A whole-film preview (5,400 frames, preview tier, 1280x720) | about 7.1 hours, one process, one 4-CPU machine | P:496 | ESTIMATE (the file's own, on the test scene) |
| The final render (5,400 frames, film tier, 3840x2160) | about 140.4 hours, one process, one 4-CPU machine | P:497 | ESTIMATE (the file's own, on the test scene) |
| The world as it stood, film tier, 1280x720, Dec 4 (batch 26's tree at `3be89b13`) | `boardwalk.look` 167.90 s; `boardwalk.test` 135.80 s, each for one still with its load | R:1824 | MEASURED by me; the machine's CPU count is not in that line: UNKNOWN |
| The world on that branch, preview tier, 1280x720, Dec 12 (the drawing machine) | 108.60 s for one still of the landing on `c42023c4a` | `agent/look-light-report` `25e7552ea`, `landing/runs.txt`, line 13 | MEASURED by the drawing machine; not on `main` |
| Seconds a frame of the world as it stands, in a run (not one still with its load) | no record found | | UNKNOWN |
| The fog's march | 12, 24, 48 steps a ray by tier; at the rough tier 12 steps read "the upper fog grainy" and 48 "smooth" | L:615 to L:619; P:117 | MEASURED (read); STATED (the lead's eye, Dec 3) |
| A light bake, `sun` group of the test scene, 1024x1024 at 64 samples | 61.0 s on 2 CPUs; 29.4 s on 4 CPUs; 0.566 microseconds a covered texel a sample | P:499, P:500; `pipeline/blender/look/records/step14-sun-bake.md` | MEASURED by the lead and by `tools_builder`, Dec 2 |
| A bake of the whole world, four groups, 32 texels a metre | 0.75 hours at 64 samples, 3.0 at 256, one 4-CPU machine | P:501 | ESTIMATE (the file's own; its density is ASSUMED there) |
| The sample head's film file on `main` | 9,532,320 bytes of a bound of 10,485,760 | `git ls-tree -l bd5306b05`; the bound H:54 | MEASURED |

### What did not work, as the records say

- Dec 4, by the kit's measure (`npm run measure`), film tier, 1280x720: `boardwalk.look` beside LOOK: light, mean difference -0.01443, unsigned 0.04365; darkest to brightest patch 0.42502 against LOOK's 0.31187; colour, mean distance 32.64, largest 99.56. `boardwalk.test` beside S02: light -0.11283; span 0.44069 against 0.65236; colour 59.91, largest 117.84 (R:1825; MEASURED by me). The frame had 240 stand-in pieces drawn grey (R:1824). No later run of that measure on these two views was found.
- Dec 8, a status still: the boardwalk "the nearest to its picture; cold grey-green where the picture is warm" (P:290; STATED, the helper's eye, preview tier).
- Dec 11, two reviewers on the film still of `alligator.test` and on the boardwalk's: "No mist, light shafts or depth as in p3; murky brown, hard shadow streaks" (p3 was S02), both at phone size; the two were reused and so not fresh (F:111; STATED). These words are owed as rows to the boardwalk's list at its own round (F:111).
- The carried light inside is "pale tan where S07's is deep orange" (R:1585; STATED, my eye, Dec 4).

## 3. The eight method tests

B:125: each test "ends in a number, a still or clip, and a line in the Look lock". B:140: where a test falls short the build takes the named fallback, logs it and tells the manager on a `FOR THE MANAGER:` line. Of the 37 lines of `kit/PROGRESS.md` with those words, one names a method test's matter: the length of the play (P:955). The parts register reads "0 fallback" (P:916, Dec 11; MEASURED by the parts command, as that line says).

### 3.1 The place (B:127)

- Asked: the boardwalk by the baseline method, with sculpted detail baked to maps and pieces placed by seed, judged beside LOOK.
- Result on record: no score. The unit reads "not started", 0 rounds (P:346). A reading, not a score: 4, by the walk builder's eye alone at phone size, Dec 11, 7:18 PM MT (P:364, P:367; STATED).
- Numbers: the measure of Dec 4 beside LOOK and S02 in section 2 (R:1825; MEASURED). Stills: `boardwalk.look` drawn on `main` `4a71b6ba`, preview tier, 1280x720, sha256 `3fa2b59bf9ff78e420f8787982efdeba7146a5a8d2ced8e49550ae2a594fb52b` (P:290; MEASURED there).
- The state of the two stills: preset `setback.boardwalk.end`, tick 479 (S:1004, S:994; the rulings P:636 point 4 and P:637 point 2; MEASURED (read)).
- Detail baked to maps, pieces by seed: the unit names its table of models under `units.boardwalk.build.models` (P:630, point 2; STATED). A count of baked maps or of seeded pieces for the boardwalk: no record found.
- Fallback (S:2589, row 1: narrower views, more fog, dark and depth of field): no record found that it was taken. `lens.apertureM` is 0 (L:1595; MEASURED (read)).

### 3.2 Scenery from the pictures (B:128)

- Not run. `method.scenery` reads "baseline" (S:2578; MEASURED (read)), and B:128 says: "While `method.scenery` reads "baseline", this test is not run".

### 3.3 One hero thing (B:129)

- Asked: one causeway head, sculpted by script from its sheet T-G, with its surface, far off in `boardwalk.test` and in a close still at the film tier beside its sheet.
- The head: the near left head wrapped in roots; its roots belong to the test (P:628, point 1; STATED, the lead's ruling of Dec 3).
- Numbers of the take the head's report describes (v95, Dec 4): film file 9,334,132 bytes; stone 102,234 triangles and 64,578 points; roots 65,901 triangles and 62,651 points; 169,319 triangles in all (H:54; MEASURED by `hero_builder`). The film file on `main` today is 9,532,320 bytes (`git ls-tree -l bd5306b05`; MEASURED): a later take than v95. Which take: UNKNOWN from the records read; P:891 (Dec 11) calls the shipped file "the earlier bake".
- The close view: `causeway.head`, film tier, 2720x1530, 70 degrees wide, beside no picture, look targets S04 and T-G (P:515; S:1063). Its place: `p` [-1.8, 21.05], `lookAt` [-3.4, 1.9, 19.5], preset `causeway`, tick 0, 45.9 degrees off the face's front (S:1063; MEASURED (read); "Proposed by engine_builder", so STATED as a ruling).
- The close still beside the sheet: the head's report holds working frames from a scratch tree, "never pushed" (H:58). A judged close still at the film tier beside T-G: no record found.
- What an eye said: "the eye reads as shut or narrowed, not as the pictures' open almond with a ring inside it" (H:29); "Beside the two pictures the roots are still fewer, thicker and smoother" (H:36) (STATED, `hero_builder`'s eye, Dec 4).
- Far off in the boardwalk's still: "the far heads dark and faceless" (P:256, Dec 7; STATED, the helper's eye).
- A reading of the unit `causeway`, not a score: 5 (P:369, Dec 11; STATED). Fallback (a paid service): not taken; `method.heroMeshes` reads "script" (S:2580).

### 3.4 The carried light (B:130)

- Asked, part one: on the boardwalk, the lantern held up in the shadow of the trunks. Part two: one bay of the log run's wall and floor, built ahead as a dark test piece and lit by the lantern alone.
- Part one, what stands: the view `hands.test` at preset `boardwalk`, tick 0 (S:1308; MEASURED (read); "Proposed by engine_builder ... it stands unless the lead's next note overrules it", STATED). The light's numbers: strength 8, colour [1, 0.6, 0.3], reach 5.5 m, least distance 3 m (L:48, L:50, L:56, L:66; MEASURED (read)).
- Part one, a number: `lightGroups.lantern.fogScatter` 0.05 since Dec 3, 11:50 PM MT (0.6 before): at `boardwalk.look`, preview tier, at 0.6 the light in the fog lifted 72 in 100 pixels of the frame by more than 12 of 255; at 0.08, 7 in 100; at 0, 6 in 100 (L:63, the key's note; MEASURED by me, as the note says). The place of the light for that measure: 0.25 m right of the camera, 0.45 m under it, 0.35 m ahead (L:63; STATED).
- Part one, the still: `hands.test` on `main` `1560a309`, preview tier, 1280x720: "bare orange forearms, a thin see-through lantern" (P:262, Dec 7; STATED). A fault row on the lantern, open: "Dark dome on pale loops, not a lamp" (F:137; STATED, two reviewers, Dec 11). A number for the lantern held up in the trunks' shade: no record found.
- Part two: no record found. The words "dark test piece" and "one bay" have no hit in `kit/PROGRESS.md` (MEASURED, `rg -c -i`).
- Near it, inside: at tick 16410 of the performer's take in the hall of roots, rough tier, the lantern lit against out, added grey of the left, middle and right third: 29.3 / 27.0 / 18.4 at 3 m and times 3; 38.6 / 27.0 / 18.8 with `inside.lanternLeastM` 1.5 and `inside.lanternTimes` 1.5 (R:1585; MEASURED by me, Dec 4, on a scratch tree never pushed).
- Whether the carried light casts shadows, and whether a baked set "lantern near" exists: no record found. Fallback (S:2589, row 4: a real-time pool with no shadows and one extra baked set): no record found that it was logged as taken.
- Standing in the tests: `tests/world/index.test.ts`, lines 168 and 169, expect the carried light outside at the file's strength (MEASURED (read) at `bd5306b05`).

### 3.5 Fog and sun shafts (B:131)

- Asked, at `boardwalk.look` beside LOOK: the count and direction of the shafts; their brightness against the fog on measured patches; in the clip, fog that moves through a shaft whose edges hold; the `light` view with `sun` alone; a frame drawn alone equals the same frame drawn in a run; seconds a frame first from the heavy test scene.
- Count and direction: a measure by code stands, `tests/world/shafts.mjs`: it "finds every band of light that points at the sun's place in the picture and draws nothing" (commit `19812dff7`, its message; STATED). A count or a direction it printed: no record found on `main`. The message says the record lay in `out/look/`, which is not in git.
- Brightness on patches: the kit's measure of Dec 4 in section 2 (R:1825; MEASURED): light, mean difference -0.01443 to LOOK, unsigned 0.04365; span 0.42502 against 0.31187. Earlier, on stand-ins: "Light difference to `LOOK` 0.075, was 0.124" (P:1564, Dec 3; MEASURED by me, as that line says). A measure of a shaft's patch against the fog beside it: no record found.
- The clip: 8 s, 640x360, stand-ins, the fog moving through the shafts (P:104, Dec 3; STATED); 240 frames at `28bf8ee` (commit `06ad663b6`, its message; STATED). Whether a shaft's edges hold in it: no record found of a number or of an eye's word.
- The `light` view with `sun` alone: "the light view of each group alone" (commit `19812dff7`, its title; STATED). A still or a number of it: no record found.
- A frame alone equals the frame in a run: "A frame drawn alone is the same frame drawn in a run (tests/world/look-run.mjs, record in out/look/)" (commit `19812dff7`, its message; STATED: the record is not on `main`). The engine's own run: "PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order" (`src/core/REPORT.md`, line 14, at `6b703b8`, Dec 3; MEASURED by `engine_builder`). Whether the look's fog stood in those nine draws: UNKNOWN.
- Seconds a frame: the heavy test scene's table in section 2 (P:491 to P:493; MEASURED). With today's fog on the world as it stands: one still with its load, section 2; a frame in a run: no record found.
- The canopy's gaps "placed so that shafts fall where LOOK and S02 show them", each logged (P:962): a far canopy of `571b7ee` put the far end of `boardwalk.look` in shade, colour distance 45.04 against 28.85 (P:656, Dec 3; MEASURED by me). A log of each gap: no record found.
- Fallback (S:2589, row 12: soft-edged volumes of light with no shadow map): no record found that it was taken.

### 3.6 Water (B:132)

- Asked: the surface beside the boardwalk and at its broken end, with ripples from the walker and from a thrown stone, the look under the surface, and the life under it.
- The surface: its numbers stand in `water` (L:1284 on; section 4.1). A number of the surface beside LOOK alone: no record found; the whole frame's measure is R:1825.
- Ripples from the walker: keys for rings and a wake stand (`water.ringMax` 8, `water.ringLifeSeconds` 6, `water.wakeMax` 4; L:1411, L:1419, L:1423; MEASURED (read)); "rings on the water" (commit `19812dff7`, its title; STATED). A still, a clip or a number of the walker's ripples: no record found.
- The thrown stone: not run. "No loose stone is built: no file under `src/` outside the walk makes one, so nothing can be picked up and thrown (MEASURED)" (P:395).
- The look under the surface: "under the surface the fog pass turns to murk" (commit `19812dff7`, its message; STATED). A still under the boardwalk's water: no record found. The one still under water on record is the flooded room's, `flooded.under`: "flat pale green fog, one ring before a tan dome, a bundle of sticks; no fallen faces, no fish, no rays" (P:261, Dec 7; STATED). That room's water is not mine now.
- The life under it: no record found.
- Fallback (S:2589, row 5: calmer water with fewer reflections; the head-under view as a short set piece): no record found that it was taken.

### 3.7 Creature motion (B:133)

- Asked: the alligator with its surface, gliding past the broken end; the spider with its surface, from its sheet T-E, on a plain floor lit like its hall; R9 Alive judges both.
- The alligator: round 1 open, Dec 11; the number recorded is 5, the lowest reading in hand, with a ceiling of 6, "never a pass" (P:356; F:109). Judged on one film still of `alligator.test`, 2720x1530, sha256 `68eb0603f8cdda3d6bdbe401d1f28ed49e2f4a3a100cd5f7ff808cdee89ca53e`; "No clip was judged" (F:109). So its motion has no judgement on record.
- Its faults: nine rows open, `alligator-1` to `alligator-9` (F:115 to F:123): four severe (1, 2, 3, 5), three major (4, 6, 7), two minor (8, 9) (MEASURED, counted from the rows). P:356 says "4 severe faults open"; F:109 says "2 severe faults open": two lines that read against each other. The later record is the 4. MEASURED from the history of the two files (`git log -S`, times MST): "2 severe faults open" entered both files in `592a510f8` (Dec 11, 2026, 7:42 PM), when the rows held 2 severe and 4 major; `617d25726` (Dec 11, 2026, 8:25 PM) set the rows to 4 severe and 3 major and P:356 to "4 severe faults open", and left the sentence of F:109 as it was. At `bd5306b05` the rows F:115 to F:123 count 4 severe, so F:109 is the older line. On motion: "A body that glides leaves no ripple, no wake and no wet line" (F:119; STATED, severe).
- Its judged state: preset `setback.boardwalk.end`, tick 479, `lookAt` [1.3, -1.35, 37.06] (S:1249; MEASURED (read)). The animal lies afloat right of the deck from both cameras from tick 466 to tick 493 (S:1004, the view's note; MEASURED by `creatures_builder`, as the note says).
- The spider on a plain floor lit like its hall: no record found ("plain floor" has no hit in `kit/PROGRESS.md`; MEASURED, `rg -c -i`). What stands: `spider.test` in its hall, preset `roots.rears`, tick 60 (S:1275; MEASURED (read)); a status still of Dec 7: "the spider reads as a dark lump, no leg raised or jointed to the eye" (P:259; STATED). A reading, not a score: 4 (P:377, Dec 11; STATED). The unit reads "not started" (P:357).
- R9 Alive: no record found ("R9" has no hit in `kit/PROGRESS.md`; MEASURED, `rg -c`).
- Fallback (S:2589, row 6: shorter looks at it, partly hidden, in shadow, in water): no record found that it was taken.

### 3.8 The performer (B:134)

- Asked: the human-motion clip inside the look sample: walking, looking and picking up a loose stone from the deck and throwing it into the water; judged by R9 Alive and then by Brandon's eye.
- Not run. No loose stone is built (P:395; MEASURED there). The thrown stone was moved from Phase 2's clip to Phase 3 (P:601, Dec 3; P:960). A clip of it, a judgement by R9 Alive, Brandon's word: no record found.
- Near it, the length of the play (a method unknown, not one of the eight): `walk.minPlayMinutes` 10 (S:1768; MEASURED (read)). The whole take was 9.72 minutes, short by 16.6 s (P:623, Dec 3; MEASURED by `perform_builder`); the named fallback was taken by the build: more time at what already stands (P:617, P:623; the one fallback found logged). Later: 38,032 ticks, 10.56 minutes (P:1676, Dec 3; STATED by its builders). A take of 41,080 ticks is named on Dec 8 (`src/creatures/REPORT.md`, line 11; MEASURED there): at 60 ticks a second (S:2703) that is 684.7 s, 11.41 minutes (ESTIMATE: 41,080 / 60 / 60).
- Fallback of the motion test (S:2589, row 8: shorter shots cut on action): no record found that it was taken.

### The two test views at no picture's camera (B:136)

- `hands.test`: preset `boardwalk`, tick 0 (S:1308). `alligator.test`: preset `setback.boardwalk.end`, tick 479, `lookAt` [1.3, -1.35, 37.06] (S:1249). Both MEASURED (read) in the config.
- B:136 asks for the place and tick of each under "Decisions made by the Builder". In that section (P:557 to P:926) neither view's name has a hit (MEASURED, `rg -c`). The tick of the two boardwalk stills is there (P:637, point 2).
- The place of the carried light for each of the two stills (B:138): no record found under those words; the one place on record is the measure's in L:63.

## 4. The recipes, for the units of Phase 4

Each recipe is the set of keys the look draws that thing from, with today's numbers. A unit of Phase 4 takes a surface by giving its material the row's name; the look dresses it (commit `06ad663b6`; STATED). None of these recipes has been judged by a round: each is where the work stands, not a number to hold.

### 4.1 Black water (the outside)

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `water.deepColour` | [0.034, 0.028, 0.018] | L:1286 | MEASURED (read) |
| `water.fresnelFloor01` | 0.04 | L:1292 | MEASURED (read) |
| `water.fresnelPower` | 7.5 | L:1294 | MEASURED (read) |
| `water.mirrorScale01` | 0.5 | L:1296 | MEASURED (read) |
| `water.mirrorKeepUnderM` | 0.12 | L:1298 | MEASURED (read) |
| `water.mirrorFogPerM` | 0.022 | L:1376 | MEASURED (read) |
| `water.rippleCount` | 9 | L:1300 | MEASURED (read) |
| `water.rippleLengthM` | [0.25, 3.2] | L:1302 | MEASURED (read) |
| `water.rippleSlope` | 0.018 | L:1307 | MEASURED (read) |
| `water.rippleSpeedMps` | [0.05, 0.22] | L:1309 | MEASURED (read) |
| `water.rippleBend` | 0.1 | L:1314 | MEASURED (read) |
| `water.rippleFade` | [0.5, 1.9] | L:1378 | MEASURED (read) |
| `water.calmPatchM` | 48 | L:1385 | MEASURED (read) |
| `water.calmFloor01` | 0.35 | L:1389 | MEASURED (read) |
| `water.calmGain` | 1.1 | L:1391 | MEASURED (read) |
| `water.murkColour` | [0.075, 0.09, 0.045] | L:1326 | MEASURED (read) |
| `water.murkSightM` | 5 | L:1374 | MEASURED (read) |
| `water.murkLight` | 0.2 | L:1439 | MEASURED (read) |
| `water.seeIntoM` | 0.3 | L:1437 | MEASURED (read) |
| `water.deepSun01` | 0.08 | L:1457 | MEASURED (read) |
| `water.weedColour` | [0.07, 0.1, 0.03] | L:1316 | MEASURED (read) |
| `water.weedCover01` | 0.45 | L:1322 | MEASURED (read) |
| `water.weedPatchM` | 9 | L:1324 | MEASURED (read) |
| `water.weedLight` | 0.3183 | L:1383 | MEASURED (read) |
| `water.weedFleck` | [1.05, 0.46, 0.04] | L:1464 | MEASURED (read) |
| `water.scumColour` | [0.12, 0.12, 0.06] | L:1492 | MEASURED (read) |
| `water.scumCover01` | 0.2 | L:1500 | MEASURED (read) |
| `water.leafColour` | [0.11, 0.075, 0.04] | L:1520 | MEASURED (read) |
| `water.leafShare01` | 0.1 | L:1510 | MEASURED (read) |
| `water.ringMax` | 8 | L:1411 | MEASURED (read) |
| `water.ringSpeedMps` | 0.55 | L:1413 | MEASURED (read) |
| `water.ringLifeSeconds` | 6 | L:1419 | MEASURED (read) |
| `water.ringSlope` | 0.55 | L:1421 | MEASURED (read) |
| `water.wakeMax` | 4 | L:1423 | MEASURED (read) |
| `water.wakeHalfAngleDeg` | 19.5 | L:1425 | MEASURED (read) |
| `water.wakeLifeSeconds` | 4 | L:1427 | MEASURED (read) |
| `water.wakeSlope` | 0.06 | L:1429 | MEASURED (read) |
| `water.reachM` | 300 | L:1409 | MEASURED (read) |

- The keys that start with `room` (L:1332 to L:1372, L:1482 to L:1486) are a roofed room's water. They are in the file and are not part of this recipe; that water is not mine now.
- What the records say against it: "the water dark and flat" at the landing and "the weed in blocky bright flakes" (P:273, Dec 7; STATED); no ripple, wake or wet line at a gliding body (F:119).

### 4.2 Fog and rays

- Outside: the block `fog` and its rows by place, with `sky` (section 1). The sun's shafts are the sun's light in the marched fog, cut by the sun's shadow map (commit `f8d660502`; STATED); `shadow.fogBias` 0.0008 (L:733; MEASURED (read)). The fog gives the sun back paler by `fog.sunPale01` 0.5 (L:654; logged in its note, L:655: 0.72 to 0.5 on Dec 7, top middle 142/132/120 to 168/154/136 against LOOK's 185/177/171; MEASURED by me, rough tier, as the note says).
- Inside: a shaft is the daylight of one opening, cut by the opening's own edges (P:709): `inside.shaftHalfWidthM` 0.6, `inside.shaftSoft01` 0.35, `inside.shaftEdgeSoftM` 0.1, `inside.shaftCutCells` 256, `inside.shaftFromM` 30, with tables by opening (`shaftFromMByFire`, `shaftTintByFire`, `shaftMistTimesByFire`); mist `inside.mistPerM` 0.01, low mist 0.015 a metre up to 0.5 m (lines in section 1; MEASURED (read)).
- Dust: `dust.perCubicM` 8, `dust.sizeM` 0.004, `dust.brightness` 1 (L:1580 to L:1584; MEASURED (read)).
- A gap of the recipe: no row of the air for area 2 (the boardwalk) stands on `main`; mine waits on a ruling.

### 4.3 Rotten wood

| Surface (`surfaces.byName`) | Row at | `colour` | `darkColour` | `roughness01` | `grainM` | `furrow01` | `reliefM` | `moss01` | `lichen01` | `rim01` | `wetGloss01` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `dock-and-boardwalk-wood` | L:1945 | [0.21, 0.16, 0.125] | [0.03, 0.026, 0.02] | 0.7 | [0.9, 0.03] | 0.3 | 0.002 | 0.45 | 0.1 | 0.2 | 1 |
| `broken-plank-wood` | L:2009 | [0.13, 0.1, 0.08] | [0.03, 0.026, 0.02] | 0.95 | [0.03, 0.03] | 0.5 | 0.002 | 0.1 | 0 | 0 | 1 |
| `dock-post-wood` | L:4783 | [0.2, 0.185, 0.165] | [0.03, 0.026, 0.02] | 0.7 | [0.9, 0.03] | 0.3 | 0.002 | 0.5 | 0.1 | 0.2 | 1 |

Every cell of this table: MEASURED (read) in the row that starts at the line named.

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `surfaces.wetBandM` | 0.35 | L:1633 | MEASURED (read) |
| `surfaces.wetDarken01` | 0.5 | L:1635 | MEASURED (read) |
| `surfaces.wetRoughness01` | 0.4 | L:1637 | MEASURED (read) |
| `surfaces.wetSunMirror01` | 1 | L:1639 | MEASURED (read) |
| `surfaces.plankVary01` | 0.7 | L:1651 | MEASURED (read) |
| `surfaces.seamWidth01` | 0.07 | L:1653 | MEASURED (read) |
| `surfaces.seamFaceSin` | 0.3 | L:1655 | MEASURED (read) |
| `surfaces.furrowWidth01` | 0.3 | L:1649 | MEASURED (read) |

- What the records say against it: the plank at the crossing "still reads a pale flat slab on the water" where the pictures' planks are "dark, wet and broken at the waterline" (R:1131, Dec 5; STATED, my eye). "The deck pale and even" (P:117, Dec 3; STATED).

### 4.4 Moss

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `surfaces.mossColour` | [0.035, 0.055, 0.015] | L:1607 | MEASURED (read) |
| `surfaces.mossPatchM` | 0.9 | L:1619 | MEASURED (read) |
| `surfaces.mossUp` | 0.35 | L:1625 | MEASURED (read) |
| `surfaces.mossLow` | 0.25 | L:1627 | MEASURED (read) |
| `surfaces.mossLowM` | 1.0 | L:1629 | MEASURED (read) |
| `surfaces.mossEdge` | 0.35 | L:1631 | MEASURED (read) |
| `surfaces.mossMask01` | 0.5 | L:6194 | MEASURED (read) |
| `surfaces.mossSoft` | 0.5 | L:6206 | MEASURED (read) |
| `surfaces.mossBreak` | 0.5 | L:6208 | MEASURED (read) |
| `surfaces.mossThin01` | 0.45 | L:6210 | MEASURED (read) |
| `surfaces.lichenColour` | [0.52, 0.54, 0.49] | L:1613 | MEASURED (read) |
| `surfaces.lichenM` | 0.06 | L:1621 | MEASURED (read) |
| `surfaces.lichenUp` | 0.08 | L:6216 | MEASURED (read) |
| `surfaces.lichenFarShare01` | 0.2 | L:6196 | MEASURED (read) |
| `surfaces.lichenClusterM` | 0.4 | L:6198 | MEASURED (read) |
| `surfaces.lichenCluster01` | 0.86 | L:6200 | MEASURED (read) |

| Surface (`surfaces.byName`) | Row at | `colour` | `darkColour` | `roughness01` | `grainM` | `furrow01` | `reliefM` | `moss01` | `lichen01` | `rim01` | `wetGloss01` | `through01` | `sheetTint` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hanging-moss` | L:2073 | [0.2, 0.21, 0.13] | [0.03, 0.04, 0.02] | 1 | [0.6, 0.02] | 0.4 | 0.003 | 0 | 0 | 1 | 1 | 0.35 | [0.62, 0.66, 0.6] |

Every cell of this table: MEASURED (read) in the row that starts at the line named.

- A surface takes moss by its own `moss01` and, where its model marks it, by the red of the point colours times `surfaces.mossMask01` (commit `06ad663b6`; STATED). Tables by name: `surfaces.mossRunsByName` holds three rows (L:1852; MEASURED, counted).
- What the records say against it: "No green ... trunks, roots and deck are bare brown bark and pale dry planks" beside S02 (R:1831, Dec 4; STATED, my eye). The hanging moss read "as flat cards" (P:117, Dec 3; STATED).

### 4.5 Trunks

| Surface (`surfaces.byName`) | Row at | `colour` | `darkColour` | `roughness01` | `grainM` | `furrow01` | `reliefM` | `moss01` | `lichen01` | `rim01` | `wetGloss01` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `swamp-trunk-bark` | L:1881 | [0.17, 0.135, 0.105] | [0.05, 0.04, 0.03] | 0.9 | [0.9, 0.12] | 0.85 | 0.012 | 0.6 | 0.35 | 0 | 0 |
| `far-trunk-bark` | L:3887 | [0.15, 0.1, 0.07] | [0.02, 0.016, 0.012] | 0.9 | [1.4, 0.09] | 0.85 | 0.003 | 0.6 | 0.12 | 0 | 0 |
| `bark-of-the-heart-tree` | L:4399 | [0.2, 0.175, 0.145] | [0.026, 0.023, 0.019] | 0.9 | [0.55, 0.07] | 0.6 | 0.003 | 0.7 | 0.1 | 1 | 1 |

Every cell of this table: MEASURED (read) in the row that starts at the line named.

The far trunks the look itself sets round the world, `farTrunks`:

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `farTrunks.count` | 110 | L:1258 | MEASURED (read) |
| `farTrunks.nearM` | 5 | L:1260 | MEASURED (read) |
| `farTrunks.farM` | 110 | L:1262 | MEASURED (read) |
| `farTrunks.girthM` | [1.2, 3.0] | L:1264 | MEASURED (read) |
| `farTrunks.heightM` | 46 | L:1269 | MEASURED (read) |
| `farTrunks.flare` | 2.2 | L:1271 | MEASURED (read) |
| `farTrunks.flareHeightM` | 5.5 | L:1273 | MEASURED (read) |
| `farTrunks.sinkM` | 3 | L:1275 | MEASURED (read) |
| `farTrunks.topShare01` | 0.72 | L:1277 | MEASURED (read) |
| `farTrunks.sides` | 10 | L:1279 | MEASURED (read) |
| `farTrunks.surface` | far-trunk-bark | L:1281 | MEASURED (read) |

- A rim of lit air on bark: `surfaces.rimGain` 4, `surfaces.rimPower` 3, `surfaces.rimAir01` 0.6, `surfaces.rimWrap` 0.45 (L:6202, L:6204, L:6212, L:6214; MEASURED (read)); the swamp trunk's own `rim01` is 0 (its row).

### 4.6 Roots and vines

| Surface (`surfaces.byName`) | Row at | `colour` | `darkColour` | `roughness01` | `grainM` | `furrow01` | `reliefM` | `moss01` | `lichen01` | `rim01` | `wetGloss01` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cracked-grey-root-bark` | L:2457 | [0.2, 0.185, 0.16] | [0.03, 0.028, 0.022] | 0.9 | [0.8, 0.05] | 0.75 | 0.007 | 0.3 | 0.3 | 1 | 1 |
| `pale-root-bark-of-the-temple-tree` | L:2521 | [0.215, 0.207, 0.19] | [0.058, 0.056, 0.052] | 0.85 | [0.3, 0.012] | 0.5 | 0.006 | 0.3 | 0.5 | 1 | 1 |
| `gate-root-bark` | L:5743 | [0.13, 0.08, 0.045] | [0.025, 0.017, 0.01] | 0.7 | [0.6, 0.05] | 0.8 | 0.02 | 0.25 | 0.04 | 0.2 | 1 |
| `hanging-root-curtain` | L:4079 | [0.24, 0.135, 0.065] | [0.035, 0.03, 0.022] | 0.9 | [0.8, 0.05] | 0.75 | 0.007 | 0.1 | 0 | 0.5 | 1 |
| `thick-hanging-vine-bark` | L:5487 | [0.16, 0.135, 0.105] | [0.05, 0.042, 0.033] | 0.9 | [0.55, 0.07] | 0.6 | 0.003 | 0.3 | 0.35 | 0.3 | 1 |
| `leafy-door-vines` | L:2137 | [0.17, 0.11, 0.065] | [0.085, 0.058, 0.034] | 0.85 | [0.5, 0.03] | 0.5 | 0.003 | 0.25 | 0.05 | 1 | 1 |
| `cut-vine-wood` | L:3631 | [0.5, 0.26, 0.1] | [0.14, 0.06, 0.025] | 0.85 | [0.5, 0.03] | 0.5 | 0.003 | 0 | 0 | 0.5 | 1 |

Every cell of this table: MEASURED (read) in the row that starts at the line named.

- By unit: at the gate the models that name `pale-root-bark-of-the-temple-tree` wear `gate-root-bark` (`surfaces.wearByUnit`, L:1702; MEASURED (read)). `surfaces.rimConeByName` holds `hanging-root-curtain` with `cone01` 0.6 (L:1695; MEASURED (read)).
- What the records say against it: in the hall of roots "the roots like string" (P:290, Dec 8; STATED); the cut faces and chips "bright orange" where the pictures have "dull tan cut wood" (R:1832, Dec 4; STATED, my eye).

### 4.7 Worn stone

| Surface (`surfaces.byName`) | Row at | `colour` | `darkColour` | `roughness01` | `grainM` | `furrow01` | `reliefM` | `moss01` | `lichen01` | `rim01` | `wetGloss01` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `causeway-head-stone-pitted-with-lichen` | L:2265 | [0.085, 0.105, 0.11] | [0.024, 0.03, 0.032] | 0.9 | [0.12, 0.12] | 0.32 | 0.015 | 0.8 | 1 | 0 | 0.6 |
| `causeway-paving` | L:2329 | [0.26, 0.25, 0.22] | [0.06, 0.058, 0.05] | 0.85 | [0.6, 0.6] | 0.3 | 0.01 | 0.55 | 0.4 | 0 | 1 |
| `mossy-kerb-stone` | L:2393 | [0.25, 0.245, 0.21] | [0.06, 0.058, 0.05] | 0.88 | [0.5, 0.5] | 0.3 | 0.01 | 0.85 | 0.4 | 0 | 1 |
| `gate-front-stone` | L:4847 | [0.33, 0.29, 0.235] | [0.07, 0.062, 0.05] | 0.9 | [0.5, 0.5] | 0.32 | 0.015 | 0.55 | 0.25 | 0 | 0.6 |
| `log-run-wall-stone` | L:4015 | [0.1, 0.105, 0.09] | [0.035, 0.036, 0.033] | 0.8 | [0.15, 0.15] | 0.6 | 0.015 | 0.6 | 0.05 | 0 | 0.4 |
| `wet-wall-block-stone` | L:3951 | [0.22, 0.235, 0.24] | [0.025, 0.026, 0.025] | 0.8 | [0.07, 0.07] | 0.1 | 0.008 | 0.3 | 0 | 0 | 0.5 |

Every cell of this table: MEASURED (read) in the row that starts at the line named.

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `surfaces.hollowDarken01` | 0.45 | L:1641 | MEASURED (read) |
| `surfaces.hollowMirror01` | 0.1 | L:1643 | MEASURED (read) |
| `surfaces.hollowSoft01` | 0.8 | L:1645 | MEASURED (read) |
| `surfaces.hollowDeep01` | 0.3 | L:1647 | MEASURED (read) |
| `surfaces.fineM` | 0.03 | L:1623 | MEASURED (read) |

- Courses, pits and runs of moss by name: `surfaces.coursesByName` holds three rows, `surfaces.pitsByName` four, `surfaces.mossRunsByName` three (L:1745, L:1817, L:1852; MEASURED, counted). The head's stone takes its model's moss mask three times (`mossMaskTimes` 3 in its row, L:2265; MEASURED (read)).
- What the records say: on the causeway "the heads read as carved mossed stone" (P:290, Dec 8; STATED). Against it: the log run's walls "pale glossy embossed blocks with no moss" (P:261, Dec 7; STATED).

### 4.8 The lantern's light

| Key | Value | Source | Label |
| --- | --- | --- | --- |
| `lightGroups.lantern.strength` | 8 | L:48 | MEASURED (read) |
| `lightGroups.lantern.colour` | [1, 0.6, 0.3] | L:50 | MEASURED (read) |
| `lightGroups.lantern.reachM` | 5.5 | L:56 | MEASURED (read) |
| `lightGroups.lantern.flickerShare01` | 0.07 | L:58 | MEASURED (read) |
| `lightGroups.lantern.flickerHz` | 7 | L:60 | MEASURED (read) |
| `lightGroups.lantern.fogScatter` | 0.05 | L:62 | MEASURED (read) |
| `lightGroups.lantern.nearM` | 0.25 | L:64 | MEASURED (read) |
| `lightGroups.lantern.leastM` | 3 | L:66 | MEASURED (read) |
| `inside.lanternTimes` | 1.5 | L:312 | MEASURED (read) |
| `inside.lanternLeastM` | 1.5 | L:328 | MEASURED (read) |

| Surface (`surfaces.byName`) | Row at | `colour` | `darkColour` | `roughness01` | `glow` | `clear01` |
| --- | --- | --- | --- | --- | --- | --- |
| `lantern-flame` | L:3823 | [1, 0.5, 0.12] | [1, 0.4, 0.1] | 1 | 6 | 0 |
| `lantern-glass` | L:3097 | [0.5, 0.48, 0.42] | [0.3, 0.28, 0.24] | 0.15 | 0 | 0.94 |
| `hands-lantern-flame` | L:6127 | [1, 0.33, 0.17] | [1, 0.26, 0.14] | 1 | 2.5 | 0 |
| `hands-lantern-glass` | L:5935 | [0.1, 0.095, 0.085] | [0.05, 0.047, 0.04] | 0.15 | 0 | 0.75 |

Every cell of this table: MEASURED (read) in the row that starts at the line named.

- Outside the light burns at the file's strength; where its flame stands in an area under a roof it is multiplied by `inside.lanternTimes` and takes `inside.lanternLeastM` (L:313 and L:329, the keys' notes; STATED). Area 7a: times 0.5 (L:316). Through a thin surface: `surfaces.lanternThroughByName`, one row, `walker-skin`, share 0.1 (L:1666; MEASURED (read)). In the alligator's eye: `lanternBack` 0.3, `lanternBackSharp` 6, `lanternBackColour` [1, 0.72, 0.3] (its row, L:3493; MEASURED (read)).
- A risk the file itself names: within 3 m outside the light no longer falls off with the distance (L:67, the note of `leastM`; STATED).
- Open, and not begun: a warmer carried light outside waits on the lead (the test lines named in 3.4).

### 4.9 Creature skin

| Surface (`surfaces.byName`) | Row at | `colour` | `darkColour` | `roughness01` | `grainM` | `furrow01` | `reliefM` | `moss01` | `lichen01` | `rim01` | `wetGloss01` | `carried01` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `alligator-hide` | L:3353 | [0.085, 0.09, 0.055] | [0.012, 0.014, 0.009] | 0.45 | [0.12, 0.09] | 0.8 | 0.006 | 0 | 0 | 0.1 | 1 | 1 |
| `alligator-teeth` | L:3429 | [0.5, 0.45, 0.33] | [0.16, 0.12, 0.07] | 0.6 | [0.008, 0.03] | 0.3 | 0.0003 | 0 | 0 | 0 | 1 | 1 |
| `alligator-eye` | L:3493 | [0.07, 0.05, 0.02] | [0.008, 0.006, 0.003] | 0.06 | [0.01, 0.01] | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `spider-hair-and-fangs` | L:4591 | [0.24, 0.18, 0.15] | [0.012, 0.007, 0.005] | 0.9 | [0.02, 0.003] | 0 | 0.001 | 0 | 0 | 0.7 | 0.2 | 1 |

Every cell of this table: MEASURED (read) in the row that starts at the line named.

- The alligator's hide besides: `secondTint` [1, 0.76, 0.51], `wetLine01` 0.35, `wetLineM` 0.006, `wetLineColour` [0.4, 0.37, 0.29], `wetBandM` 0.06 (its row, L:3353; MEASURED (read)). Its tone is one number a point in its own file, multiplied by the look (P:646, Dec 3; STATED).
- The spider's coat: `surfaces.coatByName` sheen 1.5 (L:1673); `surfaces.coatMirrorByName` mirror01 0 (L:1682); `surfaces.rimConeByName` cone01 0.6 (L:1689) (MEASURED (read)).
- What the records say against it, all open: the alligator's head "a smooth pale lump" (F:117, severe); "Every plate shines hard and gold" (F:118, major); "Gold and orange all over; the dark grey and olive skin of T-F is seen nowhere on it" (F:121, major) (STATED, the round of Dec 11). The walker's skin: "Waxy even skin" (F:136, severe; STATED).

## The gaps, as a list: 17, all open

1. No round has judged the look sample: `boardwalk` reads "not started", no score (P:346). Every number in sections 1 and 4 is where the work stands.
2. The place: no count of baked maps or of seeded pieces for the boardwalk found; no measure beside LOOK later than Dec 4 found on `main` (searched: "placed by seed", "baked to maps", "npm run measure" near the view's name in R).
3. Scenery from the pictures: not run, by B:128.
4. One hero thing: no judged close still at the film tier beside T-G found; which take the shipped head is: UNKNOWN.
5. The carried light, part one: no number for the lantern held up in the trunks' shade. Part two, the dark bay of the log run: no record found (searched: "dark test piece", "one bay").
6. Whether the carried light casts shadows; whether a baked set "lantern near" exists: no record found.
7. Fog and shafts: no recorded count or direction of the shafts; no measure of a shaft against the fog beside it; no word on the edges in the clip; no still of the `light` view with `sun` alone; the proof that a frame alone equals the frame in a run lay in `out/look/`, outside git (searched: "count and direction", "drawn alone", "byte for byte", "shafts" with a number).
8. No record that any light group of the world as it stands is baked.
9. Water: the thrown stone not run (no loose stone is built, P:395); no still, clip or number of the walker's ripples; no still under the boardwalk's water; no life under it (searched: "ripple", "under the surface", "fish", "thrown stone").
10. Creature motion: no clip judged (F:109); the spider on a plain floor: no record; R9 Alive: no record (searched: "plain floor", "R9").
11. The performer: the human-motion clip in the look sample not run; no judgement on record.
12. Fallbacks: the only fallback found logged is the play's length (P:617, P:623, P:955). For the eight tests none is logged as taken. I read the 37 `FOR THE MANAGER:` lines by their first 170 characters only.
13. The place and tick of `hands.test` and `alligator.test` stand in the config, not under "Decisions made by the Builder" (B:136). The place of the carried light for each of the two stills (B:138): not found.
14. Seconds a frame of the world as it stands, in a run: no record found; the cost table rests on the heavy test scene of Dec 2 and on single stills.
15. Two lines read against each other: P:356 "4 severe faults open" and F:109 "2 severe faults open". The later is the 4 (`617d25726`, Dec 11, 2026, 8:25 PM MST, with the rows F:115 to F:123); the 2 is of `592a510f8`, 7:42 PM MST, and was left standing in F:109.
16. Sources not read whole: `kit/PROGRESS.md` (by search); the reports of `src/core`, `src/creatures`, `src/hands`, `src/perform` (their first 14 lines and searches); `src/walk/REPORT.md` and `kit/sheets/boardwalk.md` (searched for two phrases only). A record may stand in them under words I did not search.
17. The tables of `inside` by area and by opening, the room water's keys and 39 of the 67 rows of `surfaces.byName` are not copied here.

## The motion gaps: the record the kit asks for

By the helper's note n4827, step 3: one line for each. None of them is run; the lead rules next. The words are the kit's, shortened (STATED by the kit at the lines named).

- Fog and sun shafts (M:193; B:131): at `boardwalk.look` beside `LOOK`, the count and direction of the shafts, their brightness against the fog on measured patches, a clip with fog that moves through a shaft whose edges hold, the `light` view with `sun` alone, and a frame drawn alone that equals the same frame drawn in a run.
- The thrown stone (M:207; B:132; B:134): the rings of the loose stone that the human-motion clip throws from the deck, in a clip of `quality.clipSeconds` seconds in which the ripples move without popping, banding or sliding with the view, and the `water` view that shows the surface, the depth and the rings.
- Creature motion (M:238; B:133): with its surface, the alligator at `alligator.test` at the tick it glides past below, and the spider on a plain floor lit like its hall; the place and the tick of the view in `kit/PROGRESS.md`; R9 Alive judges both.
- The performer (M:293; B:134; B:146): the human-motion test clip inside the look sample (walking, looking, picking up a loose stone from the deck and throwing it into the water), judged by R9 Alive and then by Brandon's eye at Review stop 1, repeated until he says it feels human.

## The two film stills of n4827, step 2

Drawn by me on Dec 13, 2026, from `main` `bd5306b0551f21230a57eeaf6c63a57edf274963` in a clean tree (0 lines of `git status`; the record's `code.commitDirty` false), by `npm run still -- --scene world --view <view> --tier film` after `npm run build`. Each PNG lies beside its record in `look-lock/stills/` under a name that says nothing of its view. They are for a fresh blind reader, packed by the helper; no reader has read them, I give them no number, and gaps 1 and 13 stay open. Every figure in the table: MEASURED by the tool, read from the record named.

| File | View | State | Tier | Size | sha256 of the file | Seconds to draw | Its picture in `references/approved` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `stills/p1.png` (6,002,109 bytes) | `boardwalk.look` | preset `setback.boardwalk.end`, tick 479 | film, 16 samples | 2720x1530 | `40c43f70ecfdf8e87949b33125433ac0d8751a461a229d52d745bb78b2f74b31` | 1141.53 | `LOOK`: `Swamp Temple Expedition - R2 A2 - 2720x1530.png` (S:1335) |
| `stills/p2.png` (5,569,501 bytes) | `hands.test` | preset `boardwalk`, tick 0 | film, 16 samples | 2720x1530 | `2997dc08c495a26a081c97b19e3f4339ebdbb3c53518c8dc89ede6037105f31d` | 966.01 | none at its camera; read for the look: `T-A`: `Swamp Temple Expedition - DS M1 - 2720x1530.png` (S:1488), `T-B`: `Swamp Temple Expedition - DS L1 - 2720x1530.png` (S:1497) |

- Records: `stills/p1.json`, `stills/p2.json` (the tool's own, whole); the run's lines: `stills/p1.log`, `stills/p2.log`, `stills/summary.txt`.
- Stand-ins: each record says no stand-in piece is in the list its picture is drawn from (`things.standInPieces` 0, `things.flaggedModels` 0; MEASURED by the tool).
- The machine: 4 CPUs, drawn by software (`graphics.renderer` in the records). Lowest free space while they drew: work 1,027 MB, memory 2,965 MB (MEASURED, `stills/summary.txt`).
- The place of the carried light in each still, as its record gives it (`drawn.carriedLight.at`; MEASURED by the tool): `p1` [-0.252, 0.029, 45.700], "a walker whose eyes are at the camera, facing as the camera looks"; `p2` [1.001, 0.829, 48.495], "the hands' part of the state, held up into the walker's own view: the lantern that is seen". This is a record on this branch, not a line of `kit/PROGRESS.md`: gap 13 stays open.

## Gap 7 (fog and shafts), the numbers and the check clip of n4831, X2 step 1

Taken by me on Dec 13, 2026, from `main` `bd5306b0551f21230a57eeaf6c63a57edf274963` in a clean tree (0 lines of `git status`), `dist` built from it. The gap STAYS OPEN (X4): these are working records, not the film; no clip here is final; nothing here is judged. All under `look-lock/shafts/`.

- Count and direction (MEASURED by `node tests/world/shafts.mjs --view boardwalk.look --still <png>`; the tool reads lines from the sun's place, at 0.88 of the width and -0.217 of the height; degrees from straight down, positive toward the left):
  - the film still `stills/p1.png`: 7 shafts over 135 lines at -23.5, -11.5, -0.5, 8.5, 22, 30, 36.5; mean direction 8.8 (`p1-shafts.txt`);
  - the picture `LOOK`: 4 shafts at -3, 6.5, 26, 37.5; mean direction 16.8 (`LOOK-shafts.txt`);
  - the preview frame at tick 479: 6 shafts at -23, -11.5, -0.5, 11.5, 22, 30; mean direction 4.8 (`preview-479-shafts.txt`).
- Brightness against the fog (MEASURED by the same tool as the light on a shaft's line over the light on the lines beside it; BY LINES, NOT BY SQUARE PATCHES: the kit's words are "measured patches", and no tool on `main` measures a shaft on a patch, a gap named here): `p1` 1.99, 2.47, 1.61, 1.95, 2.23, 1.15, 1.04, mean 1.78; `LOOK` 2.71, 5.67, 1.48, 1.28, mean 2.79; preview frame mean 1.97. The world's shafts are more and fainter than the picture's; its two leftmost and steepest shafts have no like in the picture.
- The 15 fixed patches of the view against `LOOK` (MEASURED by `npm run measure -- --view boardwalk.look --still stills/p1.png`; `patches-p1-against-LOOK.json`): light, mean difference -0.02288, mean unsigned 0.05537 (of 1); from darkest to brightest patch 0.38142 in the still against 0.31187 in the picture; colour, mean distance 43.13 sRGB bytes, largest 111.74. The tool says the unsigned light difference ROSE from 0.04406 at its last record (Dec 4, 2026, 6:38 PM MT). Told plainly: the tool wrote its record over the one it read at `out/work/measure/patches-boardwalk.look.json` (ignored by git); I did not expect that and have no copy of the older file.
- The `light` view with `sun` alone (`sun-alone/f-00479.png` with `sun-alone/record.json`; preview tier, 1 sample as that view draws, 1280x720, tick 479): 5 shafts at -23.5, -11.5, 4.5, 22, 30, mean ratio 3.47 (MEASURED, `sun-alone-479-shafts.txt`). SEEN by me, whole and unmarked: shafts from the upper right across the heads and the deck; the deck's boards lit in stripes.
- A frame drawn alone against the same frame drawn in a run (MEASURED): tick 479 on a fresh page alone (`alone/`) and as the third of ticks 449, 464, 479 on another page (`run/`): the two files are the same, 0 bytes differ (`cmp`), sha256 `da4048e02c3cff5610e6c70ab419bcfe2afe022987e0373edf23efba6eae9277`; the first frame of the clip, a third page, has the same sum.
- The check clip (`clip/` with `clip/record.json`): `boardwalk.look`, preview tier (4 samples), 1280x720, 8 seconds (`quality.clipSeconds`, S:133) as 17 frames 30 ticks (0.5 s) apart, ticks 479 to 959, each frame by the page's `still(view, { tick })`. NOT 240 frames at 30 a second: counted before the start, those are about 360 MB of PNG, the same again as git objects, and five hours here, under the lines of the disk. 1,317.3 s; 25,719,566 bytes; no sound.
  - Edges (MEASURED, `clip-shafts.txt`): in all 17 frames 6 shafts at the same six directions; mean ratio 1.95 to 1.97.
  - Motion (MEASURED, `clip-motion.txt`): between frames 0.5 s apart the upper half of the frame (fog, shafts, crowns) differs by 0.32 to 0.35 of 255 on the mean and about 2 in 100 of its pixels move by more than 2; over the 8 s it differs by 1.79 and 33 in 100 of its pixels move by more than 2. The lower half (water, deck) differs by 0.92 to 1.79 a step.
  - What I believe is worse: the fog's motion through a shaft is faint (three fixed places in the air change by under 1 of 255 in 8 s, but for the dark air at left, 59.5 to 55.3); a reader of a sheet may see no motion in the fog at all. UNKNOWN: how it reads in motion at 30 frames a second.
- The driver: `world-view.mjs` (mine; it refuses a tree that is not clean and a `dist` not built from the head; it reads both disks before every frame).
- Free space: lowest while the numbers and the clip drew, work 974 MB, memory 2,964 MB (MEASURED by the driver before each frame).

## What I believe is worse or unknown

- Worse than the pictures, by the last measures in hand: the boardwalk is darker and less warm than S02 and LOOK (R:1825; my tries of Dec 12 in section 1), and two reviewers of the lead, reused and so not fresh, found no mist, shafts or depth beside S02 (F:111; STATED).
- Unknown: how any recipe here reads at the film tier beside its picture today. Most figures on stills are from Dec 4 to Dec 8; the world's models have moved since.
- This draft is a reading of records. It is as good as my searches; where I wrote "no record found" the thing may have been done and logged under other words.
