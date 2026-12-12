# The disk, note n4435 point 4 (Dec 12, 3:05 AM MT, from the clock)

By the lead's standing word on disk (Dec 12, 1:44 AM, in note n4406 point 4). Written and pushed BEFORE anything goes.

## What goes

- One folder, by its full path: `/home/user/workspace/hands-turn-wt/dist`
- MEASURED: 692 files, 350404194 bytes (336 MB by `du -sm`), written Dec 9 (UTC clock of the files).
- It is older than my newest built pages, `/home/user/workspace/Swamp-Temple-Expedition/dist` (344 MB, Dec 12), which stay.
- The commit that builds it again: `23256994646f030b2c0bb4a28cb2688bc6451285`, the head that worktree stands on, which `origin/main` holds (`git branch -r --contains`). `npm run build` there writes the folder again.

## Every file in it is a copy or written by the build (MEASURED, file by file; the list is `DISK-list.txt` beside this)

- 9 files, 3887033 bytes: written by the build.
- 143 files, 107654525 bytes: copy of the public folder at the head.
- 540 files, 238862636 bytes: written by the build (a model of the public folder, written smaller).

- The copies: each has the same git blob id as the file of the same path under `public/` in that commit.
- The 540 models: each stands under `public/` at the same path with other bytes; `vite.config.ts` (packedModels, at writeBundle) writes each again smaller after the public folder was copied in.
- The 9 others: `index.html`, seven scripts under `assets/` (the bundler's) and `THIRD-PARTY-NOTICES.txt` (`vite.config.ts`, thirdPartyNotices).
- Nothing else is in the folder, so nothing in it has to stay.

## What stays

- The worktree `/home/user/workspace/hands-turn-wt` itself, its `node_modules` and its one changed file `tools/seq.mjs`.
- The Blender archive, every bake take, every keep file, the mp4 and the moved PNGs.

## Megabytes free

- Before (MEASURED, Dec 12, 3:05 AM MT): work disk 579 MB, memory disk 2427 MB.
- After: MEASURED, Dec 12, 3:06 AM MT (clock, read in the call of the removal): work disk 914 MB, memory disk 2,427 MB. 335 MB freed on the work disk. The check for running jobs ran alone and first (none, and no test running); the list was pushed first (commit f8181bd5f38a9d0413a6c8f706fa65be94320698); then one command by full path, no wildcard: `rm -r /home/user/workspace/hands-turn-wt/dist`, after it counted 692 files and no link in the folder. Nothing else was removed.
