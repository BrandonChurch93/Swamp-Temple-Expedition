# tests/hands/reading.test.mjs, alone, on lead/batch23 15084426c (n3746)

Everything here is MEASURED: read from the files beside this paper, which the run wrote itself, and by git.

- Head: `15084426ccb41c76ecc197211ff9751f09368792`, equal to `origin/lead/batch23` after a fetch (`git rev-parse`, and `git ls-remote`), before the run and after it, in the scratch tree `out/work/wt-far2`, detached. It is main `b90d0c04d` with fifteen files over it (`git diff --name-only`).
- Who ran it, and where: far (the agent `scenes_far_builder`), on far's own machine: host `space-sandbox`, 4 cores, Intel(R) Xeon(R) Processor @ 2.90GHz. Not perform's machine.
- The order: my memory was not cut between the whole re-read of my notes (ended 6:00:00 AM MT, Dec 10) and this run, nor between the run and this paper; the note n3746 was saved and read, then the head, the tree, the free room and that nothing ran were read (8:11:38 and 8:12:02 AM MT), then the run began.
- The tree before and after: 0 tracked files changed. `git status --short` has one line, `?? node_modules`: a link to the main tree's `node_modules` (`package-lock.json` is the same blob, `d0fdc79a1`, on this head and on the main tree's).
- The build: the test makes its own in `beforeAll`, on this tree. The test file's blob on this head: `bc75d1317ba6b3aafa68db3bf4eac7df28c66c8a`.
- Command, from the tree's root: `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1 < /dev/null > reading.raw.log 2>&1` (the whole script: `reading-alone-b23.sh`; run once).
- Beside it on the machine: nothing (`pgrep` printed nothing before the start).
- Start 8:12:15 AM MT, end 8:20:32 AM MT, Dec 10, 2026.
- rc: 0. Green.
- The log's two lines, colour codes left out here: ` Test Files  1 passed (1)` and `      Tests  1 passed (1)`. Duration 492.13s.
- Free room (`df -m`): 1,396 MB before, least 1,284 MB (read every 5 s; the watch would have stopped the run under 600 MB), 1,396 MB after. The need stated before the start: 134 to 154 MB.
- No still was opened. No file was changed.

Files: `reading.raw.log` (the whole output, colour codes and all), `reading.head.txt`, `reading.end.txt`, `reading.watch.txt` (seconds, free MB), `reading-alone-b23.sh`.
