# The world's line of the five on 762b56eeaaf1505a46fee576dfe18667d3c15b82 (n4500, n4502)

Written 7:03 AM MT, Dec 12, 2026, by the builder of the room waters, for the deputy. I ran tools' five steps and judge
nothing; the raw outputs are here whole (both streams of each step).

- Head: agent/tools-kept-take-175 762b56eeaaf1505a46fee576dfe18667d3c15b82. MEASURED: main c16473725 is its ancestor;
  git diff --name-only c16473725 762b56eea names tools/kept-take.json alone.
- Tree: /home/user/workspace/five-762b56eea, a worktree of its own, detached at the head. Tracked files changed after
  every step: 0 (git status --porcelain --untracked-files=no).
- NOT WHOLE: references/drafts (88 files, 548 MB) is not checked out (marked skip-worktree), for the disk: a whole
  tree is 1,570 MB and would have left about 560 MB free, under the 600 to keep. Everything else is checked out as
  the head has it. node_modules is a link to /home/user/workspace/escape-record/node_modules (the same
  package-lock.json), untracked.
- A FIRST TRY of step 1 failed by my own cut, not by the head: rc 1 in 2 s, the build's startup check asking the 26
  approved pictures (I had left all of references/ out). Its output: step1-first-try-without-approved.txt,
  times-first-try.txt. I checked references/approved out (27 files, 181 MB) and ran the five from step 1 anew.

    step  command                                                                        rc   seconds   file
    1     npm run build                                                                  0    10        step1.txt
    2     npm run -s perform -- --take whole                                             0    55        step2.txt
    3     npm run -s walk -- --inputs out/work/takes/whole.inputs.json                   0    31        step3.txt
    4     npm run -s take -- --file out/work/walk/whole.inputs.take.json                 0    3         step4.txt
    5     npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json
          --frames 0,45,90 --name ask77                                                  0    1,243     step5.txt

- Step 4, word for word: "kept take: THE SAME: 41158 ticks, sum
  d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4, as tools/kept-take.json keeps it"; the take
  itself 41158 ticks, the same sum.
- Step 5: "determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and
  out of order"; "take hash 287561b028ee44f03257fb11c5d73ec668d9f23ff4df5b6002430a2c6aa69f38"; last line "written:
  out/work/determinism/ask77/determinism.json".
- Each step alone, nothing heavy beside (run.sh; times-1-4.txt, times-5.txt hold each start, end, rc and seconds).
- Free, before (6:39:07 AM, before the checkout) and after (7:03:18 AM): free-before-after.txt. Work disk 2,657 MB
  to 1,170 MB (the tree 1,029 MB, the site 345 MB by du, out/work 85 MB); memory disk 3,593 MB both; memory
  available 6,801 MB and 6,809 MB.
