# What on my machine's work disk could be made again from a commit (n4832, point 2)

Measured Dec 13, 2026, 6:00 PM MST, by the room waters builder, on its own machine (it is not the lead's). Nothing was touched, moved or removed. Bytes are `du -sb` (MEASURED). How long a making takes is MEASURED where a figure stands, on this machine, on heads near main.

Free, read by df at 6:00 PM: work disk 830 MB, memory disk (/dev/shm) 3,593 MB. By `free -m`: 1,422 MB free, 6,812 MB available.

## A. Build outputs: made again by `npm run build` at the tree's own commit (10 s; it needs `references/approved` and `node_modules`)

| Path | Bytes |
|---|---|
| /home/user/workspace/Swamp-Temple-Expedition/dist | 474,603,621 |
| /home/user/workspace/escape-record/dist | 356,555,227 |
| /home/user/workspace/packet2/dist | 354,456,300 |
| /home/user/workspace/packet3/dist | 354,456,337 |
| in all | 1,540,071,485 |

## B. Packages: made again by `npm ci` from package-lock.json (8 s; 118 packages; it reads npm's store or the network)

| Path | Bytes | Of which the build's cache of packed models (`node_modules/.cache/showcase-packed-models`, made again by `npm run build`) | In use |
|---|---|---|---|
| /home/user/workspace/Swamp-Temple-Expedition/node_modules | 582,330,054 | 294,877,920 | no job of mine runs there now |
| /home/user/workspace/escape-record/node_modules | 564,886,969 | 277,415,364 | my working tree for the escape's water |
| /home/user/workspace/packet2/node_modules | 530,262,595 | 242,819,920 | no |
| /home/user/workspace/packet3/node_modules | 530,262,587 | 242,819,920 | no |
| /home/user/workspace/phase4-bd5306b05/node_modules | 287,442,547 | none | the tree of n4816 and n4826; the deputy said it stands |
| in all | 2,495,184,752 | 1,057,933,124 | |

CORRECTION, Dec 13, 6:29 PM MST: this table first said "none" for the packed models of packet2 and packet3, and 572,293,284 in all. That was my error: my command did not look there. Each holds 242,819,920 bytes of them (MEASURED, du -sb). The bytes of each node_modules, and their sum, were right and are unchanged.

## C. Whole trees that are clean worktrees of a commit on GitHub: made again by `git worktree add`, then B and A

| Path | Bytes, whole | At | Not in git there |
|---|---|---|---|
| /home/user/workspace/packet2 | 2,519,084,707 | 84ce1ac3f, detached, on origin/main | dist, node_modules alone (A and B above) |
| /home/user/workspace/packet3 | 2,519,087,905 | 2b7517b29, detached, on origin/main | dist, node_modules alone |

Both made Dec 11 for packet builds; `git status --short` 0 lines in each. DEDUCED from their dates and my record: nothing of mine reads them now.
The two together hold 5,038,172,612 bytes; without their dist and node_modules (counted in A and B) 3,268,734,793.

## D. Takes and the walk's reports: made again by `npm run -s perform -- --take whole` (60 s) and `npm run walk` with its lists (30 to 90 s each), at the commit each was made on

| Path | Bytes | Note |
|---|---|---|
| /home/user/workspace/phase4-bd5306b05/out/work/takes | 40,632,726 | of bd5306b05; sums in the report branch |
| /home/user/workspace/phase4-bd5306b05/out/work/walk | 77,051,291 | of bd5306b05; the gate's walkLine reads this folder; the 105 reports are on the report branch, the take (48 MB) is not |
| /home/user/workspace/escape-record/out/work/takes | 40,393,492 | |
| /home/user/workspace/escape-record/out/work/takes-before-n4323 | 40,393,492 | moved there, not removed |
| /home/user/workspace/escape-record/out/work/walk | 71,969,079 | |
| /home/user/workspace/escape-record/out/work/walk-at-524329c65 | 24,074,941 | |
| /home/user/workspace/escape-record/out/work/walk-at-24469526b | 24,075,089 | |
| /home/user/workspace/escape-record/out/work/walk-at-706ca7c4d | 24,374,054 | |
| /home/user/workspace/escape-record/out/work/moved-1210 | 88,489,587 | older takes and walk files, moved there before preview 06 (Dec 11, 12:10 PM) |
| /home/user/workspace/Swamp-Temple-Expedition/out/work/in | 88,486,844 | the three take files of five-762b56eea, moved by the lead's six steps (n4758), with their sums |
| in all | 519,940,595 | |

## E. Not offered: could be made again only by drawing, or not at all

- /home/user/workspace/Swamp-Temple-Expedition/out/work/prev06, 101,516,198 bytes: my range of preview 06 (the clip and its keep files), 78 minutes of drawing. Held by n4203 until the join stands.
- Stills of trials: /home/user/workspace/escape-record/out/work/q1 64,505,222; q2 75,960,969; /home/user/workspace/Swamp-Temple-Expedition/out/work/near 84,845,991. About 165 s a still to draw again, and some are of scratch commits that stand on this machine alone (37 local `scratch/*` branches, unpushed).
- The notes, the mails and carried-rules.md under /home/user/workspace/Swamp-Temple-Expedition/out/work: in no commit; they cannot be made again.
- /home/user/workspace/Swamp-Temple-Expedition/.git: the one store of every worktree here.

## F. Outside my trees, for the count

- /home/user/.npm, 189,750,921 bytes: npm's store; made again from the network by `npm ci`.
- /home/user/.cache/ms-playwright, 437,978,253 bytes: the browser every draw uses; from the network, not from a commit.
- On the memory disk: /dev/shm/prev06-moved, 403,900,850 bytes: the frames of my range of preview 06, held by n4203.
