# n4064: the removal, its proofs by code, and what stayed

Written Dec 11, 2026, from the clock (Mountain Time). Read whole first: `kit/addenda/004-the-card-second-version.md`
Rule 10 (lines 63 on), and `kit/addenda/002-this-chat-first-cap-compilation.md` line 44 (Part A, rule 5).

## What went

The five built-page folders under `out/work/` of the main tree (git-ignored; each held one folder `dist` and
nothing else): `test-hands`, `test-hands-disc`, `test-hands-places`, `test-hands-reading`,
`test-hands-reading-emulator`, 340 MB each. MEASURED by `df`: 155 MB free before, 1,852 MB after, 1,697 MB freed.

The command that makes one again, as the test files run it at their start (`tests/hands/page.test.mjs` l.81):
`node node_modules/vite/bin/vite.js build --outDir out/work/<name>/dist --emptyOutDir -l error --bypass-lock`.
Four are written by `tests/hands/page.test.mjs`, `disc-emulator.test.mjs`, `reading-places.test.mjs` and
`reading.test.mjs`; no file of the tree names `test-hands-reading-emulator` any more.

## What stayed, and why

Both trees. Nothing in them was changed. Two small copies were made into `out/work/hands/n4064/` (git-ignored):
`handin-wt-out-work/` (1.3 MB, a copy of that tree's `out/work`) and `turn-wt-tools-seq.patch` (7,306 bytes).

- `hands-handin-wt` (962 MB): `git worktree remove`, no force, refused: "contains modified or untracked files".
  It stands on a head with no branch (`1ab49d2bc`, in GitHub's main) in an unfinished merge of `1b9581ca4`
  (on GitHub), with 11 files changed and not staged and one untracked file, `tests/hands/sheets.test.mjs`. Every
  one of those twelve is, byte for byte, in a commit on GitHub (found by its blob). Also untracked: the link
  `node_modules`. Nothing there exists on this machine alone but 1.3 MB of old logs, now copied.
- `hands-turn-wt` (1,982 MB): not tried, since the proof fails. It stands on `232569946` (in GitHub's main) with a
  change of `tools/seq.mjs` (22 lines in, 2 out) that is in no commit on GitHub; kept as the patch. Ignored
  there: `dist` 336 MB (the build makes it again); `out/work/takes` 39 MB (its two large files are the same bytes
  as the main tree's; a record of 1,342 bytes differs); `out/work/hands` 52 MB of old pictures and logs that
  exist here alone. No picture was opened.

No stash in either. No process had any of the seven paths as its folder or in its command.

## The proofs, as the code printed them

```
PROOFS at 2:56:25 AM MT Dec 11, 2026
== processes: 96 seen
/home/user/workspace/hands-turn-wt: 0 process(es); exists yes; 1982 MB
/home/user/workspace/hands-handin-wt: 0 process(es); exists yes; 962 MB
/home/user/workspace/Swamp-Temple-Expedition/out/work/test-hands: 0 process(es); exists yes; 340 MB
/home/user/workspace/Swamp-Temple-Expedition/out/work/test-hands-disc: 0 process(es); exists yes; 340 MB
/home/user/workspace/Swamp-Temple-Expedition/out/work/test-hands-places: 0 process(es); exists yes; 340 MB
/home/user/workspace/Swamp-Temple-Expedition/out/work/test-hands-reading: 0 process(es); exists yes; 340 MB
/home/user/workspace/Swamp-Temple-Expedition/out/work/test-hands-reading-emulator: 0 process(es); exists yes; 340 MB
== vitest 0 chrome 0 vite 0
== git, the two trees
hands-turn-wt: branch HEAD head 232569946 GitHub  DIFFERENT
  on GitHub in any branch: 114 remote branch(es) hold the head
  stash entries: 0
  tracked files changed: 1
  untracked: 1
    ?? node_modules
  ignored (folders folded):
    336 MB  dist/
    92 MB  out/work/
hands-handin-wt: branch HEAD head 1ab49d2bc GitHub  DIFFERENT
  on GitHub in any branch: 302 remote branch(es) hold the head
  stash entries: 0
  tracked files changed: 216
  untracked: 2
    ?? node_modules
    ?? tests/hands/sheets.test.mjs
  ignored (folders folded):
    2 MB  out/work/
== what exists in the two trees alone (run again: the section of this name in proof.txt hashed no file, by a path I doubled)
hands-handin-wt: an unfinished merge of 1b9581ca4; that commit in GitHub branches: 302
  public/models/hands/lantern-tin.colour.png blob 6271b5966 807406 bytes: in a commit on GitHub (8736c5152)
  public/models/hands/machete-steel.colour.png blob 183c1bdc9 344480 bytes: in a commit on GitHub (0f24ab334)
  public/models/hands/models.json blob 6eb746fd6 4707 bytes: in a commit on GitHub (6476f38e2)
  public/models/hands/rusted-tin.colour.png blob f3a8249a4 17339 bytes: in a commit on GitHub (8736c5152)
  public/models/hands/sheath-leather.colour.png blob 08258d84a 202250 bytes: in a commit on GitHub (18c903f7a)
  public/models/hands/tool-brass.colour.png blob a3a074c5d 65382 bytes: in a commit on GitHub (8736c5152)
  public/models/hands/tool-copper.colour.png blob 6e8a8bd23 68045 bytes: in a commit on GitHub (45a50643c)
  public/models/hands/tool-grip-wood.colour.png blob 2e113488e 371339 bytes: in a commit on GitHub (45a50643c)
  src/hands/model.json blob d6a869ab8 8461 bytes: in a commit on GitHub (9999919b5)
  src/hands/parts.json blob 8aae32885 3676 bytes: in a commit on GitHub (9999919b5)
  tests/hands/page.test.mjs blob e622d4cc7 25134 bytes: in a commit on GitHub (ef220f06b)
  tests/hands/sheets.test.mjs blob 7ffae6198 6004 bytes: in a commit on GitHub (6476f38e2)
hands-turn-wt: tools/seq.mjs blob a6811f863: in NO commit on GitHub (22 lines in, 2 out against its head)
REMOVAL at 2:59:09 AM MT Dec 11, 2026; free before: 155 MB
out/work/test-hands: removed, 340 MB
out/work/test-hands-disc: removed, 340 MB
out/work/test-hands-places: removed, 340 MB
out/work/test-hands-reading: removed, 340 MB
out/work/test-hands-reading-emulator: removed, 340 MB
free after: 1852 MB; freed 1697 MB
== git worktree remove hands-handin-wt (no force) at 2:59:18 AM MT
fatal: '/home/user/workspace/hands-handin-wt' contains modified or untracked files, use --force to delete it
rc 128
exists after: yes
```
