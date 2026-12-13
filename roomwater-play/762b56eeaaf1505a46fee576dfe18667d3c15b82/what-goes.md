# What goes: the scratch tree five-762b56eea (the lead's mail 70, point 5; the deputy's note n4758, Dec 12, 5:49 PM MT)

All MEASURED on the machine, Dec 12, 5:50 to 6:03 PM MT. Written before the tree goes; the record line is added below after.

## 1. Whether anything running reads the tree

- 5:50 PM: one process stood in it and read no file of it: pid 30812, `/usr/local/bin/python3 /usr/local/bin/asi-cli-telemetry flush`, the sandbox's own helper, begun at 5:38 PM by a git command of my proof and left with the tree as its working folder. Its open files: /dev/null and /tmp/.execution_flusher.log. Not mine to stop. I waited; it ended by itself at 6:02:02 PM (its log: "idle=5").
- 6:02:10 PM, asked again: no process with its working folder in the tree, `lsof` 0 lines for the tree, no open file and no mapped file of it in /proc, no node, browser, vite or npm job on the machine.

## 2. The three take files, moved (mv, the same disk), not removed

To `/home/user/workspace/Swamp-Temple-Expedition/out/work/in/takes-five-762b56eea-dec12/` (git-ignored, on the machine only). Path in the tree, bytes, sha256; the same line for line before and after the move (`cmp`: the same):

    out/work/takes/whole.inputs.json  19939839  806a7294c43fc5adedba6ad9a9ca90c2d9d63ec88768528a569dfe7880c9ffec
    out/work/takes/whole.take.json  20464085  c10030b2ded1a647082cebc85201680750b43e79e27d1ec78729086ed884af8e
    out/work/walk/whole.inputs.take.json  48082215  aa3e6acaae130a86965924581f74941c83bafda1febd4f338f6ef2516f602f74

Both lists lie beside them there (SUMS-before-move.txt, SUMS-after-move.txt).

## 3. The other points, read again

- The head: 762b56eeaaf1505a46fee576dfe18667d3c15b82, detached; `git ls-remote origin` names it as `refs/heads/agent/tools-kept-take-175`. The tree's own reflog holds that one commit and no other: no unpushed commit.
- `git status --short --ignored`: `?? node_modules`, `!! dist/`, `!! out/work/`. Nothing uncommitted.
- No untracked file but the link `node_modules`; nothing ignored outside dist/ and out/work/. No bake, no untracked still.
- out/work/ now: 15 files. 13 have a twin of the same git blob in `agent/roomwater-play-report` at 0b211bbca82cc57ac1a29f019e25800bfe42c13c on GitHub (this folder); 2 are empty logs (five/run-1-4.log, five/run-5.log, 0 bytes each). Nothing else without a twin.
- dist/ is the build of step 1 (see removal-proof.md, point 3).

## 4. What goes

| what | files | MB |
|---|---|---|
| the tree `/home/user/workspace/five-762b56eea`, whole | 4,072 files, 1 link, 225 folders | 1,373 |
| of it: tracked files of the head as checked out (88 more are not checked out) | 3,353 | about 1,027 (the rest) |
| of it: dist/ | 703 | 345 |
| of it: out/work/ | 15 | under 1 |
| of it: the file `.git` (the worktree's pointer) | 1 | under 1 |

- The link `node_modules` (47 bytes, to /home/user/workspace/escape-record/node_modules) is moved beside the three files before the tree goes, so that `git worktree remove` finds no untracked file and needs no force. Its target is not touched and stays.
- The way: `git worktree remove /home/user/workspace/five-762b56eea`, run from outside the tree. It is a worktree of the clone /home/user/workspace/Swamp-Temple-Expedition. No other tree, folder or file goes.
- Free before, 6:02 PM MT: work disk 929 MB, memory disk 3,593 MB.

## 5. The record line, after

Dec 12, 6:03 PM MT, MEASURED: the tree /home/user/workspace/five-762b56eea went by `git worktree remove` (exit 0, no force; the clone's worktree list no longer names it). Free on the work disk 929 MB before, 2,302 MB after (1,373 MB freed); memory disk 3,593 MB before and after. The three take files' sha256 read a third time after the removal: the same three sums. The link's target, escape-record/node_modules, stands (80 entries, as before). The head 762b56eea is still `refs/heads/agent/tools-kept-take-175` on GitHub. Nothing else was removed.
