# The world's five lines on the deputy's joined commit e48b55d23 (note n4757)

Written 6:11 PM MT, Dec 12, 2026, by /root/tools_builder, in the main clone (a whole tree). Every figure is
MEASURED on this machine. One step at a time, alone; both disks read each second from outside the step. No sound
test. No env set; the memory disk is used by none of the five.

THE TREE: agent/deputy-joined-g176, commit e48b55d23125f8e82d9b82ed82c1bb92b9f07e8f, fetched and checked out
detached; no merge made here. git rev-parse HEAD^{tree} printed c7692da883b8f27d3c79cedc776e4ba9fb7ba037
(0-checkout.txt, and in the head of every log, with the commit). Its parents: main bd5306b05 and
agent/landing-quality 3cba142f. Clean before and after every step (0 files changed against the head).

| step | command | rc | began | seconds | least work MB | result |
|---|---|---|---|---|---|---|
| 1 build | npm run build | 0 | 5:51:23 PM | 38 | 789 | dist/, du -sb: 360852182 |
| 2 perform | npm run -s perform -- --take whole | 0 | 5:52:01 PM | 59 | 954 | the inputs file |
| 3 walk | npm run -s walk -- --inputs out/work/takes/whole.inputs.json | 0 | 5:53:01 PM | 31 | 954 | the take file |
| 4 take | npm run -s take -- --file out/work/walk/whole.inputs.take.json | 0 | 5:53:31 PM | 2 | 954 | THE SAME |
| 5 determinism | (below) | 0 | 5:53:59 PM | 993 | 948 | PASS |

Step 5's command, word for word:

    npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name n4757

Least memory disk in every step: 2,623 MB. Floors 700 (work) and 2,200 (memory): held.

## The take's line (4-take.txt, word for word)

    take: out/work/walk/whole.inputs.take.json: 41394 ticks, sum
      eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c
    kept take: THE SAME: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c,
      as tools/kept-take.json keeps it

(Each is one line in the log; folded here for the width.) The deputy's forecast, 41,394, held.

## Determinism (5-determinism.txt)

"determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of
order". Frames at 1280x720, tier preview, in the world; each frame the same bytes in all 4 of its draws.

| frame | sum, as the tool prints it | on tree 1e25a939e (n4714) |
|---|---|---|
| 0 | 3ee3fb911adb2d8aa4cc7f32916b109281e2f8f1f92fd2b98079e485472e2f5c | another (acf2624f...) |
| 45 | 666e57ac60e7e5a0b4d646b1a7e43084bcda85155a7d1acd1136eb67515c0337 | THE SAME |
| 90 | abf3ee1a0c3e8d7fc69f751862ba3b6caace318f92e644e58f685ad8510d96c9 | another (a3426022...) |

take hash 194264cc95eae8b011dfee610f1e1cb29b13d21d066d5e625dffa168990d2990. Each draw 22.24 to 110.74 s.

UNKNOWN: why frame 45 kept its bytes while frames 0 and 90 changed against the tree of n4714. Not looked into: no
picture was opened and nothing was compared beyond the sums. The trees differ in 9 files (0-checkout.txt): the 8 of
the Landing's rounds and kit/PROGRESS.md.

## Told plainly

- The build took 38 s here against 102 s at 5:16 PM; the same command, the same clone. Its dip was 165 MB (954 to
  789), inside the 164 to 168 counted in the start line (status.txt).
- No start line was mailed before step 5 (over ten minutes): the note asked for one mail at the end. The start lines
  are in status.txt and in the heavy-steps record; steps 1 to 4 were pushed before step 5 began (79ffd21cb).
- The clone stays on e48b55d23, detached, clean; dist/ is that commit's build; the take file on disk is its take.

## Files

0-checkout.txt (fetch, checkout, tree, the files different from n4714's tree), 1-build.txt (with du -sb dist),
2-perform.txt, 3-walk.txt, 4-take.txt, 5-determinism.txt, status.txt, determinism.json, n4757-run.sh,
n4757-chainA.sh, n4757-chainB.sh.
