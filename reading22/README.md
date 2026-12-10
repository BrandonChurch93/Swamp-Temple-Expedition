# tests/hands/reading.test.mjs, alone, on lead/batch22 c4b0a0a6e (n3726)

Everything here is MEASURED: read from the files beside this paper, which the run wrote itself, and by git.

- Head: `c4b0a0a6e5f7d5e2b850cfaa65475e7f930289e3`, equal to `origin/lead/batch22` after a fetch (`git rev-parse`, and `git ls-remote`), before the run and after it, in the scratch tree `out/work/wt-far2`, detached. It is main `6bb775351` with seven files over it, the seven the deputy's note names.
- Who ran it, and where: far (the agent `scenes_far_builder`), on far's own machine: host `space-sandbox`, 4 cores, Intel(R) Xeon(R) Processor @ 2.90GHz. Not perform's machine.
- The order: my memory was not cut between the whole re-read of my notes (ended before 2:52:06 AM MT) and this run; the note n3726 was saved and read, then the head, the tree, the free room and that nothing ran were read (5:48:11 AM MT), then the run began.
- The tree before and after: 0 tracked files changed. `git status --short` has one line, `?? node_modules`: a link to the main tree's `node_modules` (`package-lock.json` is the same blob, `d0fdc79a1`, on this head and on the main tree's).
- The build: the test makes its own in `beforeAll`, on this tree. The test file's blob on this head: `bc75d1317ba6b3aafa68db3bf4eac7df28c66c8a`.
- Command, from the tree's root: `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1 < /dev/null > reading.raw.log 2>&1` (the whole script: `reading-alone-b22.sh`; run once).
- Beside it on the machine: nothing (`pgrep` printed nothing before the start).
- Start 5:48:23 AM MT, end 5:57:06 AM MT, Dec 10, 2026.
- rc: 0. Green.
- The log's two lines, colour codes left out here: ` Test Files  1 passed (1)` and `      Tests  1 passed (1)`. Duration 521.20s.
- Free room (`df -m`): 1,401 MB before, least 1,290 MB (read every 5 s; the watch would have stopped the run under 600 MB), 1,401 MB after. The need stated before the start: 134 to 154 MB.
- No still was opened. No file was changed.

Files: `reading.raw.log` (the whole output, colour codes and all), `reading.head.txt`, `reading.end.txt`, `reading.watch.txt` (seconds, free MB), `reading-alone-b22.sh`.
