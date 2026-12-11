# Preview 06, range 7 (creatures): ticks 36112 to 41152, sweep 1 (n4183)

Written 1:29 PM Dec 11 MT by creatures_builder. Every figure below is MEASURED on this machine unless it says otherwise.

## The tree and the take
- Tree: /home/user/workspace/ste at 609b3e776dda2c86e8b919e66a4d820374f52740 (checkout --detach), clean, with prev-scratch-3.diff applied uncommitted (the diff's sha256 ca7216e25876718d9a2798c75a83d838ab81b89dd228d6592ef4625953b424e1; git apply --check RC 0; the patched tools/seq.mjs read sha256 2a7dc051629455e572d1704289748e060f8b689f45834a4efec0744949ca479b, as the note says).
- Build: npm run build, RC 0, 12:08 PM. The build's folder dist lies on the memory disk by a link (342 MB; the disk had 801 MB free and a build on it would have gone under the floor of 600). The link is hidden from git status by one line (/dist) in .git/info/exclude, a file git does not track.
- Take: perform's three lines, each RC 0 (12:08:31 to 12:10:01 PM). The third says: "kept take: THE SAME: 41152 ticks, sum 620e0983a1a3562d0fc39b3e3b2213f7c877f9fe23e004ca57c265b1a0b31700". The file out/work/takes/whole.take.json reads sha256 8c73f1fa9c81d108f01e2d785d8cc792dff45402f3cd54c5bac508f222313322.
- Afterwards tools/seq.mjs was put back by git checkout (1:29 PM); git status shows nothing.

## The runs
Tools' runner prev06-sweep.py as it stands but for one change: its root and tree come from the caller. Each run's folder lay on the memory disk by a link; nothing was removed; each run's PNGs were moved to /dev/shm/prev06-moved/ once its keep file was counted.

| run | take frames | drawn | began | done | page open s | take s | first frame s | the others, mean s | draw s | keep file bytes | counted |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 18056 to 18848 | 100 | 12:10:19 PM | 12:39:13 PM | 2.314 | 50.613 | 48.8 | 16.25 | 1657.65 | 11313068 | 100 |
| 1 | 18856 to 19648 | 100 | 12:39:13 PM | 1:06:07 PM | 4.643 | 26.195 | 71.5 | 14.98 | 1554.28 | 10126300 | 100 |
| 2 | 19656 to 20448 | 100 | 1:06:07 PM | 1:23:07 PM | 9.788 | 29.06 | 55.5 | 9.09 | 955.12 | 12541615 | 100 |
| 3 | 20456 to 20568 | 15 | 1:23:07 PM | 1:27:19 PM | 10.631 | 25.574 | 68.1 | 9.52 | 201.34 | 2001927 | 15 |

- The range began 12:10:19 PM and ended 1:27:42 PM (4,643 s by the clock).
- Seconds a frame: 13.87 by the page's own draw times (4,368.4 s for 315 frames); 14.74 by the clock, the four browser starts and encodes counted in.
- Runs repeated: none. Closed browsers: none. Tries: one a run.
- Free disk: 750 MB at the start, 715 MB after the last run, 688 MB after the range file, 662 MB after the copy for the mail. Floor 600. Memory disk 3,358 MB free at the end.
- No frame beyond the take was drawn: the range ends at the take's end (index 20576 is no frame of the take), so the runner ran with its word "noextra".

## The range file
- r7-s1.mp4: 28,349,548 bytes (27.04 MB of 1,048,576 bytes; 28.35 MB of 1,000,000), sha256 10405b997c1b4c1d34f60fcd273c133573ba3de4fbc4224c49365e45f4ea6e65.
- ffprobe: h264, yuv420p, 960 by 540, 30/1 frames a second, 2520 frames read (= (41152 - 36112) / 2), duration 84.000000 s, one stream (video), no sound.
- Made by the runner from the keep files' own numbers through a pipe: libx264, -preset medium, -crf 23, -g 30, each drawn frame held 8 video frames. The longest gap between two I frames reads 30 video frames; the encoder sets more of them where the picture changes (158 in all).

## Black and frozen stretches, by code (check.py, raw log check.txt, RC 0)
No picture was opened. The luma of every video frame was read from the range file through a pipe.
- BLACK (mean luma under 20 of 16..235, or over 98% of the picture under 24): 0 drawn frames of 315.
- ONE COLOUR (luma spread under 1.0): 0 of 315.
- FROZEN by the video (mean luma change from the drawn frame before under 0.05): 0 of 315.
- FROZEN by the page (the same pixel sum as the drawn frame before, from the four records): 0 of 315.
- Mean luma: least 30.9, most 129.7. Change between two drawn frames: least 4.770, median 14.520, most 60.599.
- Held frames against their own first: the largest mean luma difference is 2.301, the encoder's loss; the check's line "differ by more than 6" counts single pixels (1,416 held frames have at least one) and proves no fault.
- These thresholds are mine, not the lead's; the numbers by frame are in r7-s1.mp4.check.json on this machine.

## Stand-ins in the range, by unit, as the page's record names them (r7-stand-ins.txt)
- escape: escape.torrents-through-the-side-walls-of-the-hall, 1 piece. Named at every one of the 315 drawn frames, from tick 36112 to tick 41136, with one and the same sum (ca5ed8d6d694...); "left" is empty.
- No other unit is named: none of alligator, spider or any other.
- The opening list of each record (standIns, listOf opening) holds 0 entries.

## Where things lie (nothing is in git but this text)
- Under out/work/creatures/prev06/r7/ on the disk: r7-s1.mp4, keep/ (4 keep files, 35 MB), rec/ (copies of the 4 records), frames-s1.json, seams.json, seam-first-tick36112-index18056.png (a copy of the range's first frame, unopened), runs.log, the four run logs.
- On the memory disk (lost if this machine restarts): /dev/shm/prev06-moved/ (the 315 PNGs, 236 MB), /dev/shm/prev06/dist (the build), /dev/shm/prev06/seq/ (the records).
- The copy for the mail: out/work/creatures/attach/r7-s1.mp4.
