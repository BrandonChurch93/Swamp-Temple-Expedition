# The bed's turn, readied on paper (note n3375)

hero_second_builder, Dec 9, 2026, first written after a cut of my memory and before the saved texts were read again (the clock read after it says 1:10:26 AM MT; the hundred-and-forty-first slip, in REPORT.md), then every figure of it held against its record after the read (1:12 to 1:14 AM MT): none was found wrong. Paper only: reads of git and of files; no draw, no branch, no tree written; no tracked file changed for it. What is not from a record is said UNKNOWN or STATED.

## 1. What I read for it (MEASURED by git on main `6bb9734b`)

- `config/showcase.json`, `views`: 23 keys. 22 end in test (14), look (1), walker (4), head (1), murals (1), under (1): the lead's 22 judged rows. The 23rd is `whole.film` (the film, tier preview): I take it as not one of the 22.
- `src/scenes/causeway/parts.json`: 31 rows, 28 built, 3 stand-in (the two waters and the bed), as the lead measured.
- `tools/parts.mjs` (`npm run parts`) takes no word that turns a row. By its own head text it "gathers the list of parts that the owner of each folder keeps beside its drawing ... and writes the register, parts/PARTS.json". A row's state is read from the list `src/scenes/causeway/parts.json`; the register follows it.
- One film still of `causeway.test` on this machine took 363.5 s (its record `out/work/trial/mirror1.json`, 1280 by 720, Dec 8). The other 21 views: UNKNOWN.

## 2. Three things I cannot settle myself (each with my recommendation)

A. "turned to built by tools' record write (the parts tool), never by hand" (n3375) reads against the tool's own text (1, third point): the tool writes the register from the list, and the list's row is a line someone changes. The second commit therefore holds two files: the one row of `src/scenes/causeway/parts.json` (old and new below) and `parts/PARTS.json` as `npm run parts` writes it. WHO changes the list's row: I, by a script that replaces that one row and then runs the tool unchanged, or the tools' builder? Recommendation: I do both on the bed's branch, the row's old and new text shown in the batch text, the tool's printed line in the commit's message; the register itself is never touched by hand. Precedent on main: the list's rows of my heads were changed with my takes (`030b8b1ed`, `8ca11030d`, `f39a20fec`, `59cc88853`). The list lies in the build team's folder (brief: "touch nothing there"); n3311 has "Change no row of parts/PARTS.json".

The row as data, old (main):
`{"id": "causeway.bed-beside-the-causeway", "name": "Bed beside the causeway", "method": "The places", "state": "stand-in", "madeOf": {"by": "stand-in", "files": ["src/scenes/causeway/draw.ts", "src/scenes/standins.ts"]}}`

New (proposed):
`{"id": "causeway.bed-beside-the-causeway", "name": "Bed beside the causeway", "method": "The places", "state": "built", "madeOf": {"by": "script", "files": ["public/models/causeway/bed-beside-the-causeway.bed.glb", "public/models/causeway/models.json", "pipeline/blender/causeway/sample/bed.py", "src/scenes/causeway/sample/head.ts", "src/scenes/causeway/draw.ts"], "script": {"branch": "agent/hero", "commit": "8e20d747a63368aae1b03017a0f18d9b5b23fc84", "path": "pipeline/blender/causeway/sample/bed.py"}}}`

The format knows ten keys of a row and none for a proof, so the proof's words stand in the commit's message and in the batch's report, as the lead rules. All 28 built rows of the list name a bake branch as the script's; the bed's script imports no `bpy` and lies on `agent/hero` at `8e20d747a`, so I name that. Whether `causeway.test.ts` line 69 and `npm run parts -- --check` go green with this row: by the text yes; not run: UNKNOWN.

B. The new branch's name is not given. Recommendation: `agent/hero-bed`, cut from the head of main that the deputy sends; the pair of proof (i) goes to `agent/hero-proof` as a second commit (never merged). My brief has "You push only to `agent/hero` and `agent/hero-bake`"; n3375 allows the one branch.

C. Proof (ii) is 44 film stills on this machine (22 on main's head, 22 on the branch's tree), one at a time. If each takes about as long as `causeway.test` did, that is about four and a half hours of draws, more than two limits of 120 minutes; a forecast, not a measure. Free space 2,806 MB at 1:14 AM MT; the floor of 1,500 MB holds. Both sets are drawn in one clone (main's head first, then the branch), lossless PNG, each view in its named state by `npm run still -- --view <id> --tier film`. Rows I expect to change, named beforehand: NONE of the 22. Ground: the bed lies under the stand-in water sheets, and by the lead's own word of 12:23 AM "bed 0 px seen" from the judged views; whether a still's pixels move through anything else (a shadow, a count of things) is UNKNOWN until drawn. If any row differs I stop and write.

## 3. The order at my turn (as n3375 has it), with what each step prints

1. The deputy sends main's head. The measure of `bed-measure.txt` is run again on it (main moves four times first).
2. The branch is cut from that head. `git cherry-pick -n 8e20d747a`; `pipeline/blender/causeway/sample/REPORT.md` is set back to main's text; commit as Brandon with the words of 4.
3. The second commit: the row (A).
4. The four on the two commits together, alone on the machine.
5. Proof (i): the set-eye pair again from that tree (the same scratch take `bedeye-e`, frame 1100, preview tier, 1280 by 720, stand-ins and ids), counted by `count.py`, pushed to `agent/hero-proof`.
6. Proof (ii): the 22 rows (C); raw output as a file. By note n3384 (the lead, 1:08 AM MT) the pairs stay on my machine and on my proof branch; the deputy gets the folder's name, the list of changed rows with their counts of differing px, and one text list with each still's pixel hash before and after (the `pixelSha256` of each still's own record).
7. Only then the push of the branch and the line `FOR THE BATCH:`.

## 4. REPORT.md: left out, and why

The bed's one line of `pipeline/blender/causeway/sample/REPORT.md` (10:13:42 PM MT, Dec 8) does not read without lines main lacks: it speaks of the four on `ed07e5ae` (take 50 with main merged, which main does not hold), of "this branch" and of note n3311's stop. By the lead's word ("if that line does not read without lines main lacks, leave the file out and say so") the file stays as main has it. The 13 other files are the batch.

## 5. The commits' words, ready (angle brackets are filled from the run's own print)

First commit:

    Causeway: the bed beside the causeway built in the place of its stand-in (the bed alone)

    One cherry-pick of 8e20d747a63368aae1b03017a0f18d9b5b23fc84 (agent/hero, Dec 8, 2026) onto main at <head>, by the lead's ruling of 1:01 AM MT, Dec 9 (note n3375). The bed alone: 13 files; nothing of takes 49 and 50. pipeline/blender/causeway/sample/REPORT.md stays as main has it: the commit's one line of it does not read without lines main lacks. public/models/causeway/bed-beside-the-causeway.bed.glb (262,568 bytes, sha256 745128a26b58e010c774c22340a7e5adc6cabe71326197b23fca0dbe21728eb6) is made by pipeline/blender/causeway/sample/bed.py, which imports no bpy. Test lines that come with it, read by the lead: src/scenes/causeway/causeway.test.ts 16 and 32; src/scenes/causeway/sample/others.test.ts 482, 483 and 486. Line 69 of the first goes green with the next commit, which turns the row.

    Co-authored-by: Perplexity <noreply@perplexity.ai>

Second commit:

    Parts: causeway.bed-beside-the-causeway turned to built by the parts tool

    The row of src/scenes/causeway/parts.json reads built, made by script (pipeline/blender/causeway/sample/bed.py, agent/hero 8e20d747a); parts/PARTS.json is written by npm run parts, not by hand: <the tool's printed line>. Its proof is a set eye, not a judged view: the stills <ids file> and <stand-ins file> (sha256 <...>, <...>), drawn from <tree> at the preview tier, 1280 by 720, from [6.498, -1.600, 20.008], heading 0, 28 degrees down, under the stand-in water, where no kept take goes: the bed's id colour (236, 143, 79) on <n> px, 0 px flagged in the whole stand-ins frame (count.py; the lead's measure: <...>). The causeway keeps two stand-ins, its two waters, and stays 4. Judged views, the 22 rows at the film tier, main <head> against this tree: <the result, with the folder of the pairs>.

    Co-authored-by: Perplexity <noreply@perplexity.ai>

## 6. The report's line, ready

`FOR THE BATCH: <head of the two commits> on <branch> (the bed alone over main <head>: one cherry-pick of 8e20d747a and the row's write; the four <result>; proof (i) <pair, paths, sha256, px>; proof (ii) <22 rows, result, folder>). Last in the order, its own batch; a set eye, not a judged view; the causeway stays 4.`
