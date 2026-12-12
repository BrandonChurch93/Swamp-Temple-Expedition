# heart.test at preview, main against the joined tree (n4668 point 2, n4681 point 1)

tools_builder, 4:22 PM MT, Dec 12, 2026. MEASURED.

- The joined tree: the mend b7de51dae with agent/walk-heart-cut c82a2f2f2 merged without commit, tree
  1e25a939e18e95e535ac288b38330bcc65b0d716 (0-merge.txt). Its record names commit b7de51dae, dirty true.
- Main: 8f77a8ff6, clean, drawn at 3:53 PM on main's standing build (main-still.txt).
- Each: node tools/still.mjs --scene world --view heart.test --tier preview --width 1280 --height 720, the view's own
  tick and seed, from dist/ built from that tree.
- The count, as the counter prints it (pixels-heart.txt, n4668-pixels.py):
  0 of 921600 pixels differ; the largest step in a channel 0 of 255; the records' pixel sums the same.
- The joined tree's build rc 0, 106 s, started 4:16 PM with 975 MB free, least reached 811 MB; the still rc 0, 113 s.
  The merge was ended after the count (git merge --abort, rc 0): status.txt.
- Before the build, on the deputy's word (n4681): out/work/n4634-stills moved by mv to
  /dev/shm/tools-moved/n4634-stills, 106 files, 115 MB, the sha256 of every file the same before and after
  (moved-n4634-stills.sha256.txt); nothing removed.
- No picture is pushed here: the two stills stand on the builder's disk under out/work/n4668-stills/.
