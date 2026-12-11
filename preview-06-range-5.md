# Preview 06, range 5 (engine): what was drawn and how

engine_builder, 1:22 PM MT, Dec 11, 2026. The deputy's note n4183. A preview, not the film. No picture was opened; every check below is by code.

## The range

- Ticks 24848 to 31808 (take frames 12424 to 15904), 435 drawn frames, every 16th tick, and one more at tick 31808 (the neighbour's first frame, kept as a PNG, in no video).
- The tree: out/work/wt-play at 609b3e776dda2c86e8b919e66a4d820374f52740, clean, with tools' scratch diff prev-scratch-3.diff (sha256 ca7216e25876718d9a2798c75a83d838ab81b89dd228d6592ef4625953b424e1) applied uncommitted; git apply --check rc 0; the patched tools/seq.mjs read sha256 2a7dc051629455e572d1704289748e060f8b689f45834a4efec0744949ca479b (MEASURED). Afterwards tools/seq.mjs was put back by git checkout; the tree is clean again.
- The site: npm run build, rc 0, on the clean tree before the diff. Every record names the commit 609b3e776 and commitDirty false.
- The take: perform's three lines, each rc 0; "kept take: THE SAME: 41152 ticks, sum 620e0983a1a3562d0fc39b3e3b2213f7c877f9fe23e004ca57c265b1a0b31700"; the take file's sha256 8c73f1fa9c81d108f01e2d785d8cc792dff45402f3cd54c5bac508f222313322 (log: red-green/P6-r5-prep.txt).
- The runner: tools' prev06-sweep.py as it came, unchanged (cmp), k 5, 12424, 15904, extra. The frames folder lay on the memory disk by a link; each run's PNGs were MOVED to /dev/shm/prev06-moved/ after its keep file was counted. Nothing was removed.

## The runs (MEASURED; log: red-green/P6-r5-runs.txt)

| Run | Take frames | Drawn | Wall | First frame | The others, mean | Keep file | Tries |
|---|---|---|---|---|---|---|---|
| 0 | 12424 to 13216 | 100 | 1051 s | 44.6 s | 8.98 s | 6,077,035 bytes, 100 frames | 1 |
| 1 | 13224 to 14016 | 100 | 1055 s | 35.5 s | 9.39 s | 6,006,754 bytes, 100 frames | 1 |
| 2 | 14024 to 14816 | 100 | 875 s | 55.9 s | 7.31 s | 6,291,902 bytes, 100 frames | 1 |
| 3 | 14824 to 15616 | 100 | 825 s | 29.3 s | 7.16 s | 5,370,880 bytes, 100 frames | 1 |
| 4 | 15624 to 15904 | 36 (35 and the extra) | 445 s | 36.4 s | 9.92 s | 2,928,754 bytes, 35 frames | 1 |

- Began 12:09:30 PM MT, ended 1:21:05 PM MT: 4,295 s for 436 drawn frames, 9.85 s a frame all told (browser, take and encoding counted). By the records' own seconds of each frame: 3,800.6 s, 8.72 s a frame.
- Runs repeated: 0. No closed browser.
- Free disk: 737 MB at the beginning, least 707 MB in a run, 694 MB at the end; the floor is 600.

## The range file

- out/work/prev06/r5/r5-s1.mp4: 16,097,980 bytes (15.35 MB), sha256 b27c5aa5dc75e0eff3b72eb5a92fb76beaf2d59804977ae10575d3b263fca162.
- ffprobe: h264, 960 by 540, yuv420p, 30/1 frames a second, 3480 frames read (= (31808 - 24848) / 2), duration 116.000000 s, 0 sound streams. Each drawn frame is held 8 video frames.

## Stand-ins, as the page's record names them (text)

- The opening list of every one of the five records (standIns, listOf "opening"): 0 rows.
- Of each drawn frame's own draw (standInsOfFrames): 436 frames told of 436; at every one 0 parts, 0 pieces; nothing joined, nothing left.
- By unit, from the walk's own line of where the take first enters: flooded (ticks 24848 to 28274 of my range), sideroom (28275 to 31605), heart (31606 to 31807): none named in any of the three.
- The records give no unit to a frame (unit null): the split by unit above is by tick alone.

## Black or frozen stretches, by code (out/work/prev06/r5/black-frozen-check.json)

- Frozen: of the 436 drawn frames no two that follow each other have the same pixel sum (the record's pixelSha256); 436 different sums of 436.
- Black: the mean of the luma of each of the 435 frames of the keep files (every 97th sample; the scale runs 16 to 235): least 34.9 (take frame 14824), most 110.3, mean 58.1; none under 20; none whose samples span fewer than 8 steps.
- This says that no frame is black or a repeat of the one before. It does not say what a frame shows.

## Where things lie (nothing in git, nothing at any address)

- out/work/prev06/r5/: keep/ (5 keep files, 27 MB), r5-s1.mp4, the two seam PNGs (tick 24848 and tick 31808), seams.json, frames-s1.json, runs.log, prep.log.
- /dev/shm/prev06-moved/: the PNGs of the five runs (215 MB), moved, not removed. /dev/shm/prev06-seq/: the five records.
- out/work/send/prev06/r5-s1.mp4: the copy that was attached to the mail.
