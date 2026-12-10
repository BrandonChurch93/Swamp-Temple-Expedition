# tests/hands/reading.test.mjs, alone, on lead/batch17 3d9f7ba87 (n3627)

Everything here is MEASURED: read from the files beside this paper, which the run wrote itself.

- Head: `3d9f7ba87d86ee839c3372f68083683b12c3f248`, equal to `origin/lead/batch17` after a fetch (`git rev-parse`), in the scratch tree `out/work/wt-far2`, detached.
- The tree before and after: 0 tracked files changed. `git status --short` has one line, `?? node_modules`: a link to the main tree's `node_modules` (the test needs it; `package-lock.json` is the same blob, `d0fdc79a1`, on this head and on the main tree's). It is not 0 lines; said so here.
- The build: the test makes its own in `beforeAll` (line 89 of the file: `vite build --outDir out/work/test-hands-reading/dist --emptyOutDir`), on this tree. No other build was run.
- Command, from the tree's root: `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1 < /dev/null > reading.raw.log 2>&1` (the whole script: `reading-alone-b17.sh`; run once).
- Beside it on the machine: nothing (`pgrep` for Blender, a still, vitest, a vite build printed nothing before the start).
- Start 6:49:44 PM MT, end 6:58:04 PM MT, Dec 9, 2026 (`date`; `reading.head.txt`, `reading.end.txt`).
- rc: 0.
- The log's two lines, colour codes left out here (they stand in `reading.raw.log`): ` Test Files  1 passed (1)` and `      Tests  1 passed (1)`. Duration 495.18s.
- Free room (`df -m`): 1,460 MB before (read in the command that started it), least 1,318 MB (read every 5 s, `reading.watch.txt`), 1,454 MB after.
- No still was opened.

Files: `reading.raw.log` (the whole output, colour codes and all, 838 bytes), `reading.head.txt`, `reading.end.txt`, `reading.watch.txt` (seconds, free MB), `reading-alone-b17.sh`.
