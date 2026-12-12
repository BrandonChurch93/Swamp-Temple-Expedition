# The warm light (an ask) and the slimmer bake (a take), on note n4433

Written Dec 12, 2026, by `creatures_builder`, on the deputy's note n4433 of 3:02 AM MT, points 4 and 5. Neither is a hand-in. Labels: MEASURED (by code), STATED (by my eye, unmarked pairs), UNKNOWN.

## 1. The warm light: it needs lines outside my label

The light of the spider's hall and the lit edge of its hair are rows of `config/look.json`, the quality team's, each "tuned by measuring, and every change is logged". My label is `src/creatures/`. I edited and committed nothing there: I drew trials from an uncommitted tree (branch `agent/creatures-spider-warm`, local, at main `0b1baf1e`, no commit on it), then put the file back (`git checkout -- config/look.json`; the tree clean after). The trials are for an ask, not stills for judging.

What S08 has and main lacks, STATED from `warm-slim/warm-0-S08-beside-main.jpg`: the animal stands against a bright haze that falls from the roof hole behind it, and its hair carries a gold edge; main's animal is an even dull brown before a dark roof. MEASURED (`warm-slim/warm-thirds.txt`): whole frame S08 light 76.2, red/blue 1.55; main 60.5 and 1.50. Main is about as warm as S08 and darker; the gap is the top centre (S08 120 111 104; main 56 54 48) and the centre.

Why main has no edge, MEASURED from `world/layout.json` and the look file: the edge on the hair is the rim from an inside cone (`src/world/surfaces.ts`, the lines of `RIM_CONE`), and no cone holds the animal at the rear. The near hole stands at z -22.4 and its light falls straight down (`inside.shaftAlong` 0,-1,0), 3.9 m behind the animal at z -18.5, about 0.9 m wide to a side there; the gap in the right wall lands at 0.67, 0, -16.9, before the animal.

The trials (each: site built in place, two rough stills 1360 by 765, views `spider.test` and `roots.test`):

| trial | rows changed against main | whole frame, `spider.test` | read (STATED) |
|---|---|---|---|
| warm-0 | none (main; byte for byte the pushed still of `0b1baf1e`) | light 60.5, red/blue 1.50 | as above |
| warm-b | `inside.bounceTintByArea.6.tint` 1.15, 0.92, 0.68; `inside.bounceTimesByArea.6.times` 3.6; the near hole's tint 3.4, 2.9, 2.1 | 67.7, 2.06 | an orange wash over the whole room, no edge on the animal: worse, not offered |
| warm-c | the near hole's light slanted toward the walker (a new row, `along` 0, -0.825, 0.565), its tint 4.5, 3.6, 2.2; the spider's `cone01` 1.0 | 94.2, 1.55 | the animal dark against a gold haze, a gold fringe on the hooked pair and the head; the paving bleached |
| warm-d | as c, the tint 2.4, 1.95, 1.25 | 83.0, 1.56 | as c, less bleached; nearest S08 of the four; the paving still paler than S08's (163 149 117 against 109 93 78, bottom centre) |

The lines of `config/look.json` that warm-d needs (at main `0b1baf1e`; the whole change is `warm-slim/warm-d.patch.txt`):

- line 113, `inside.shaftAlongByFire`: a new row "Near hole in the roof of the hall" (it has none; it takes the common `inside.shaftAlong`);
- lines 193 to 198, `inside.shaftTintByFire["Near hole in the roof of the hall"].tint`, 0.85, 0.98, 1.4 now;
- line 1690, `surfaces.rimConeByName["spider-hair-and-fangs"].cone01`, 0.6 now.

Two pairs of lines read against each other (rule 8; I settle neither):

- the near hole's `tintNote` (the quality team, beside S07): "The daylight of the near hole, pale and a little cool against the gap's gold", against S08, where the haze behind the animal is bright and the hair's edge is gold. S07 is the same hall without the animal, so a change for S08 shows in `roots.test` too: `warm-slim/warm-d-S07-beside-trial.jpg` beside `warm-0-S07-beside-main.jpg`;
- the note of `inside.bounceTintByArea.6` (cooled on purpose beside S07, "so the one warm thing is the shaft"), against a reading of "warm light" as a warm room. warm-b took that reading and reads worse; I do not ask for it.

UNKNOWN: whether a standing case goes red on these rows; no list was run on the uncommitted trial. `tests/world/` reads these tables (`air.test.ts`, `inside.test.ts`, `room-tint.test.ts`, `index.test.ts`, `lamp-follow.test.ts`). I did not try a row of `inside.lanternTimesByArea` for the hall: `tests/world/lamp-follow.test.ts` line 165 takes the first area with a row of its own.

What is mine of the warm light: how pale the hairs' tips are in the bake (`tone.hairTip`, the guard hairs' `guardTipTone`). That makes no light; I have not changed it.

The ask: either the word to lay warm-d's three rows on `agent/creatures-spider-warm` (the notes of the rows rewritten, the lists run, stills from the pushed head), or the rows go to the quality team with this paper.

## 2. The slimmer bake: a take for the deputy's look

- Bake branch `agent/creatures-bake-spider-slim`, commit `80564f3cac8fd3a16efbe6c6539c74592a6867a2` (from `07eddffd`; never merged): one number of `pipeline/blender/spider/proportions.json`, `legs.radiusThick` 1.8 for 2.2, one step. Bake folder `/dev/shm/sp1/t71` (15 MB on the memory disk).
- Branch `agent/creatures-spider-slim`, head `e447d7cd10ff14bdc9391aa2524dbd9cce81777b`, one commit on main `0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd`. It stands on main's rear pose, not on `agent/creatures-spider-rear2`, which waits untouched.
- Files: `public/models/spider/spider.glb` (9,639,016 bytes for 9,593,632; 146,319 points for 145,623), `public/models/spider/spider.rough.glb` (4,616,060 for 4,594,336; 69,043 points for 68,711), `src/creatures/spider/body.json`, `model.json`, `parts.json`, `pipeline/blender/spider/RECIPE.md`, `parts/PARTS.json` (by `node tools/parts.mjs`). No test file touched; no new config number.
- MEASURED: the thigh's skin 0.282 m across at its thickest where it was 0.345 m, the shin's 0.201 m for 0.246 m (the config's leg thickness, times the table's number, times the form's share). S08's thigh about 0.235 m, STATED by eye. The record's bones, legs, fangs, foot's rule, abdomen and body are those of the take before to the last figure (compared by code): 28 bones, the count of limbs as it was. The performer's whole take does not move.
- It reads against `slimNote` of the bake's table (trial 63: "At 1.9 the legs began to read as sticks beside S08's", before the legs had their own form). Both lines stand in the table.
- The pairs, unmarked, each still rough tier, 1360 by 765, view `spider.test`, from a pushed head with a clean tree: `warm-slim/slim-before-beside-after-e447d7cd.jpg` (main `0b1baf1e` left), `slim-S08-beside-after-e447d7cd.jpg`, `slim-T-E-beside-after-e447d7cd.jpg`.
- STATED, mine, no score: the floor legs and the hooked pair are slimmer and the parts tell a little better; every limb is still stouter than S08's. The high pair is main's, straight.

- Ran on `e447d7cd` (logs in `warm-slim/`, each with its rc): `npx tsc --noEmit` rc 0; `node tools/parts.mjs --check` rc 0; the quick list whole: 325 files passed, 3,229 cases passed, 1 expected fail, 2 skipped, rc 0, 335 s; the spider's three slow files: 3 files, 36 passed, rc 0, 181 s (`spider.test.ts` 30 s, `spider-late.test.ts` 95 s, `spider-mercy-person.test.ts` 134 s). No standing case red; none edited.
- `tests/core/page.test.mjs` runs beside this take (the page loads the two files). This machine cannot run it: it builds two sites, and rule 10 forbids a second built site here.

## 3. Disk and tools

Every heavy step has its line in `warm-slim/disk.txt` (figures before the step). Tools in `warm-slim/tools/`. The `.rows.txt` files name each trial's rows. One fetch of my own branch `agent/creatures-spider-slim` after its push was not a named fetch; it brought nothing.
