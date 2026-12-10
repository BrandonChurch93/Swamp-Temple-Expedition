# tests/hands/reading.test.mjs, alone, on lead/batch20 442f07f1f, the batch's last head (n3681)

Everything here is MEASURED: read from the files beside this paper, which the run wrote itself.

- Head: `442f07f1ff9ff6c8258a07e0ef919f52a449c03b`, equal to `origin/lead/batch20` after a fetch (`git rev-parse`, and `git ls-remote`), before the run and after it, in the scratch tree `out/work/wt-far2`, detached.
- The tree before and after: 0 tracked files changed. `git status --short` has one line, `?? node_modules`: a link to the main tree's `node_modules` (`package-lock.json` is the same blob, `d0fdc79a1`, on this head and on the main tree's).
- The build: the test makes its own in `beforeAll`, on this tree. The test file's blob on this head: `bc75d1317ba6b3aafa68db3bf4eac7df28c66c8a` (the same as on main 8b2bb151c).
- Command, from the tree's root: `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1 < /dev/null > reading.raw.log 2>&1` (the whole script: `reading-alone-b20b.sh`; run once).
- Beside it on the machine: nothing (`pgrep` printed nothing before the start).
- Start 10:27:42 PM MT, end 10:36:00 PM MT, Dec 9, 2026.
- rc: 0. Green.
- The log's two lines, colour codes left out here: ` Test Files  1 passed (1)` and `      Tests  1 passed (1)`. Duration 492.00s.
- Free room (`df -m`): 1,407 MB before, least 1,271 MB (read every 5 s; the watch would have stopped the run under 600 MB), 1,407 MB after. The need stated before the start: 134 to 147 MB.
- No still was opened. No file was changed.
- An earlier run, on `7d874668a` (10:05:38 to 10:13:57 PM MT, rc 0), is not here: that head was not the batch's last and the run does not count (the deputy's note n3675).

Files: `reading.raw.log` (the whole output, colour codes and all), `reading.head.txt`, `reading.end.txt`, `reading.watch.txt` (seconds, free MB), `reading-alone-b20b.sh`.
