# tests/hands/reading.test.mjs, alone, on lead/batch19 dc420ff78 (n3671)

Everything here is MEASURED: read from the files beside this paper, which the run wrote itself.

- Head: `dc420ff785c04c6ee6c9326888bf5b4aaf877e67`, equal to `origin/lead/batch19` after a fetch, in the scratch tree `out/work/wt-far2`, detached.
- The tree before and after: 0 tracked files changed. `git status --short` has one line, `?? node_modules`: a link to the main tree's `node_modules` (`package-lock.json` is the same blob, `d0fdc79a1`, on this head and on the main tree's).
- The build: the test makes its own in `beforeAll`, on this tree. The test file's blob on this head: `bc75d1317ba6b3aafa68db3bf4eac7df28c66c8a` (the same as on main 8b2bb151c).
- Command, from the tree's root: `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1 < /dev/null > reading.raw.log 2>&1` (the whole script: `reading-alone-b19.sh`; run once).
- Beside it on the machine: nothing (`pgrep` printed nothing before the start).
- Start 9:55:59 PM MT, end 10:04:11 PM MT, Dec 9, 2026.
- rc: 0. Green.
- The log's two lines, colour codes left out here: ` Test Files  1 passed (1)` and `      Tests  1 passed (1)`. Duration 487.08s.
- Free room (`df -m`): 1,408 MB before, least 1,401 MB (read every 5 s; the watch would have stopped the run under 600 MB), 1,408 MB after. The need, as measured on main's run: 147 MB at its least.
- No still was opened. No file was changed.

Files: `reading.raw.log` (the whole output, colour codes and all, 838 bytes), `reading.head.txt`, `reading.end.txt`, `reading.watch.txt` (seconds, free MB), `reading-alone-b19.sh`.
