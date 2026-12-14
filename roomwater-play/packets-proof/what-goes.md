# What goes: packet2 and packet3 (the deputy's written yes, n4870)

Written 6:47 PM MST, Dec 13, 2026, BEFORE the step. Read by command now.

| Tree | Bytes (du -sb) | Head | Goes by |
|---|---|---|---|
| /home/user/workspace/packet2 | 2519084707 | 84ce1ac3fe0236814453c25856a3d290815c04e0 | `git -C /home/user/workspace/Swamp-Temple-Expedition worktree remove /home/user/workspace/packet2`, no --force |
| /home/user/workspace/packet3 | 2519087905 | 2b7517b29343aa8218da6d9027010ff68d08be91 | `git -C /home/user/workspace/Swamp-Temple-Expedition worktree remove /home/user/workspace/packet3`, no --force |

What goes with each tree: its checked-out tracked files (all of the head commit, in main's history on GitHub), and the two folders git ignores:

- packet2/dist: 354456300 bytes, 697 files; packet2/node_modules: 530262595 bytes, of which the build's packed models 242819920. Files git does not hold outside those two: 0.
- packet3/dist: 354456337 bytes, 697 files; packet3/node_modules: 530262587 bytes, of which the build's packed models 242819920. Files git does not hold outside those two: 0.

Nothing is moved out first: no picture, sheet, key or hand-in lies in either tree that git does not hold (README.md here, line e). No branch goes. Nothing else goes. No prune, no gc.

## Record

Written after the step, from the step's own output (`removal.txt`; the script `remove.sh`). Dec 13, 2026, MST.

| Tree | Bytes | Head | Conditions read | Taken off | Free before, work / memory | Free after |
|---|---|---|---|---|---|---|
| /home/user/workspace/packet2 | 2,519,084,707 | 84ce1ac3fe0236814453c25856a3d290815c04e0 | 6:47:51 PM: status 0 lines; nothing outside dist/ and node_modules/; no process, lsof 0 lines | 6:47:53 to 6:47:55 PM, `git worktree remove`, RC 0, no --force | 830 / 3,593 MB | 3,287 / 3,593 MB |
| /home/user/workspace/packet3 | 2,519,087,905 | 2b7517b29343aa8218da6d9027010ff68d08be91 | 6:47:55 PM: the same three, all true | 6:47:57 to 6:47:58 PM, `git worktree remove`, RC 0, no --force | 3,287 / 3,593 MB | 5,743 / 3,593 MB |

Paths, bytes and heads are the same as in the list above, written before the step.
Nothing was moved out first: there was nothing to move. Branches of the clone: 66 before, 66 after, the same names and heads. Worktrees: 7 before, 5 after (the clone, escape-record, phase4-bd5306b05, roomwater-play-report, roomwater-report). No prune, no gc, no fetch, nothing else removed.
