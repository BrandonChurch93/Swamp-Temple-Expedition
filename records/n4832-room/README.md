# n4832: what on my work disk could be made again from a commit (measured only, nothing touched)

By scenes_far_builder, Dec 13, 2026, 6:02 PM MT, on the deputy's note n4832. Host `space-sandbox`. Free, MEASURED by df at 6:02 PM MT: work disk 818 MB, memory disk 2234 MB. Nothing was moved or removed for this list. Bytes are `du -sb`.

## Point 1 (the new lines: memory 2,400, work 800)

- MEASURED: one film-tier still of mine was started at 5:56 PM MT, three minutes before the note of 5:59 PM, with 823 MB free on the work disk and 2,234 MB on the memory disk. By the new line it would not have started (memory 2,234 under 2,400). It runs now (the still of `roots.murals` asked by n4825); it writes about 5 MB to the work disk and nothing to the memory disk. I have not stopped it: stopping jobs needs the kit's reading and the note says it stops no work. Say the word and I stop it.
- No other film-tier still and no clip of mine starts while the memory disk reads under 2,400 MB.
- What holds the memory disk, all mine, each a thing I may not remove: `/dev/shm/far-n4284` 923,111,552 B (trial bakes of the heart); `/dev/shm/far-n4291` 592,374,834 B (the murals' bakes t60, t60b, t61, t63a, t63b at 38 to 39 MB each, and `moved` 377 MB); `/dev/shm/prev06-far` 306,266,183 B (keep files, moved pictures and run folders of preview 06).

## Point 2: the list (work disk, my own trees)

Made again from a commit by one command:

| path | bytes | files | how it is made again |
|---|---|---|---|
| `out/work/wt-far2/dist` | 360,990,868 | 703 | `npm run build` in `out/work/wt-far2` at its head 8e159a0ef (pushed, `agent/scenes-far-murals-map`); 31 s, peak 161 MB over its start. IN USE: the still that runs reads it, and `npm run still` draws only from a dist built at the tree's head. |
| `out/work/wt-far2/out/work/test-notices` | 1,354 | 21 | test scratch; the test that wrote it writes it again (which test: UNKNOWN, not read). |
| `out/work/wt-far2/out/work/parts`, `measure`, `determinism` | 43,465; 24,291; 4,988 | 1; 2; 1 | records of `npm run parts`, `npm run measure`, `npm run determinism`. |

A whole checkout, made again by git from a pushed head (not a build output; named because it is the largest):

| path | bytes | how it is made again |
|---|---|---|
| `out/work/wt-bake` | 1,608,920,920 | the worktree of `agent/scenes-far-bake` at b96d3851c (pushed, clean: 0 lines of status). Every bake of mine runs from it. |
| `out/work/wt-report` | about 16 MB | the worktree of `agent/scenes-far-report` (pushed). |

NOT offered, said so that the list is whole: they are pictures, records or trial bakes that are on this machine alone or long to make again.

- `out/work/wt-far2/out/work/hands/reading`: 50,823,557 B, 35 PNG and 3 JSON (the test `tests/hands/reading.test.mjs` writes them, after building a site of 342 MB of its own: pictures).
- `out/work/wt-far2/out/work/takes`: 62,780,173 B, 4 JSON (a whole take and its record).
- `out/work/wt-far2/out/work/trunk`: 66,406,108 B, 31 PNG and 31 JSON (stills and their records).
- `out/work/n4118` 179,456,763 B, `out/work/heart-stone` 99,974,978 B, `out/work/escape-stone` 81,645,751 B, `out/work/n4053` 63,491,377 B: trial bakes (glb) with their logs; which commit makes each again is UNKNOWN (not measured).
- `out/work/rows` 64,312,866 B (logs, records, 17 PNG); `out/work/mail` 117 MB (the mail copies, not touched); `out/work/prev06` 29 MB (the clip r6-s1.mp4).
- `out/work/wt-ground` (1,083 MB by du -sm): not to be touched by an earlier note; not measured further.

Already gone under n4825 (T4), at 5:26 PM MT: `out/work/wt-far2/out/work/test-hands-reading`, 356,405,024 B, 697 files.

## Point 3

MEASURED: on the machine I work on (host `space-sandbox`) there is no `/dev/shm/prev06`. Mine is `/dev/shm/prev06-far` (306,266,183 B) on this machine. No tool of mine names `/dev/shm/prev06` (searched: `out/work/n4291`, `out/work/n4825`, `out/work/gates/proof-add.sh`, `out/work/wt-far2/tools`, `src/scenes/roots`). Whether the lead's machine is this host: UNKNOWN to me.
