# n4183 / n4188: Preview 06, hands' ranges 4 and 3a, the text records (MEASURED)

No frame and no video is here; the mp4s, the keep files and the moved PNGs stay on the machine (n4203).

| range | ticks | file on the machine | sha256 | bytes | frames by ffprobe | duration | drawn | runs | repeated |
|---|---|---|---|---|---|---|---|---|---|
| 4 | 20880 to 24848 | `out/work/prev06/r4/r4-s1.mp4` | `84274155ce52693533e31a30a1f1cda20cd22c0f1e4c767b8a69c8329e2354f8` | 21,694,762 | 1984 | 66.133 s | 12:09:26 to 12:57:28 PM MT | 3 | 0 |
| 3a | 15424 to 18160 | `out/work/prev06/r3a/r3a-s1.mp4` | `078e1f55d4ff09d9ae396cd395cf8d36475eb8622a3611370579b7af56a7ce20` | 14,853,840 | 1368 | 45.600 s | 12:57:41 PM to 1:24:53 PM MT | 2 | 0 |

- Tree `609b3e776`, clean, with tools' `prev-scratch-3.diff` uncommitted on `tools/seq.mjs` (patched file sha256
  `2a7dc051629455e572d1704289748e060f8b689f45834a4efec0744949ca479b`), put back by `git checkout` at 1:25 PM MT.
- The take, by perform's three lines (`take.log`, `take-3-take.raw`): rc 0, "kept take: THE SAME: 41152 ticks, sum
  620e0983a1a3562d0fc39b3e3b2213f7c877f9fe23e004ca57c265b1a0b31700".
- Sweep 1 alone: rough tier, 960 by 540, every 16th tick drawn, each drawn frame held 8 video frames, 30 a second, no
  sound, nothing drawn on a frame. The runner is tools' `prev06-sweep.py` (range 4) and a copy with one line changed
  so that a range's name is text (`prev06-sweep-named.py.txt`, range 3a). Each range drew one frame more at its end
  (the neighbour's first, tools' default), kept aside as a PNG and in no video.
- Checks by code (`prevcheck.py.txt`; `r4/checks-r4.json`, `r3a/checks-r3a.json`): no two neighbouring drawn frames
  with the same pixel sum; mean luma of a drawn frame 47.9 to 135.1 (range 4) and 51.6 to 138.4 (range 3a), black
  being 16; none under 20. No picture was opened.
- Stand-ins the page's records name (`r4/*-record.json`, `r3a/*-record.json`): none. `standIns` is empty and
  `standInTake` false in all five; `standInsOfDraw` reads parts 0, pieces 0 at the first frame of each run and does
  not change.
- Seconds a drawn frame in the page: 10.73 (range 4), 8.78 (range 3a). Least free disk 1,265 MB.
- Nothing was deleted: the PNGs were moved to `/dev/shm/prev06-moved/`; the old take files were copied to
  `out/work/hands/n4183/takes-before/` before the three lines wrote them again.
