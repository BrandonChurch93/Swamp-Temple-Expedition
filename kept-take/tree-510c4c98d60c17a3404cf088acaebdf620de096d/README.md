# The world's line of the five on trial g174's tree (the heart cut)

Time: 1:57 PM MT, Dec 12, 2026 (read from the clock). MEASURED on tools_builder's machine, alone, nothing beside it.

Tree id (git write-tree): 510c4c98d60c17a3404cf088acaebdf620de096d, before step 1 and again after step 5.
Made on main 8f77a8ff6e78805de4325f560918f555af3e98d4 (the main clone, detached, clean; nothing pushed to main) by
git merge --no-commit --no-ff of one head alone:
agent/walk-heart-cut c82a2f2f2a27670fe9b0c5b6906153f4f1ac745a;
then node tools/parts.mjs (rc 0; this time it wrote the register anew: "Written: parts/PARTS.json", not
"(unchanged)"), git add parts/PARTS.json. Nothing met; 10 files differ from main (0-merge.txt), among them
tools/kept-take.json. Main and the head equal git ls-remote at 1:37 PM.
STATED by the deputy (n4616): the trial's own tree is held against this id when the trial has ended.

Start line before the build (start-line.txt): work disk free 1,004 MB; the build empties dist/ (346 MB) and then
writes up to 510 MB (counted): difference 840 MB; taken without the emptying, free less 510 is 494 MB (told in
mails 235 and 238). Lowest read in the build: 838 MB. Memory disk: 2,737 MB, nothing written.

| step | command | rc | seconds | least free, work disk |
|---|---|---|---|---|
| 1 | npm run build | 0 | 10 | 838 MB |
| 2 | npm run -s perform -- --take whole | 0 | 56 | 1,004 MB |
| 3 | npm run -s walk -- --inputs out/work/takes/whole.inputs.json | 0 | 29 | 1,003 MB |
| 4 | npm run -s take -- --file out/work/walk/whole.inputs.take.json | 0 | 2 | 1,003 MB |
| 5 | npm run -s determinism -- --scene world --take (the walk's file) --frames 0,45,90 | 0 | 1,074 | 998 MB |

THE TAKE STANDS AS THE CUT'S OWN KEPT FILE KEEPS IT. Step 4 and step 5 both: "kept take: THE SAME: 41394 ticks,
sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c, as tools/kept-take.json keeps it".
On main 8f77a8ff6 the kept file read 41158 ticks: the cut moves the take by 236 ticks and writes the file anew.
Step 5: "determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and
out of order" (run with --name g174). The whole five: 1,171 s (19 min 31 s), 1:37:50 to 1:57:21 PM.

MEASURED beside it: the record's "take hash" (sha256 over the sums of the three frames' pictures) is
bd04c0b92d49981f7338f8f4d339d31a9cc03ee70c07ee542fcc1fa2e5a56136, the same as on g173's tree 897cd390f: the
pictures of frames 0, 45 and 90 are the same bytes with the cut as without it. Nothing after frame 90 is drawn.

Files here: 0-merge.txt (the checkout, the merge, the register's command, the tree id, the files that differ);
start-line.txt; 1-build.txt to 5-determinism.txt (WHO, HEAD, MAIN, the head, MERGE_HEAD, TREE ID, FREE, TIME,
COMMAND, the output whole, WALL SECONDS, RC); *.free.txt (both disks each second, from outside the step);
status.txt; determinism.json (the record the line wrote); heavy-steps.txt (figures written before each step);
n4613-all.sh, n4613-run.sh and n4613-chain.sh (what ran them).
