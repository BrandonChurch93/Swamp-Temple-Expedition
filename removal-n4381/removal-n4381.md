# Report 111: the removal made ready (note n4381, point 2). Nothing is removed.

Written 12:38 AM MT, Dec 12, 2026 by hero_second_builder. Not run: it waits on the deputy's word, which passes on the lead's.
Free space as this was written (MEASURED, df -m): work disk 470 MB, memory disk 2162 MB.

## The two folders

| full path | files | folders | symbolic links | files with more than one hard link | MB by du |
|---|---|---|---|---|---|
| `/home/user/workspace/Swamp-Temple-Expedition/out/work/t1A/dist` | 692 | 23 | 0 | 0 | 336 |
| `/home/user/workspace/Swamp-Temple-Expedition/out/work/t1B/dist` | 692 | 23 | 0 | 0 | 336 |

Both by du in one call: 336 and 336, so neither shares its bytes with the other; 672 MB in all.

- What each is: the built page (`npm run build`) of a trial worktree under `out/work`, written Dec 9, 2026: `t1A` stands detached at `232569946`, `t1B` at `84ccf40d5`. Git does not track `dist`.
- Kinds of file in each, counted: 564 glb, 95 png, 24 json, 7 js, 1 txt, 1 html. No sound, no clip, no Blender file.

## Each holds a built page alone (MEASURED, sha256 of every file, by `dist-check.py` beside this paper)

| what a file of `dist` is | t1A | t1B |
|---|---|---|
| the same bytes as the file at the same path under that worktree's `public/` | 143 | 143 |
| the same bytes as a file of that worktree's packed-model cache (`node_modules/.cache/showcase-packed-models`) | 540 | 540 |
| made by the build itself (html, js, json, txt) | 9 | 9 |
| anything else | 0 | 0 |

So no picture and no model of either folder exists there alone; a build in that worktree writes the folder again.

## The commands, in this order, on the word

1. The check for running jobs, run alone, first; it must print nothing:
   `ps -eo comm,args | awk '$1=="node"||$1=="chrome"||$1=="npm"'`
2. Free space of both disks before: `df -m /home/user/workspace /dev/shm`
3. One command a folder, the full path, no wildcard:
   `rm -r --one-file-system /home/user/workspace/Swamp-Temple-Expedition/out/work/t1A/dist`
   `rm -r --one-file-system /home/user/workspace/Swamp-Temple-Expedition/out/work/t1B/dist`
4. Free space of both disks after: `df -m /home/user/workspace /dev/shm`

## Read against each other, named

- n4381 point 1 has "no fetch"; my standing rule has a fetch before every push; point 2 wants this file on GitHub first. I held both this way: `git ls-remote` (it writes nothing) showed the report branch's head on GitHub to be my own last commit, then the push.

## Added on note n4392 (the lead's word of 1:07 AM MT, Dec 12, 2026): the commit each page was built from, and the build line

Kit reading (the deputy's, 12:38 AM MT): kit/addenda/004, rule 10. A built page may go only if its commit is on record.

| folder | built from | how I know (MEASURED) | on record | build line |
|---|---|---|---|---|
| `/home/user/workspace/Swamp-Temple-Expedition/out/work/t1A/dist` | `23256994646f030b2c0bb4a28cb2688bc6451285` | the worktree's own log: checked out at that commit Dec 9, 18:51:39 UTC, the page written 18:51:46 UTC; the page's `models/spider/spider.glb` and `spider.rough.glb` are the packed copies of that commit's two files, and not of the commit before it (`1ae62470a`), which differs in those two | yes: `origin/main` holds it | `npm run build` (`vite build`) in a tree at that commit |
| `/home/user/workspace/Swamp-Temple-Expedition/out/work/t1B/dist` | `84ccf40d59186aaaf8ff218db1478d13c3b7ee64` | the worktree's own log: made at that commit Dec 9, 15:05:53 UTC and never moved; the page written 15:08:25 UTC | yes: `origin/main` holds it | the same |

Named, so nobody is surprised: both worktrees stand unclean today (t1A 9 files, t1B 8 files changed and not committed: six models under `public/models/flooded/`, `src/scenes/causeway/parts.json`, `src/scenes/heart/draw.ts`, and in t1A `tools/seq.mjs`). Every one of them was changed after its page was written (Dec 9, 19:02 UTC at the earliest), and for the six models the page holds the commit's file, not the changed one. So each page is the page of its commit alone. Those changed files are not in `dist` and are not touched by the removal.

## Item 3, one line for the lead (nothing of it goes)

`/home/user/workspace/Swamp-Temple-Expedition/out/work/t1A/node_modules/.cache` holds one folder, `showcase-packed-models`: 1,653 files, all glb, 1,231 MB by du, each the packed copy of one model named by the sha256 of the model it was packed from; 1,644 of them have more than one hard link (shared with t1B's cache); `npm run build` in that worktree makes again the ones its page needs (`vite.config.ts`, `packSite`).
