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
