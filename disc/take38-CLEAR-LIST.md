# What far could clear: the list (n3455 point 3; the lead's word of 9:32 AM MT in n3456)

Written 9:39 AM MT, Dec 9, by the clock. Machine boot id 24f3c2bd-0a01-43c5-979e-33ad150bf1c4, 4 cores. Free by df on the workspace: 853 MB (MEASURED). The whole four starts only at 3,000 MB free.

Made by `out/work/gates/clear-survey.py`, which reads and removes nothing. MB are the blocks on disk (st_blocks), hours are since the newest change of any file under the path, both MEASURED. No test, draw or bake ran while it read (pgrep printed nothing). Open in no process: read from every /proc/<pid>/cwd and /proc/<pid>/fd; none of the paths of A is open.

How a file was sorted. "Named in a record": its file name, or a folder above it, stands in a text file (md, txt, json, tsv, py, sh) at the pushed heads of agent/scenes-far (md files), -report, -proof, -pairs, -disc-take38, or in the report text on disk. "Pushed": its bytes (git blob id) lie in the tree of a pushed head of one of 16 refs (every origin/agent/scenes-far* and origin/main). A file goes into A when it is named in no record, or is named and pushed. A file named in a record and not found pushed is KEPT.

## A. To clear: output of far's own draws, takes and builds

| path | MB | files | hours since last change | maker |
|---|---:|---:|---:|---|
| `dist/` | 332.9 | 692 | 30.1 | npm run build in the main tree (the page's build; git ignores it; no record names a file of it; the build makes it again) |
| `out/work/wt-far2/dist/` | 335.5 | 692 | 1.7 | npm run build in the scratch tree at 84ccf40d5, by gates/pairs.sh for turn 1's after stills (the stills, records and logs are pushed on agent/scenes-far-pairs 1033d1637; the four's build on the new head writes this folder anew) |
| `out/work/stills/` | 213.8 | 394 | 8.5 | far's own draws (scripts/still.mjs by the takes' scripts): stills, pairs and their records; cleared file by file, each named in CLEAR-FILES.tsv |
| `out/work/look-rows/` | 28.8 | 38 | 92.2 | far's own draws of Dec 5: pair pictures beside the approved pictures; cleared file by file, each named in CLEAR-FILES.tsv |
| `out/work/tmp/` | 55.6 | 25 | 17.0 | far's own takes and draws: take inputs, crops and model copies; cleared file by file, each named in CLEAR-FILES.tsv |

A in all: 966.6 MB in 1841 files. Free after it, FORECAST: about 1819 MB. That is UNDER 3,000 MB: by this list alone the four does not start.

The two dist folders are cleared whole, each by its exact name. The other 457 files are cleared one by one by exact path from `CLEAR-FILES.tsv` (path, bytes, MB on disk, last change, why it may go); no wildcard.

Kept in those folders (named in a record, not found pushed):

- `out/work/stills/`: 1 files, 0.2 MB
- `out/work/look-rows/`: 2 files, 6.0 MB
- `out/work/tmp/`: 8 files, 19.0 MB

## B. Finished bakes and their takes: NOT cleared under this word

Far's own bakes made them. A finished bake goes only on the lead's word that names it (n3281: search, one ledger line a set, one folder at a time). They stand here with their sizes for his ruling; none is touched.

| path | MB | files | hours since last change |
|---|---:|---:|---:|
| `out/work/heart-stone/` | 245.3 | 1036 | 16.0 |
| `out/work/escape-stone/` | 177.5 | 336 | 10.1 |
| `out/work/gate-stone/` | 90.6 | 567 | 17.3 |
| `out/work/roots/` | 83.7 | 513 | 23.6 |
| `out/work/crown/` | 42.7 | 50 | 136.9 |
| `out/work/hands/` | 20.4 | 32 | 130.3 |
| `out/work/wave/` | 6.1 | 12 | 10.0 |
| `out/work/take37/` | 5.3 | 4 | 115.2 |

B in all: 671.5 MB. A and B together would leave about 2491 MB free, FORECAST: still under 3,000.

## C. Not the output of far's runs: not cleared, named with their sizes

| path | MB (du) | what it is |
|---|---:|---|
| `.git/` | 6824 | the clone: every branch; 159 packs and 16,804 loose objects by git count-objects |
| `node_modules/` | 1519 | npm install; the four needs it |
| `out/work/wt-bake/` | 1541 | the bake worktree on agent/scenes-far-bake: a checkout with uncommitted state |
| `out/work/wt-ground/` | 1083 | an old scratch worktree with uncommitted files: barred from touching by a standing order |
| `out/work/wt-far2/` | 1891 | the scratch worktree the four and the draws use, at 788cabe4c (its dist is in A) |
| `/home/user/.cache/ms-playwright/` | 419 | the page tests' and the draws' browser |
| `/tmp/` | 224 | temporary files of several makers; which of them are far's is UNKNOWN |
| `out/work/mail/` | 77 | copies of every mail and its attachments: a record |
| `out/work/pairs/` | 22 | turn 1's pairs as pushed |
| `out/work/proof-disc/` | 6 | the disc's proof as pushed |
| `out/work/gates/` | 25 | scripts, logs and messages |

One figure inside `.git`, MEASURED by `git prune-packed -n` (a dry run): 3,561 loose objects that also lie in a pack, 205.6 MB on disk. Removing them loses nothing git holds. It is not output of a run, so it is not in A; it waits for a word.

The four writes while it runs: the build's dist (about 336 MB) and the page tests' own output (about 1,460 MB when it was last removed, by n3342's figures: 46 MB free before, 1,506 MB after).
