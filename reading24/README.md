# tests/hands/reading.test.mjs, alone, on lead/batch24 7ba202a55 (n3770)

Everything here is MEASURED: read from the files beside this paper, which the run wrote itself, and by git.

- Head: `7ba202a552f8199f7aefb5f097fecd4495cf3ae9`, equal to `origin/lead/batch24` after a fetch (`git rev-parse`, and `git ls-remote`), before the run and after it, in the scratch tree `out/work/wt-far2`, detached. It is main `81c3348cf` with fifteen files over it (`git diff --name-only`).
- Who ran it, and where: far (the agent `scenes_far_builder`), on far's own machine: host `space-sandbox`, 4 cores, Intel(R) Xeon(R) Processor @ 2.90GHz. Not perform's machine.
- Before the start, the two of n3770: no process of earlier starts alive (`pgrep -fc` over blender, still.mjs, vitest, vite build, node vite, chrome, chromium, headless_shell: the count 0, read before the start and written by the script into `reading.head.txt`); free disk read first: 1,393 MB, the need stated: 134 to 154 MB (the dip measured on the earlier runs).
- The tree before and after: 0 tracked files changed. `git status --short` has one line, `?? node_modules`: a link to the main tree's `node_modules` (`package-lock.json` is the same blob, `d0fdc79a1`, on this head and on the main tree's).
- The build: the test makes its own in `beforeAll`, on this tree. The test file's blob on this head: `bc75d1317ba6b3aafa68db3bf4eac7df28c66c8a`.
- Command, from the tree's root: `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1 < /dev/null > reading.raw.log 2>&1` (the whole script: `reading-alone-b24.sh`; run once).
- Start 3:57:53 PM MT, end 4:06:03 PM MT, Dec 10, 2026.
- rc: 0. Green.
- The log's two lines, colour codes left out here: ` Test Files  1 passed (1)` and `      Tests  1 passed (1)`. Duration 487.38s.
- Once-more lines in the log: 0. The words such a line would carry are "ended by the machine and run once more" (`tests/hands/once-more.mjs`, line 28): `grep -c` over the raw log gives 0. Lines saying a pair of frames stood apart (`reading.test.mjs`, line 342): 0. The log has 11 lines in all; none names a retry or a lost context.
- Free room (`df -m`): 1,393 MB before, least 1,276 MB (read every 5 s; the watch would have stopped the run under 600 MB), 1,393 MB after.
- No still was opened; nothing was drawn. No file was changed.

Files: `reading.raw.log` (the whole output, colour codes and all), `reading.head.txt`, `reading.end.txt`, `reading.watch.txt` (seconds, free MB), `reading-alone-b24.sh`.
