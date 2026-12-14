# Room list for the helper's note n4832, point 2

Read 6:11 PM MST, Dec 13, 2026 (the clock) by `look_builder` on its own machine. Measure only: nothing was removed, moved or changed. Sizes are bytes by `du -sb` (MEASURED). The repo folder is `/home/user/workspace/Swamp-Temple-Expedition`; paths below are in it unless they start with a slash.

Free, read by `df -m` at the same time: work disk 1,011 MB, memory disk 2,965 MB.

## What could be made again from a commit

| Path | Bytes | How it is made again | Note |
| --- | --- | --- | --- |
| `dist` | 360,658,777 | `npm run build` at the tree's head (9 s today) | The stills and clips of the motion gaps draw from it; it stands on `bd5306b05` now. |
| `out/work/look-page/dist` | 520,637,884 | `node tests/world/look-still.mjs` without `--nobuild` (its `buildLookPage`: a build of `tests/world/look-page` and a copy of `public/models`) | The look sample's own test page; the folder's date is Dec 9, 2026 (MEASURED). |
| `out/work/t1-A`, its tracked files (the folder without its `out`) | 1,470,497,506 | `git worktree add --detach out/work/t1-A 232569946` | A scratch tree, head detached at `232569946`. One tracked file differs: `tools/seq.mjs` (22 lines added, 2 taken out); a text of that change is kept as `out/work/prev06/prev-scratch-3.diff` (STATED: not compared again today). |
| `out/work/t1-B`, its tracked files (the folder without its `out`) | 1,470,492,576 | `git worktree add --detach out/work/t1-B 84ccf40d5` | A scratch tree, head detached at `84ccf40d5`, no tracked file changed. |
| `out/work/glow/.vite` | 5,339,405 | by the next run of the tool that wrote it | A cache. |
| `node_modules/.vite` | 51,703 | by the next build or test run | A cache. |

Sum of the six: 3,827,677,851 bytes.

Both commits of the scratch trees lie on the host: `git branch -r --contains` names `origin/main` for each (MEASURED). In each tree `node_modules` is a link to the repo's.

## Not from a commit alone (each needs the network as well)

| Path | Bytes | How it is made again |
| --- | --- | --- |
| `node_modules` | 1,323,573,734 | `npm ci` from `package-lock.json`; every tree here links to it |
| `/home/user/.cache/ms-playwright` | 437,978,253 | the browser that draws every still: `npx playwright install` |
| `/home/user/.npm` | 178,979,599 | npm's own cache; fills again on an install |

## Not made again from any commit

- `out/work/t1-A/out` 246,227,913 bytes and `out/work/t1-B/out` 1,097,337,036 bytes: work files of those trees (stills, frames, records). Whether anything in them stands in no branch: UNKNOWN, not opened.
- `.git` 6,042,180,520 bytes: it holds objects of my own branches; not on this list.
- `/tmp` 364,556,404 bytes: scratch of many tools, not opened; what reads it: UNKNOWN.
- The rest of `out/work` (about 7,100 MB with the two trees, MEASURED Dec 12): records, stills and mails, most of them in no commit.

## Point 3

`/dev/shm/prev06` on the lead's machine is not mine. I work on my own machine, where no such folder stands (`ls /dev/shm`: `look`, `look-moved-n4331`). Nothing of mine reads it: my one script with a like name, `out/work/prev06/prev06-sweep.py` (last run Dec 11), names `/dev/shm/prev06-moved` as a default and nothing else under `/dev/shm` (MEASURED by `rg`).
