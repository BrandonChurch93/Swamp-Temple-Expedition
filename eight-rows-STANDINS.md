# Eight rows that read stand-in and are drawn from a made model (n3619)

Far, 7:02 PM MT, Dec 9, 2026. A reading: nothing built, nothing drawn, no row flipped, no file of main or of a unit changed. Read on `origin/main` `6a982c0a5d9754f4ce3ad686bcec05f833703f8f`; the eight rows and their eight model files are the same on `lead/batch18` `383553163` (MEASURED: the eight rows of the units' lists and of the register equal, 8 of 8 each; the eight blobs equal). Each figure is labelled MEASURED (by me, by code, today), STATED (another's or a paper's word) or UNKNOWN.

## One line a row

Every row below: state `stand-in`, `madeOf.by` `stand-in`, no script named, mark none (MEASURED, the unit's `parts.json`). "Check misses" names the two things of the next section, 1 and 2.

| Row | File the page draws | Which of the two | The kit's plan | Script, branch, commit | Check misses |
|---|---|---|---|---|---|
| `flooded.wading-ledge-landing-at-the-foot-of-the-stair` | `public/models/flooded/wading-ledge-landing-at-the-foot-of-the-stair.glb` (55,980 B, sha256 `4bff7615a3db…`, 910 triangles; MEASURED) | MADE BY THE PLANNED METHOD; waits for the flip | `kit/03-METHOD.md` line 79 (the places inside: The places), line 111 (headless Blender scripts under `pipeline/`, from the layout and the pictures) | `pipeline/blender/flooded/build.py`, `agent/walk-rooms-bake`, `309039df` (flooded take 50; main's commit `253e13cf0` names it; MEASURED) | 1 and 2 |
| `flooded.sunken-plank` | `public/models/flooded/sunken-plank.glb` (10,392 B, `8c5051fc8a62…`, 162 triangles) | MADE BY THE PLANNED METHOD, the baseline's; waits for the flip | The row names `Scenery from the pictures`, which line 125 has OFF; its named fallback, line 137, is the baseline, The places: line 113 (scattered pieces: roots, planks, a small set of made pieces) | the same script, `agent/walk-rooms-bake`, `309039df` (take 50; `253e13cf0`) | 1 and 2 |
| `flooded.pale-roots-on-the-floor-under-the-water` | `public/models/flooded/pale-roots-on-the-floor-under-the-water.glb` (117,588 B, `bebf15fa3938…`, 2,520 triangles) | MADE BY THE PLANNED METHOD, the baseline's; waits for the flip | as the plank: lines 125, 137, 113 | the same script, `agent/walk-rooms-bake`, `745f6c6e` (flooded take 2; `4a1ada5ea`) | 1 and 2 |
| `flooded.sunken-head-pitted-on-its-side` | `public/models/flooded/sunken-head-pitted-on-its-side.glb` (465,268 B, `c5a95adf4e7d…`, 10,440 triangles) | MADE BY THE PLANNED METHOD, the baseline's; waits for the flip | as the plank: lines 125, 137, 111 | the same script, `agent/walk-rooms-bake`, `c06b9108` (flooded take 23; `0c26c6dea`) | 1 and 2 |
| `sideroom.side-passage-landing` | `public/models/sideroom/side-passage-landing.glb` (168,464 B, `5df47baefcc7…`, 4,138 triangles) | MADE BY THE PLANNED METHOD; waits for the flip | lines 79 and 111 | `pipeline/blender/sideroom/build.py`, `agent/walk-rooms-bake`, `8a3c43c1` (side room take 60; `37b8f1b39`) | 1 and 2 |
| `sideroom.side-passage-step-up-3` | `public/models/sideroom/side-passage-step-up-3.glb` (19,160 B, `1ce4417b2e78…`, 356 triangles) | MADE BY THE PLANNED METHOD; waits for the flip | lines 79 and 111 | the same, `8a3c43c1` (`37b8f1b39`) | 1 and 2 |
| `sideroom.side-passage-step-up-4` | `public/models/sideroom/side-passage-step-up-4.glb` (723,036 B, `1103a2941c75…`, 18,964 triangles) | MADE BY THE PLANNED METHOD; waits for the flip | lines 79 and 111 | the same, `8a3c43c1` (`37b8f1b39`) | 1 and 2 |
| `gate.round-stone-door` | `public/models/gate/stone/round-stone-door.glb` (549,208 B, `c634f8245ff2…`, 8,064 triangles) | MADE BY THE PLANNED METHOD; HELD by the lead's word (n3317), see the door's section | line 80 (the temple front and round door: Hero things), lines 153 and 155 (`T-J`; sculpted by Blender script from their sheets) | `pipeline/blender/gate/stone.py`, `agent/scenes-far-bake`, `0417c2e2` (the door's take 60; `53966cce8`) | 1 and 2, and the three terms of n3317 |

What stands behind "made by the planned method", and its limits:

- MEASURED: each of the five script commits is known to git, lies behind the head of the branch named, and holds the script at the path named. Each is the commit that main's own commit names as the bake of the take that last wrote the file. This is the form the 49 rows of these two rooms took when the lead ruled them built on Dec 9 (commits `5a5ccceff`, `c82c35802`, `9142d57ad`, `3588aad56`: "by their bake record").
- MEASURED: the seven room files come from the same two scripts and the same takes as rows beside them that read built now. The steps up 1, 2, 5 and 6 read built with `8a3c43c1`; 3, 4 and the landing do not. Three wading ledges read built with `309039df`; the landing does not. Three rows of the flooded room with the method `Scenery from the pictures` read built.
- UNKNOWN to me: why the lead's rulings did not name these seven. The rulings stand in notes n3316, n3318, n3324, n3328 and n3329 (named by the four commits); none of them is among my notes. The seven files were made by walk's takes, on walk's bake branch.
- STATED (the flooded room's RECIPE on main, lines 175 to 179 and 211): the room's script runs the hall's script from the layout's solids; the plank is "one worn block", the pale roots "tapering strands that fork". Not measured by me for this paper: whether a file holds the sculpted detail and baked maps of line 111's last sentence. The plank has 162 triangles; the ten steps down that read built have 12 each.
- Rule 54's call on each row is the lead's. I hold none of the eight to be of the second kind.

## What the parts check still misses, in its own words

Run by me on a scratch copy: `tools/lib/parts-core.mjs` of `origin/main`, its own `gatherParts`, in memory, against main's tree as git holds it; the eight rows turned only in the text handed to the check; no file of any tree written (the reader: `out/work/eight/check.mjs`, print `run-main.txt` beside it; MEASURED).

- The tree as it stands: 0 faults; counts stand-in 31, built 314, fallback 0, ended 2; the register reads as the lists give it.
- 1. State turned to `built`, the rest left: for each of the eight, `a part in state "built" is made by one of: script, code; this one says "stand-in"`.
- 2. And `by` turned to `script`, no script named: for each, `it is made by a script and does not name the script's branch, commit and path (addendum 005, rule 56)`.
- With both filled (state, `by: script`, and a script's branch, commit and path): 0 faults, counts stand-in 23, built 322. The check asks nothing more of a row. The files are tracked already.
- The check flips nothing. A row's word comes from the folder's `parts.json`; `npm run parts` writes the register from it.

What `kit/05-ARCHITECTURE.md` line 142 names and the check does not read (MEASURED from the code):

- "the hash changed since it was one": `parts-core.mjs` lines 254 to 257 keep the files' hashes of the row's last stand-in state as `standInSha256`, and line 470 describes the field with the kit's words ("the parts check passes only when the hash has changed since"); no code under `tools/` or `src/` compares the two (a search: 5 lines in `parts-core.mjs`, none a compare). Each of the eight would flip with every file at the hash it had as a stand-in, since the made file entered the row while the row read stand-in. Of the 314 built rows on main, 272 keep `standInSha256`, and in 54 of them every file has the hash it had as a stand-in.
- "no flagged pixel or code path remains": not read by the parts check. The count of marked pixels in the stand-ins view is made by whoever draws it (n3608: the deputy's own draw), not by `npm run parts`. The units' own code asks the reverse of a handed-in file: `madeFaults` faults a part whose file is handed in and which is not drawn as a model with `standIn: false` ("it is not drawn as its made file"; `flooded/made.ts` line 95, `sideroom/made.ts` line 102), and the units' tests hold that list empty (`flooded/made.test.ts` line 73, `sideroom/made.test.ts` line 62).

## If the lead rules a row a stand-in: where it would have to flag itself

Today a made model carries no flag whatever its row says (MEASURED):

- The unit's code hands a file in where the row's `madeOf.files` names it, and does not ask the row's state: `src/scenes/flooded/made.ts` line 28, `src/scenes/sideroom/made.ts` line 28, `src/scenes/gate/stone.ts` lines 40 and 41. The thing is then made with `standIn: false`: `flooded/made.ts` line 53, `sideroom/made.ts` line 60, `gate/stone.ts` line 58. Owner: far (the units' files).
- The engine's contract allows a model no flag: `src/core/draw.ts`, `BuiltModel` has `standIn: false`, and the contract faults "it is a built model and carries the flag of a stand-in". The stand-ins view marks only a `StandIn` (`src/core/standins.ts` line 618) and draws every model dim (line 688); its count reads `StandIn` things alone (lines 418 to 420, 887). Owner: the engine (`src/core/` is not a unit's to edit).
- So the mend has two halves: the engine lets a model drawn for a stand-in row carry the flag and marks it in the view; then far sets the flag from the row's state in the three files above. The second half cannot be written before the first.

## The gate's round door

What I know (MEASURED unless marked):

- The lead held it (n3317, Dec 8) because `src/scenes/gate/draw.ts` drew the stone disc as a flagged cylinder under the door's own part. His three terms: the disc drawn from its built file; that mend on main through the gate with a same-pixels proof where the slot holds no disc; a pair with the disc in the hole showing no flagged pixel.
- Term 1: met in code. `gate/draw.ts` lines 65 to 69 draw the disc from the hands' built file under the hands' part. My commit `baf0b0e10` lies behind main and batch18; the file's blob is the same on all three (`198c38330`).
- Term 2: on main. The pair of `gate.test` at the rough tier, before and after, is the same bytes (my offer, `disc/take38-OFFER.md` on `agent/scenes-far-proof`, line 36). STATED: the lead measured the pair himself and took it (n3551).
- Term 3: the plain pair at the seated frame differs at 24,180 px, all inside the disc's box, 0 outside (the offer, line 30). STATED: the lead's own measure of the stand-ins pair, 24,118 px (n3390). Whether that settles "no flagged pixel" is his to say.
- Two stand-in code paths remain under the door's part: `gate/draw.ts` lines 70 to 74 (the flagged cylinder, drawn only if the config names no disc file; it names one, `hands.build.toolModels.disc`) and line 89 (the door's grey stand-in, drawn only if no door file is handed in). `gate.test.ts` line 39 holds the door in `wordWaits`. Owner of all three lines: far. Each needs the lead's word first: a row, a test line and a code path.
- Open: gate-1 stays open until a fresh reviewer's word (n3551, rule 42). Not mine to close.

What is near's to say: the gate's growth is near's (n3311: its ferns, its vines over the left front, its roots and moss over the tiers), and six of the gate's built rows were made by near's script (`pipeline/blender/gate/build.py`, `agent/scenes-near-bake`). Whether growth of near's lies over the door in a frame that would be judged for the door's flip, and whether a take in near's hand changes `gate/draw.ts`, I cannot say for near. UNKNOWN to me: anything else near holds on the door.

## What the review-stop check reads

The register and one logged line; not the view. `stopStandIns` (`tools/lib/gate-core.mjs` lines 1025 to 1046) reads `parts/PARTS.json`: no row of the look-sample unit (`boardwalk`) and no row of another unit that carries the stop's mark (`sample`) may read `stand-in`. Then it looks for one line of `kit/PROGRESS.md` with the words `standins`, "stop N", "every frame" and "MEASURED". It draws no view and counts no pixel. None of the eight rows is in `boardwalk` or carries a mark, so the check reads none of them as main stands (MEASURED).
