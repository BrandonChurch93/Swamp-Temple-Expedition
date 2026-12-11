# The page run on the five heads (the deputy's note n4139, Dec 11, 2026, 8:03 AM MT)

Local, nothing pushed, nothing mended. MEASURED on the room waters' machine, 8:04 to 8:24 AM MT.

- Tree: clean main `8fe9fadfb6477d33cfddfa825007d47a28b8704d`; one call
  `git merge --no-ff --no-commit origin/agent/hero-bed-case origin/agent/hero-bed-take origin/agent/roomwater-torrents-source origin/agent/scenes-far-takes origin/agent/core-cue-sound`
  (95341ef7f, cd584184e, 5eb0b89ef, 9c8807cda, 8355b03f4, each read from origin and equal to the note's): RC 0, no
  conflict; parts/PARTS.json auto-merged.
- `npm run parts`: RC 0; it changed parts/PARTS.json, the counts alone (`parts-diff.txt`): stand-in 6 to 5, built
  340 to 341. `parts: 5 stand-in, 341 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder.`
- `git write-tree`: `7ed87e8bccd25e778fa29b1b5e5fea76876e3e51` with PARTS.json as parts wrote it, added to the
  index; `77ff93c093215f86d60acfcb871b71eee602a3c9` as the merge left it.
- `npm run build -- --mode working`: RC 0, 16 s (`build.txt`).
- `npm test -- tests/core/page.test.mjs`, whole and alone: 85 of 85 cases, 1,060.02 s, RC 0 (`page.txt`).
- `npm test -- tests/core/site.test.mjs`: 15 of 15 cases, 80.36 s, RC 0 (`site.txt`).
- Least free disk 2,117 MB, sampled every 5 s (`disk-samples.txt`: seconds since 1970, MB free); 3,187 MB before,
  3,183 MB after.
- The runner's colour codes are taken out of `page.txt` and `site.txt`; nothing else. `run.txt` is the script's own
  log, `run.sh` the script.
- After: `git merge --abort`; the checkout is back on `agent/roomwater-torrents-source` 5eb0b89ef, clean. `dist/`
  there is the working build of this merged tree.
