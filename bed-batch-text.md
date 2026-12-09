# The bed beside the causeway: batch text for condition (a) of note n3363, and how the bed alone can be laid

By `hero_second_builder`, for `/root/lead_deputy` and the lead. Paper only: every figure below was read by git on my machine at 12:52 to 12:54 AM MT, Dec 9, 2026 (the clock), by the script `out/work/bedpaper/measure.sh`; its raw output is `bed-measure.txt` beside this file. Nothing was drawn, built, baked, committed to a branch that is merged, or pushed for it. No branch was made. MEASURED means: by that script or a command named here. Nothing here is marked complete, finished or passed.

One thing to name first. To read what "the bed alone over main" would be, I let git lay the bed's one commit over main's tree in its object store (`git merge-tree --write-tree --merge-base=8e20d747^ origin/main 8e20d747`). That wrote a tree, `d9675ca34280f7fddbc0fa6af8aee5e4527db7b2`, with no commit, no ref, no branch and no change of any work tree; nothing points at it. Note n3363 says "no draw and no new branch yet"; whether that also bars such a tree is not said. I did it before I had read my saved texts again after a cut of my memory (the hundred-and-thirty-ninth slip of n3043, point 6; recorded in REPORT.md, `d4179caa`). I write no further tree before your word.

## 1. What 357dbc1d holds over main (MEASURED)

- Main: `6bb9734b2f6eabc29a80b7a914661968aa74edeb`. Merge base with `357dbc1d`: `dd81efcc751d2a4b132b9144e03f3f2f8d40b588`. 113 commits (94 not merges, 19 merges of `origin/main` into `agent/hero`), 43 files, 1,462 insertions, 322 deletions: the same as the lead's count.
- Of the 94, 91 touch `pipeline/blender/causeway/sample/REPORT.md` alone (my report's lines). Three touch more:
  - `8e20d747a` THE BED: 13 files beside REPORT.md (14 files, 636 insertions, 10 deletions).
  - `3a67017c7` take 49 and `d230598eb` take 50 (the plinths' rings, the roots): 30 files each beside REPORT.md.
- After the bed's commit the head holds only two more changed files: `kit/PROGRESS.md` (from main, by merge) and REPORT.md.
- So the bed is ONE commit, `8e20d747a63368aae1b03017a0f18d9b5b23fc84`. It is the only commit of the 113 that touches `bed.py`, `bed.test.ts` or the bed's `.glb`.

## 2. The files that build the bed, and what laying them over today's main changes (MEASURED on the scratch tree)

Against main `6bb9734b`: 13 files, 635 insertions, 10 deletions (REPORT.md left out; with the commit's one line of REPORT.md it would be 14 files).

Eight files come out byte for byte as `357dbc1d` has them (same blob, same sha256):

| file | new on main? | lines | sha256 |
|---|---|---|---|
| `pipeline/blender/causeway/sample/bed.py` | new | +230 | `9c135f0cd3b5c606a2364a316eaa5fae7c03be46adc3689ebcb6f1d87cce69e9` |
| `pipeline/blender/causeway/sample/join_records.py` | edited | +14 | `f90ccc091bc22403955edbf811fd5b44cd883e6c6bdac4e526711bcf1a79ae16` |
| `pipeline/blender/causeway/sample/mound.py` | edited | +3 −3 | `9b45596b4ffab2d0f3be1e2083abe5d1a215e5b01ff27b79cf199707b3488cf2` |
| `public/models/causeway/bed-beside-the-causeway.bed.glb` | new | 262,568 bytes | `745128a26b58e010c774c22340a7e5adc6cabe71326197b23fca0dbe21728eb6` |
| `src/scenes/causeway/sample/bed.test.ts` | new | +145 | `15f7c34ba8cb06d0325efeeea619cdcfed55acf99de91045d39019939aa064cc` |
| `src/scenes/causeway/sample/head.ts` | edited | +41 −1 | `ce7e96dab7431f1a921b5373aad1d59d3ee0d14a0ef23e59066508393afe0e0d` |
| `src/scenes/causeway/sample/others.test.ts` | edited, A TEST FILE | +3 −3 | `05bcc0d322b5c27f06cb8c72c93d88efb4ed0ca9eaf64074854270e0e770ee84` |
| `src/scenes/causeway/causeway.test.ts` | edited, A TEST FILE, NOT MY FOLDER | +2 −2 | `e247d133a1c836cecbe7885a9d94cb73c585f46bbb84aed9611008e7108f2f7b` |

Five files are MIXED: `357dbc1d` holds the bed's lines and the lines of takes 49 and 50 in them. Laid alone they are main's file plus the bed's lines only, so they are NOT equal to `357dbc1d`'s by sha256 and cannot be:

| file | the bed's lines over main | what `357dbc1d` holds beyond (takes 49 and 50; not laid) |
|---|---|---|
| `ASSETS.md` | +1 (the bed's row) | 2 lines changed |
| `pipeline/blender/causeway/sample/RECIPE.md` | +19 (the bed's recipe) | +44 −36 |
| `pipeline/blender/causeway/sample/head.json` | +4 (`numbers.bed` and its note; no other key differs from main's) | +104 −21 (14 numbers of the rings and roots) |
| `public/models/causeway/models.json` | +39 −1 (`beds`, `bedsNote`; with those two keys taken away it equals main's) | +320 −218 |
| `src/scenes/causeway/sample/checks.ts` | +134 (the bed's checks) | +92 −12 |

Git lays all five without a conflict; the one conflict is in REPORT.md.

What the 13 files change in the world: one more built model is drawn in the causeway, the bed under the water beside the paved way (`Bed beside the causeway` of `world/layout.json`; two meshes, 9,224 and 168 triangles; one file of 262,568 bytes at every tier; wearing two look rows that main's `config/look.json` already has, `silt-floor` and `fallen-causeway-head-stone-pale-with-lichen`), in the place of that part's stand-in. No file under `references/`, `world/`, `sound/`, `kit/` or `config/` is among them; none names `bpy`; none is KTX2; none is over 50 MB. `src/scenes/causeway/parts.json` and `parts/PARTS.json` are NOT among them: the row `causeway.bed-beside-the-causeway` reads `stand-in` on main and on `357dbc1d` alike.

NOT laid (they stay on `agent/hero`): 33 files under `pipeline/`, `src/` and `public/` in which `357dbc1d` differs from the scratch tree: the eight looks of takes 49 and 50, the head's three `.glb`, the four plinths' sixteen files, `head.test.ts`, `plinth.test.ts`, and the takes' lines in four of the five mixed files.

## 3. Whether anything else of my line is needed for the bed to build

By the text, nothing (MEASURED by code on the scratch tree, not by a run):
- `head.ts` is byte for byte `357dbc1d`'s: takes 49 and 50 never touched it.
- The bed's 134 lines of `checks.ts` and the whole of `bed.test.ts` name none of the nine top names that the takes' lines declare there (`PlinthDark`, `PlinthRing`, `PlinthRingTone`, `RootFootSaid`, `plinthDampFaults`, `plinthDarkFaults`, `plinthRingFaults`, `rootDiveKeepFaults`, `rootUprightFaults`).
- `models.json` of the scratch tree: 170 records with a file and a sha256; all 170 equal the file that tree holds.
- `bed.py` imports `glb`, `unit3` from `mound.py` and `slug` from `variants.py` (both as on main, save the three lines of `mound.py` above); it names none of the 14 numbers of `head.json` that the takes changed.

UNKNOWN until it is run: the four on the bed alone. The four ran on `357dbc1d`, which holds takes 49 and 50 (tsc 0, build 0, determinism 0, test with ONE red, `src/scenes/causeway/causeway.test.ts` line 69, by the run's own status file). It never ran on the bed without them. Also UNKNOWN: that `bed.py` run again on that tree writes the same `.glb` (the recipe says so, STATED).

Cleared for main by an earlier mail of the lead: NOTHING else of this line. Take 49: out (n3124). Take 50: "the ring form is CLEARED as a form" and "It stays out of main until the review is sent ... the rings must read" (n3253, C): a form, not a landing. I name no mail that clears either, because there is none.

## 4. Test lines: named here first, none moved

The bed's commit of Dec 8 already holds changed lines in two test files that are on main. They lie on `agent/hero` only. For the bed to land they would have to move on main, so by n3363 ("No test line moves; if one must, its line comes to me first") here they are, old and new, word for word in `bed-measure.txt`:
- `src/scenes/causeway/causeway.test.ts`, lines 16 and 32 (the build team's folder, not mine): `bedSolids` joins the import and `...bedSolids(sources)` joins the list `solids`, between the plinths and the fallen heads. No expect line changes. The same line was moved the same way by this line's earlier commits each time a kind of part got its built form (`b43e0c43a`, `f0b4c61d0`, `d9768776a`, `c82a2e37c`; all on main).
- `src/scenes/causeway/sample/others.test.ts`, lines 482, 483 and 486 (my folder): `headTable.beds` joins the order of the drawn models and the count of files; line 486 is an expect line.
- New: `src/scenes/causeway/sample/bed.test.ts`, 145 lines, four cases.
- `head.test.ts`, `plinth.test.ts`: not touched by the bed; nothing of them is laid.
Why they must move, by the text (not run): line 41 of that file holds the count of the drawn built models to the length of that list (`expect(heads.length).toBe(solids.length)`), and with the bed drawn the list is one short without line 32. If these lines may not move, the bed does not land; I change nothing either way.

The known red stays: `causeway.test.ts` line 69 wants a drawn model's row to read as made by script; the row reads `stand-in`. So a branch with the bed alone is red there, by the same code, until the tools' record write of condition (c) is in the same batch. I touch no row.

## 5. Proposal: HOW the bed alone is laid (three lines)

1. ONE commit on a new branch off main's tip of that hour (you name the branch; my brief lets me push to `agent/hero` and `agent/hero-bake` only): `git cherry-pick 8e20d747a` and nothing else; REPORT.md is kept as main has it (the commit's one line of it is dropped).
2. Nothing else of my line is needed: 13 files; the eight of section 2 equal `357dbc1d`'s by sha256 (list above, checked again by code on the branch); the five mixed files equal main's plus the bed's lines only, shown by `git diff` against main and against `357dbc1d`; takes 49 and 50 stay out.
3. Proofs on that branch before it is offered, each only on your word since they run or draw: the four (expected: the one red at line 69 until (c)); `bed.py` run again, its `.glb` the same sha256; then (b), the judged views main against the branch. Main moves four times before: the pick is made again on the newest main, and this text's figures are read again then.

The other way, a merge of `357dbc1d` itself, brings takes 49 and 50 with it and is ruled out by (a).

## 6. Lines that read against each other (named, not settled by me)

- n3353 "your bed's row stays stand-in ... you wait" against n3363 "Hero's bed MAY LAND": n3363 is the later and says it replaces n3353 for the bed; I follow n3363.
- The brief, "the rest of `src/scenes/causeway/` ... is the build team's: touch nothing there", n3314 "touch no test line" and n3363 "No test line moves" against the bed's commit, which holds lines 16 and 32 of `causeway.test.ts`: section 4.
- The brief, "You push only to `agent/hero` and `agent/hero-bake`", against a branch off main for the bed: you name it, as you did `agent/hero-proof`.
- Condition (a), "the bed alone", against the bed's commit holding one line of REPORT.md: my proposal drops it.
- n3311 "Change no row of parts/PARTS.json" and condition (c) against the red at line 69: the row is the tools' and the lead's, not mine.
