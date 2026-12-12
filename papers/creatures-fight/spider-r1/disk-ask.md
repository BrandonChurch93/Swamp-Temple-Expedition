# The disk ask before any bake or still of the spider (the deputy's note n4317, point 4)

Written 10:33 PM MT, Dec 11, 2026 (from the clock), by `creatures_builder`. Work disk: 512 MB free by `df -m /home/user/workspace`; the stop is 500. Sizes by `du -sm`, MEASURED between 10:30 and 10:33 PM MT (no stamp was taken at the measure itself). Nothing was moved or removed for this list, but for one slip named at the foot.

## Folders that a command remakes, largest first

| full path | MB | what made it | what makes it again | of its own inside |
|---|---|---|---|---|
| `/home/user/workspace/ste-hb` | 1,555 | `git worktree add --detach` (a scratch tree, at `ddeb319b2`) | the same command at the same commit | nothing: 0 changed paths, `out/work/parts` alone |
| `/home/user/workspace/ste-rep/references` | 730 | git's checkout of the tracked pictures into the report tree, which never reads them | `git -C /home/user/workspace/ste-rep checkout -- references` | nothing |
| `/home/user/workspace/ste-bake/references` | 730 | the same, in the bake tree, which never reads them | `git -C /home/user/workspace/ste-bake checkout -- references` | nothing |
| `/home/user/workspace/ste/out/work/test-creatures-live` | 340 | the site that `tests/creatures/live-page.test.mjs` builds (its `dist`, dated Dec 11) | a run of that test | nothing |

Any one of the first three gives more room than a round of the spider needs (a trial bake goes to `/dev/shm`; a film still writes 4.9 MB, a pair picture under 1 MB).

## Remade by a command, but every bake or still needs them: not offered

| full path | MB | what makes it again |
|---|---|---|
| `/home/user/workspace/ste/.tools/blender-4.5.17-linux-x64` | 1,126 | the download and unpack that `src/creatures/spider/model.json` names under `tool` |
| `/home/user/workspace/ste/node_modules` | 563 | `npm ci` |
| `/home/user/.cache/ms-playwright` | 419 | `npx playwright install` (the browser the still tool draws with) |

## Worktrees that a command does not remake as they stand: not offered

- `/home/user/workspace/ste-sc` (1,609 MB, at `c79954e54`): ten changed paths, among them a try bake of the alligator and old trial files of the spider (`bend.json`, a `zz-` test).
- `/home/user/workspace/ste-hand` (1,226 MB, at `09d991384`): ten changed paths, five `zz-` tests of old trials among them.

Not listed because no command of mine remakes it: `/home/user/workspace/ste/.git` (5,513 MB; no gc, repack or prune is run), the held things of preview 06 and of take 38 under `out/work/creatures/`.

## A slip, said plainly

Between 10:30 and 10:33 PM MT (no stamp taken), starting the second measure, I ran `rm -f /dev/shm/sp1/du.rc`: a marker of five bytes that my own first measure had written two minutes before, on the memory disk. The rule is move, never remove. Nothing else was touched. Slip 421.
