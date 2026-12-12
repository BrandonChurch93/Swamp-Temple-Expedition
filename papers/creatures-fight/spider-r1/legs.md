# The spider's round, first mend: the legs by T-E

Written by `creatures_builder`, Dec 11, 2026, from 10:41 PM MT on (times from the clock). On the deputy's note n4322 of 10:37 PM MT, points 2 and 3: "FIRST: the legs by T-E."

## What the look read

The deputy, alone, at the film still from the walker's eyes beside S08 and beside T-E at phone size: "(1) the legs, [~] wedges bent once, no part or joint to be told". Reading 4, unchanged. Nothing is scored or closed by me.

## The heads

- The mend: `agent/creatures-spider-r1`, `ea512abc919a860bcf4ae0816057439f93c1ef97`, one commit on main `27ce076aac256070383bd6f2df939072be15b339`.
- The script: `agent/creatures-bake-spider-r1`, `40fc4de9463c6cde8df8531a29bb9d578d6733e3` (trial 69), on `3fe0e8f15` (the script as main's body holds it).

## What reads against what (named, not settled by me)

1. The bake branch's head against main's body. `agent/creatures-bake-r1` holds the spider's script at take 39 (`17d6ba960`, a bone for each feeler: 30 bones). Main's body is take 38 (`71785dba0`, 28 bones); take 39 was never laid on main. A mend built on the head would bring two bones in with it. I built on take 38's script: `3fe0e8f15` sets the three files back, and MEASURED its bake, packed, is main's file byte for byte (9,634,952 bytes, sha256 `d29f2e55…c277b`). Take 39 stands untouched at `17d6ba960`.
2. T-E against the deputy's picture note of Dec 8, 6:47 AM MT ("your legs are tubes of one thickness, the picture's are stout at the thigh and taper"), which trial 65b followed beside S08. By the ruling of n4317 point 3, T-E leads for the leg's own form, its taper too: the thigh is now less stout (0.37 m where it had 0.43) and the leg tapers less (the foot's part 0.20 to 0.16 m where it had 0.16 to 0.10).
3. The thinner file's skin. Its legs carry 14 rings a part where the whole file's carry 18 (6,889 skin points for 8,137), so that its hair stays near its old count (14,513 for 14,601). Until now the two files held the same skin points (5,329). The test of the thinner file asks the same bones, the same material and fewer triangles, and passes.

## What changed, in the bake's table (`legs.form`, read for the eight legs alone)

- Three outlines, shares of the leg's thickest radius: the thigh 0.98 at its stoutest (1.15 before) and 0.82 before the knee (0.64); the lower bone as three parts, each a little barrel, with necks at 0.2 and 0.62 of its length (0.58 and 0.50 beside 0.78, 0.72 and 0.60); the foot's part 0.50, closing over its last fifth (0.44 to 0.27 before).
- Rings 18 a part, one round of hair between two rings (9 and 3 before): as many rounds a part, and a neck has rings to stand on.
- Lines: each part's middle line leaves its bone's straight line toward the knee's side: 0.03 of the thigh's length at its middle; 0.035 and 0.065 of the lower bone's at its two necks; nought at both ends, so the joints stand where the bones meet.
- The feelers keep the legs' three outlines of before: their points are not moved.
- No bone and no joint added or moved: 28 bones, the rig's two bones a leg and the file's three as before. A neck within a bone does not bend.

`--legs-before` leaves the form unread: MEASURED, its packed file is take 38's, byte for byte.

## Measured by code, before and after

`legs2.py` (beside this paper as `legs2.py.txt`, its output `legs2.log.txt`): the skin's thickness in tenths along each bone of the first leg.

| bone | before (take 38) | after (take 40) |
|---|---|---|
| thigh, 1.250 m | 0.43 falling to 0.24 m | 0.37 falling to 0.28 m |
| lower, 1.271 m | 0.29 falling evenly to 0.16 m | 0.31, neck 0.26, 0.30 to 0.25, neck 0.22, 0.22 to 0.19 m; middle line up to 0.08 m off the bone's |
| foot's part, 0.279 m | 0.16 to 0.10 m, tip 0.03 | 0.20 to 0.16 m, tip 0.11 |

The files: `spider.glb` 9,593,632 bytes (9,634,952 before), 145,623 points, 34,109 hairs (146,827; 35,112); `spider.rough.glb` 4,401,120 bytes (3,970,192), 65,991 points, 14,513 hairs (64,783; 14,601). The animal at rest spans 2.829 m (2.784 before): the blunt feet stand 2 cm further out a side; its lowest point as before, 0.006 m under the floor (a hair).

## Does the performer's whole take move

No, by reading: `src/creatures/spider/body.json` holds the same bones, legs, fangs and foot's rule to the last figure; what changed in it is the bytes, the sums, the span at rest and the counts of the coat and the tone, none of which the rig reads (`restSpanM` is read by the tests of the file alone).

## Outside my label, not written

- `ASSETS.md`: a row for this take after the spider's last row.
- `pipeline/blender/spider/RECIPE.md`: line 3 (the take it is written for), a new first line under "Where the script lies" for `40fc4de9`, the bytes and sums under "What it writes".
Both as with the alligator: on a small head of their own after the landing, on your word.

## No test added

A case that guards the necks needs either a threshold, which is the lead's, or the necks' places in the record. Say if it is wanted and which.

## What ran, on `ea512abc9` (raw logs in `out/work/creatures/sp1/log/`)

- `npx tsc --noEmit -p .`: rc 0.
- `node tools/parts.mjs --check`: rc 0 after `node tools/parts.mjs` wrote `parts/PARTS.json` (the spider's three rows: twelve sums and the script's branch and commit; every state as it stood).
- The spider's eight quick files: rc 0.
- The quick list whole: 317 of 317 files, 3,179 passed, 1 expected fail, 2 skipped, rc 0, 493 s (ended 11:07 PM MT).
- The spider's three slow files and the two film stills: running from 11:08 PM MT; this paper is added to when they end.

## The pair, drawing

Both from a pushed head with a clean tree, film tier, `spider.walker` at its own tick, unmarked:
- before: main `27ce076aa`, the head the mend stands on. The still of 9:42 PM MT was drawn from `62b36d0df`; since then main changed how the hall of roots is drawn (`src/scenes/roots/draw.ts`, `config/look.json`, 25 commits), so it is no fair before.
- after: `ea512abc9`.

## Look's answer

A low mail of `/root/look_builder`, 11:00 PM MT, answers my question of 10:28 PM MT (sent before n4317 point 5). Saved word for word as `out/work/creatures/LOOK-D11-2300.md`. I build nothing on it.
