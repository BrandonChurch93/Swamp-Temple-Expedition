# tests/hands/reading.test.mjs, alone, on lead/batch21 cf4bbb0a5 (n3713)

Everything here is MEASURED: read from the files beside this paper, which the run wrote itself, and by git.

- Head: `cf4bbb0a54955d9a0dcd43d5b02eb639341d03b6`, equal to `origin/lead/batch21` (the script's own print before the start; after the run, by a fetch, `git rev-parse` and `git ls-remote`), in the scratch tree `out/work/wt-far2`, detached.
- Who ran it, and where: far (the agent `scenes_far_builder`), on far's own machine: host `space-sandbox`, 4 cores, Intel(R) Xeon(R) Processor @ 2.90GHz. Not perform's machine.
- The tree before and after: 0 tracked files changed. `git status --short` has one line, `?? node_modules`: a link to the main tree's `node_modules` (`package-lock.json` is the same blob, `d0fdc79a1`, on this head and on the main tree's).
- The build: the test makes its own in `beforeAll`, on this tree. The test file's blob on this head: `bc75d1317ba6b3aafa68db3bf4eac7df28c66c8a`.
- Command, from the tree's root: `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1 < /dev/null > reading.raw.log 2>&1` (the whole script: `reading-alone-b21.sh`; run once).
- Beside it on the machine: nothing (the script's `pgrep` printed nothing before the start, or it would not have started).
- Start 2:42:39 AM MT, end 2:51:02 AM MT, Dec 10, 2026.
- rc: 0. Green.
- The log's two lines, colour codes left out here: ` Test Files  1 passed (1)` and `      Tests  1 passed (1)`. Duration 499.31s.
- Free room (`df -m`): 1,406 MB before, least 1,252 MB (read every 5 s; the watch would have stopped the run under 600 MB), 1,406 MB after. The need: 134 to 147 MB, as the earlier runs measured; this run took 154 MB at its least.
- No still was opened. No file was changed.
- A fault of order, mine (slip 333): my memory had been cut, and the run was started before I had read my saved notes again. The script's own checks (the head, the tracked files, nothing beside it, the free room) ran before the test all the same and are in `reading.head.txt`; the rest was measured again by git after the run. Whether the run counts is the deputy's to say.

Files: `reading.raw.log` (the whole output, colour codes and all), `reading.head.txt`, `reading.end.txt`, `reading.watch.txt` (seconds, free MB), `reading-alone-b21.sh`.
