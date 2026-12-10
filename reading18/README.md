# tests/hands/reading.test.mjs, alone, on main 8b2bb151c (n3667)

Everything here is MEASURED: read from the files beside this paper, which the run wrote itself.

- Head: `8b2bb151cc555c09a03beaac000cc0c3da27921d`, equal to `origin/main` after a fetch (`git rev-parse`, and `git ls-remote origin refs/heads/main`), in the scratch tree `out/work/wt-far2`, detached.
- The tree before and after: 0 tracked files changed. `git status --short` has one line, `?? node_modules`: a link to the main tree's `node_modules` (the test needs it; `package-lock.json` is the same blob, `d0fdc79a1`, on this head and on the main tree's). It is not 0 lines; said so here.
- The build: the test makes its own in `beforeAll` (line 89 of the file: `vite build --outDir out/work/test-hands-reading/dist --emptyOutDir -l error --bypass-lock`), on this tree. No other build was run for it. The test file's blob on this head: `bc75d1317ba6b3aafa68db3bf4eac7df28c66c8a`.
- Command, from the tree's root: `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1 < /dev/null > reading.raw.log 2>&1` (the whole script: `reading-alone-m18.sh`; run once).
- Beside it on the machine: nothing (`pgrep` for Blender, a still, vitest, a vite build printed nothing before the start).
- Start 9:14:19 PM MT, end 9:22:42 PM MT, Dec 9, 2026 (`date`; `reading.head.txt`, `reading.end.txt`).
- rc: 0. Green.
- The log's two lines, colour codes left out here (they stand in `reading.raw.log`): ` Test Files  1 passed (1)` and `      Tests  1 passed (1)`. Duration 498.81s.
- Free room (`df -m`): 1,422 MB before (read in the command that started it), least 1,275 MB (read every 5 s, `reading.watch.txt`; the watch would have stopped the run under 600 MB), 1,422 MB after.
- No still was opened. No file was changed.

Files: `reading.raw.log` (the whole output, colour codes and all, 838 bytes), `reading.head.txt`, `reading.end.txt`, `reading.watch.txt` (seconds, free MB), `reading-alone-m18.sh`.
