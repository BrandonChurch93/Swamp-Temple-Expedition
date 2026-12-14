# Proof for the two clean trees packet2 and packet3 (the deputy's note n4854)

Every line read by command on Dec 13, 2026, 6:27 to 6:30 PM MST, on my own machine. Nothing was removed, moved or changed in either tree. They stand until the deputy's written yes.

| Line | packet2 | packet3 |
|---|---|---|
| (a) path, bytes (`du -sb`) | /home/user/workspace/packet2, 2,519,084,707 | /home/user/workspace/packet3, 2,519,087,905 |
| (b) `git status --porcelain` | 0 lines: changed 0, untracked 0 | 0 lines: changed 0, untracked 0 |
| (c) head, whole | 84ce1ac3fe0236814453c25856a3d290815c04e0 (detached, no branch) | 2b7517b29343aa8218da6d9027010ff68d08be91 (detached, no branch) |
| (d) commits not on GitHub | 0 | 0 |
| (e) still, bake, sheet or key without a twin | none found | none found |
| (f) a running job reads it | none | none |
| (g) the clone, or the keep's tree | neither | neither |

## (d) How it was read, without a fetch

- `git ls-remote origin refs/heads/main` (it reads GitHub and fetches nothing): bd5306b0551f21230a57eeaf6c63a57edf274963, the same as origin/main here, and the commit is here.
- `git merge-base --is-ancestor <head> bd5306b0551f21230a57eeaf6c63a57edf274963`: yes for both heads. So each head is in main on GitHub as it reads now.
- `git rev-list HEAD --not --remotes`: 0 commits for both.
- The tree's own reflog (`git log -g HEAD`): packet2 2 entries, packet3 1; of their commits, not on a remote ref here: 0. No commit was ever made in either tree.

## (e) How I looked

- Tracked files: 3,263 in each, all of the head commit, which is on GitHub; `git status` says none differs.
- Not tracked (`git status --porcelain --ignored`, `git ls-files --others`): `dist/` and `node_modules/` alone; outside those two, 0 files. There is no `out/work` in either tree (`out` holds `keep` and `look`, both tracked).
- `dist/`, 697 files, each by sha256 (`twins.py`, `twins-packet2.txt`, `twins-packet3.txt`):
  - 95 png: all 95 the same bytes as a tracked file.
  - 24 json: all 24 the same bytes as a tracked file.
  - 569 glb: 24 the same bytes as a tracked file; 545 the same bytes as a packed model in the tree's `node_modules/.cache/showcase-packed-models`.
  - 9 others (7 js, index.html, THIRD-PARTY-NOTICES.txt): the build writes them from tracked code.
- `node_modules/.cache/showcase-packed-models`, 569 files (546 distinct contents), 242,819,920 bytes: the build's packing of the tracked models. Each is named `<sha256 of its source>-1.glb`, and for every one that sha256 is of a file the tree tracks. SAID PLAINLY: a packed model has no byte twin on GitHub; its source has. Twins on this machine: all 569, by name and by bytes (`cmp`), lie also in the cache of escape-record or of the first clone, which stay (`cache-twins.txt`). Made again by `npm run build` at the commit.
- `node_modules/.vite`: one file, `vitest/.../results.json` (128 and 120 bytes), a test runner's note.
- The rest of `node_modules`, 17,323 files: held against a fresh `npm ci` of the same lock (phase4-bd5306b05; the lock's sha256 is the same in all three): paths and sizes, 0 lines differ. Packages only.
- So: no still, no bake of a light group, no sheet and no key picture lies in either tree that is not a tracked file of a commit on GitHub. The one kind of thing with no byte twin on GitHub is the build's own output (the packed models, the 9 files), all made again from the commit.

## (f) The process list (`processes.txt`; two long arguments of the sandbox's own runner cut out)

No process has its working folder, its command line or an open file under `/home/user/workspace/packet2` or `packet3` (read from /proc for every process). `lsof +D` of each tree: 0 lines. No node, browser or build job runs on the machine. The sandbox's telemetry helper (`asi-cli-telemetry flush`) stands in `/home/user/workspace`, not in a tree.

## (g)

- My clone is `/home/user/workspace/Swamp-Temple-Expedition` (its `.git` is a folder). In packet2 and packet3 `.git` is a file: `gitdir: /home/user/workspace/Swamp-Temple-Expedition/.git/worktrees/packet2` and `.../packet3`. They are worktrees of it.
- The keep (agent/roomwater-phase4-keep 1dde24c03) was made in `/home/user/workspace/phase4-bd5306b05`. Neither packet is that tree.

## What I own

In my list of 6:01 PM (machine-list-dec13.md) the column of packed models said "none" for packet2 and packet3. Wrong: each holds 242,819,920 bytes of them. The list is corrected on this branch, with the correction said in it. The bytes of each tree and of each node_modules were right.

## After the written yes, and not before

`git -C /home/user/workspace/Swamp-Temple-Expedition worktree remove /home/user/workspace/packet2`, then the same for packet3; never rm; no force. Git refuses a tree that holds files it does not track and does not ignore; here there are none. Then the two free figures by df. Free now: work 829 MB, memory disk 3,593 MB.
