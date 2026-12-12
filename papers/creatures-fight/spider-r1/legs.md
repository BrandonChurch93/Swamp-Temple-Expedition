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

## Added 12:40 AM MT, Dec 12: the hand-in on the deputy's note n4342

### The heads

- The mend: `agent/creatures-spider-r1`, head `c0e631681200abd4f11f4a29750ef54db85b362c`, pushed: `ea512abc9` (the legs), `5b50f8b4f` (the thinner file, the new case, the papers), then main's head `4bf39c647` merged in, never rebased. Main moved by `kit/CLOCK.json` and `kit/PROGRESS.md` alone since `27ce076aa`.
- The script: `agent/creatures-bake-spider-r1`, head `07eddffd877c6806a6550aa25fc8c37037746e6f`, pushed. It stands on the script of take 38, `71785dba0`, which is the one whose bake is main's file byte for byte (point 1 of the note). The bake branch's head, `agent/creatures-bake` at `17d6ba960` (take 39, a bone for each feeler, 30 bones; `agent/creatures-bake-r1` at `9f87c0a48` stands on it), is NOT what was built on.

### Point 3: the thinner file's rings, and the figure

Trial 69's thinner file had 14 rings a part against the whole file's 18. MEASURED: 3,900 places of its skin were not places of the whole file's, and 5,052 of the whole file's were not in it. I did not look for a bar under which that would stand: a bar is the lead's.

Trial 70 (`07eddffd8`): the thinner file keeps the legs' rings and rounds and takes fewer hairs, 9 to a round where the whole file takes 19 (`thin.legsFormAround`). MEASURED: both files hold their skin at the same 7,427 places (8,137 points whose coat is over nought in each), none in one file alone. The figure is that count: 0. The thinner file: 4,594,336 bytes (4,401,120 at trial 69; 3,970,192 on main), 68,711 points, 61,339 triangles, 14,881 hairs (14,601 on main). The whole file is trial 69's byte for byte (sha256 `b470d02b…5fe9`, written again by the bake at `07eddffd8`).

The case: `tests/creatures/spider-legs.test.ts`, new, 2 cases, no number of its own. It holds that every place of the thinner file's skin is a place of the whole file's to the last bit and the other way round, and that the two records count as many points of skin. Red once inside the case on broken copies (a point of skin moved off the skin; a place of skin with no coat; a file with no skin; a record one point short), and red once by hand with trial 69's thinner file in the place of trial 70's (rc 1, 3,900 and 5,052 places). It stands in neither `tests/QUICK-SET.txt` nor `tests/SLOW-SET.txt`, which are the deputy's: it is a quick one (about 6 s of its own).

### Point 4: the papers, written on the branch on the deputy's word

- `ASSETS.md`: 1 line in, 0 out: the row of Dec 11, 2026, 11:24 PM MT, after the row of Dec 8, 2026, 7:59 PM MT.
- `pipeline/blender/spider/RECIPE.md`: 5 lines in, 4 out: the take it is written for (line 3), where the script lies (line 7 and a new first bullet), what it writes (the whole file's line and the thinner file's line).
- Read against each other, named and not settled silently: main's recipe line for the whole file said the coat is over nought on 5,603 points and the tone runs to 2.58552; main's record `src/creatures/spider/body.json` said 5,329 and 2.19986. Both now stand as measured on this take (8,137; 2.19986).

### What ran

On `5b50f8b4f` in a second tree (the first was drawing): `npx tsc --noEmit -p .` rc 0; `node tools/parts.mjs --check` rc 0 (every state as it stood); `tests/core/papers.test.ts` with the spider's eight quick files and the new case: 10 of 10 files, 46 of 46, rc 0 (`spider-r1b.log.txt`).

On `c0e631681`, clean tree:
- the quick list whole with the new case: 318 of 318 files, 3,181 passed, 1 expected fail, 2 skipped, rc 0, 396 s (`spider-r1b-quick.log.txt`);
- the three slow files: 36 of 36, rc 0, 176 s: `tests/creatures/spider.test.ts` 30 s, `tests/creatures/spider-late.test.ts` 94 s, `tests/creatures/spider-mercy-person.test.ts` 131 s (`spider-r1b-slow.log.txt`).
- `tests/core/page.test.mjs` (the deputy's note n3955; the take changes two files the page loads): NOT run. It builds two sites into `out/work/test-page`, which is not on this machine; `dist` is 342 MB, the work disk had 807 MB free, so by rule 10 (n4349) it may not start here.

No new number in `config/`. The performer's whole take does not move: 28 bones, each number for number.

### The pair

Both stills: film tier, `spider.walker` at its own tick, from a pushed head with a clean tree, unmarked, 2720 by 1530.
- before: main `27ce076aa` (sha256 `c4ad2df2…8d27`), drawn 11:11 to 11:50 PM MT.
- after: `c0e631681`, the hand-in head (sha256 `ce2393af…dd32`), drawn 11:52 PM to 12:28 AM MT. Its file is named `spider-walker-film-after-ea512abc.png`, a name given before the branch moved: the log's HEAD line says `c0e631681`.
- `spider-legs.before-beside-after.jpg` and `spider-legs.after-beside-TE.jpg`: each half 646 by 363 by a plain downscale, each pair 1292 by 363, read by code.

What I see, and I score nothing. Nearer T-E: a thigh is one thickness and no wedge; on the standing legs a knee and a second joint can be told; the feet end blunt. Lower or no better in the hall's view: the two raised thighs stand as heavier, even columns, stouter against the body than T-E's legs; the necks of the lower leg are faint under the coat at this size; the thigh's smooth panels (the hair, item 4) are as they were.

### The second tree

`/home/user/workspace/ste-hb`, which my disk ask named as one that could go, now stands detached at `c0e631681` with a link `node_modules` to the first tree's. Nothing in it is unpushed. It can still go.
