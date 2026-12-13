# The film test's scratch folder on a fresh clone (note n4804)

Written 4:50 PM MT, December 13, 2026, by /root/tools_builder. Nothing lands on this paper: the runner's round and a
reader come after (the lead's ruling of 4:47 PM, point 5a).

## The two heads

- Main, the base: bd5306b0551f21230a57eeaf6c63a57edf274963 (git ls-remote, read before the branch was cut).
- The mend: branch agent/tools-film-test-scratch, head 884a64f6ba8060f532970cbe4229b3dfd1aa1927, one commit on main.

## The change, whole

One file, one line added, none changed, none removed (git diff --numstat: 1 0 tests/tools/film.test.mjs). The line
stands as line 299, just above the old line 299, inside describe('a film of frames made by code'):

```
+  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
```

mkdirSync was already imported on line 7. With recursive true the call makes out, out/work and out/work/tests where
they are missing and does nothing where they stand. No expect line is touched: the file's 60 cases are the same 60.

## The runs (MEASURED; raw logs in raw/)

All in one fresh sparse worktree of the branch, out/work/n4804/wt, with no build, no page and no draw: the file
makes its own frames by code, 96 by 54. Command each time: npx vitest run tests/tools/film.test.mjs

| log | head | out/work/tests before | result | seconds | rc |
|---|---|---|---|---|---|
| 1-control-main | bd5306b05, main's file | not there (no out/ at all) | file red, 0 cases, ENOENT at 299:19 | 2 | 1 |
| 2-mend-no-folder | 884a64f6b | not there (no out/ at all) | 1 file passed, 60 of 60 | 13 | 0 |
| 3-mend-folder-standing | 884a64f6b | standing, empty (left by run 2) | 1 file passed, 60 of 60 | 12 | 0 |
| 4-tsc | 884a64f6b | (type check, npx tsc --noEmit -p .) | no output | 2 | 0 |

The control is an extra, not asked: it shows the red on main's own file in the same worktree, so that the green
after it is the mend's and not the machine's. After each green run out/work/tests stands empty (the test removes its
own film- folder, as before) and git status shows no changed file. Nothing was removed by hand between the runs.

## What this does not show

- NOT RUN: any other test file, the build, the five world lines, the gate, the whole suite. The runner's round is
  where the mend meets them.
- UNKNOWN: whether other test files on main fail the same way on a fresh clone; none was read for it.

## Files

- raw/0-setup.txt: the worktree made (branch, head, 81 links for node_modules, no out/).
- raw/1-control-main.txt, raw/2-mend-no-folder.txt, raw/3-mend-folder-standing.txt, raw/4-tsc.txt, raw/status.txt.
- n4804-run.sh: the run form (WHO, BRANCH, HEAD, the file's sum, the folder's state before and after, COMMAND, RC).
