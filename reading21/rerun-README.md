# The re-run: tests/hands/reading.test.mjs, alone, on lead/batch21 cf4bbb0a5 (n3718)

Everything here is MEASURED: read from the `rerun.*` files beside this paper, which the run wrote itself, and by git.

- Why a second run: the first run on this head (its files in this folder, `reading.*` and `README.md`, unchanged) was started before I had read my saved notes again after a cut of my memory (slip 333). The lead ruled that it does not count on its own and asked for one re-run, started after the re-read (the deputy's note n3718).
- The order this time: the re-read was whole first (it ended after the first run's end, 2:51:02 AM MT, and before 2:52:06 AM MT, the first clock read after it); the note n3718 was saved and read; the head, the tree, the free room and that nothing ran were read at 2:58:22 AM MT; the run began at 2:58:35 AM MT.
- Head: `cf4bbb0a54955d9a0dcd43d5b02eb639341d03b6`, equal to `origin/lead/batch21` after a fetch (`git rev-parse`, and `git ls-remote`), before the run and after it, in the scratch tree `out/work/wt-far2`, detached.
- Who ran it, and where: far (the agent `scenes_far_builder`), on far's own machine: host `space-sandbox`, 4 cores, Intel(R) Xeon(R) Processor @ 2.90GHz. Not perform's machine.
- The tree before and after: 0 tracked files changed. `git status --short` has one line, `?? node_modules`: a link to the main tree's `node_modules` (`package-lock.json` is the same blob, `d0fdc79a1`, on this head and on the main tree's).
- The build: the test makes its own in `beforeAll`, on this tree. The test file's blob on this head: `bc75d1317ba6b3aafa68db3bf4eac7df28c66c8a`.
- Command, from the tree's root: `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1 < /dev/null > reading.raw.log 2>&1` (the whole script: `reading-alone-b21b.sh`; run once).
- Beside it on the machine: nothing (`pgrep` printed nothing before the start).
- Start 2:58:35 AM MT, end 3:07:13 AM MT, Dec 10, 2026.
- rc: 0. Green.
- The log's two lines, colour codes left out here: ` Test Files  1 passed (1)` and `      Tests  1 passed (1)`. Duration 515.39s.
- Free room (`df -m`): 1,403 MB before, least 1,253 MB (read every 5 s; the watch would have stopped the run under 600 MB), 1,403 MB after. The need stated before the start: 134 to 154 MB.
- No still was opened. No file was changed.

Files of the re-run: `rerun.raw.log` (the whole output, colour codes and all), `rerun.head.txt`, `rerun.end.txt`, `rerun.watch.txt` (seconds, free MB), `reading-alone-b21b.sh`, and this paper, `rerun-README.md`.
