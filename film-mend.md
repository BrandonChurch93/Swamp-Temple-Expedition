# The film test's scratch folder: one added line (the lead's QQQQ1)

Written by the engine builder, 8:17 PM MT, Dec 13, 2026. Owner: engine_builder. Asked by the deputy's notes n4975 and n4979.

## The commit that counts

agent/film-test-scratch-folder, head 43874e05aea0dda3ac20b133c7e54c3d1ea45416, a new ref made by gh api (blob, tree on
main's own tree 1a2b9948ffee6ae0671b26dc06fb994e39804500, commit, ref). Parent: main
bd5306b0551f21230a57eeaf6c63a57edf274963. Main was not moved (ls-remote before and after). The clone of the engine
builder does not hold bd5306b05 and fetched nothing.

Read back by compare bd5306b05...agent/film-test-scratch-folder (MEASURED): ahead 1, behind 0, one commit, one file,
tests/tools/film.test.mjs, 1 line in, 0 out. Blob before 025838c494e891ba129f91810a07113b6c44ebc4, after
abddfa9c3c45fb7bd6f649d2acd91eff0d90f7ed (sha256 e2fd21ce4ef569aab528a7320bbc8ef053d42f9340597ff62a2794a3602d6444,
518 lines, 37,997 bytes). The new tree is cb8bdd736d0c3ed65aa1673004efadc845d074e5.

## The line

Added as new line 299, directly before the old line 299 (now line 300, untouched):

      mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true }); // A clean copy has no such folder: it is made with its parents before the scratch folder below.

The old line: const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'film-'));

mkdirSync was already imported at line 7. No case changed, skipped, renamed or removed; no bound touched; no other file.

## Proof (MEASURED in the clone, on 1b9ffa497, where the file is the same blob as on main)

out/work/tests of the worktree was moved aside by mv before each run, so the folder was absent at the start.

| what | rc | counts | log |
| --- | --- | --- | --- |
| the file alone as main has it | 1 | 1 file failed, no tests: ENOENT at mkdtemp | red-green/film-mend-red-1b9ffa497.txt |
| the file alone with the line | 0 | 60 passed of 60 | red-green/film-mend-green-absent.txt |
| npx tsc --noEmit | 0 | no fault | red-green/film-mend-tsc.txt |

STATED for main's head, not measured there: the file reads config/showcase.json, and between 1b9ffa497 and bd5306b05
(40 commits, 30 files) config/showcase.json, config/look.json, tools/kept-take.json and
tests/tools/kept-take-held.test.mjs differ. The whole run at main's head is the runner's.

## Folders

Moved, never removed: the worktree's old out/work/tests is back in its place; the empty folder the test made lies at
out/work/wt-play/out/work/tests-made-by-film-proof. A local commit 401d855b6 on agent/film-test-scratch-folder-proof
(not pushed) holds the same blob on 1b9ffa497.
