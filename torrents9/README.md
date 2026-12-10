# The torrents in the stand-ins view, before and after the flag (n3658 / n3659, point (c))

Written 9:30 PM MT, Dec 9, by far. Every number below is MEASURED by `torrents-measure.py` (its whole print: `measure.txt`); no still was opened as a picture, none is marked, cropped or scaled.

- The view: `escape.test` (the camera of S13, the preset "escape" at tick 900), tier rough, 2720x1530, one machine, one command for both sides (`torrents-stills.sh`; its prints: `A.out`, `B.out`).
- Before (A): main 8b2bb151cc555c09a03beaac000cc0c3da27921d. After (B): agent/scenes-far-flag d35e6bca9fc9a70ef19def275b2a0bca82698b58. Main is an ancestor of the flag's head. The 16 commits between (set right after the first writing, which called all 16 flags): engine's mend `057efa0db` (a built model may carry the stand-in flag, and the standins view marks it; not on main), fourteen of far's (the nine flags, their check lines and cases) and one merge of main. So the before side holds neither the mend nor any flag.
- The judged view (plain): the two files are the same byte for byte: 6,325,421 B each, 0 bytes differ, sha256 76d44b56ae8f9937b2ff3df5d4ec392627f5e990b918f29bb53f2382f97b0b9f. Kept here once, as `escape.test.plain.png`.
- The ids view: the same file on both sides. The colour of `escape.torrents-through-the-side-walls-of-the-hall` lies on 1,256,874 px of 4,161,600.
- The stand-ins view: before, the mark lies on 0 of those px (all 1,256,874 are the grey 77,77,77); after, on all 1,256,874 (255,31,140). Mark px in the frame: 1,010,204 before, 2,267,078 after; gained 1,256,874, lost 0. No px off the torrents' px differs.
- One thing the records show: the list `standIns` of the record names the torrents on neither side (15 names before, 23 after). Read in `tools/lib/capture.mjs` (lines 104, 114, 154 to 163): the record takes that list as the page opens, not at the view's tick. Not tried by a run; not changed.
- Free disk: 1,447 MB before the after side, 1,422 MB before the before side; least 1,410 MB.
