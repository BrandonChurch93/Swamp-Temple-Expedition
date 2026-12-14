# The escape's torrents: the maker

The made file of the torrents through the side walls of the hall of roots
(`public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`, and the same name under `rough/`)
is made by `make_torrents.py` in this folder from `shapes.json` beside it. No Blender; Python 3 with numpy.

- The lead's ruling: mail 69, point 4 (the deputy's note n4750 of Dec 12, 2026, 5:46 PM MT): "The maker: yes. A maker of
  its own in Python without Blender, build.py untouched". `pipeline/blender/roots/build.py` (`build_torrents`) is not
  touched and is not run for this file any more; no other made file is written by this maker.
- Command, from the root of the repo: `python3 pipeline/escape/torrents/make_torrents.py`
  (`--check`: exit 1 unless the two files and their rows on disk are the bytes it makes; `--to <dir>`: a trial that
  touches nothing of the repo).
- Run twice it gives the same bytes: it uses no clock, no random source and no thread; its noise is whole-number
  hashes of the seed (`shapes.json`, `seed`).
- What it writes beside the two files: in each `models.json` this part's row (triangles, bytes, sha256), the table's
  sum of triangles, the dressing's box, and `stone.torrents` (the maker, its command, the sha256 of the maker and of
  the shapes, the lips read from the file). The sums of a made file stand in its row.
- By hand after a run: the lips of `config/showcase.json` (`units.escape.build.torrents.lips`), from the lips it
  prints, rounded to a millimetre (`src/scenes/escape/torrents.test.ts` holds them to the file), and `npm run parts`.
- Not wired into the whole build: that is ruled at landing (the same mail).

What the file holds: at each wall one torrent of two thick bodies of water that leave the wall through one lip, each
on its own arc under the earth's pull, with gouts and lumps and smooth normals, and a low ridge of boiling water at
its foot. Every point says by `_FLOW` where it lies down the fall and by `_TINT` how far it is foam (long streaks
down the fall, the edges, the ridge); the blue of `COLOR_0` says how open it lies to the light. One material,
`torrent-water` of `config/look.json`.

Since Dec 13, 2026 (the deputy's note n4807, a blind reader on the bodies alone: "satin cloth or poured cream: smooth,
opaque, sharp outline, no blur"): round each body stand veils, thin shells of the same water a little off its face
(`shapes.json`, `veils`), which the look tears into strands down the fall, and the ridge is torn towards its rim.
What `_FLOW` says changed with them, and the page counts on it (`config/look.json`, `torrent-water`, `tearOverM` 1.0):

- on a body the second number of `_FLOW` is the way down the arc in metres less `wholeBackM` (100 m), so that the
  look's tearing, which grows from 0 m down, leaves the bodies whole;
- on a veil and on the ridge the second number is no length: it is how torn the point is, 0 (whole) to 1 (the row's
  `tear01` in full), set by the maker from the fall from the lip, the veil's edge and its strands.

This bends the sentence on `_FLOW` in `src/world/surfaces.ts` ("two numbers in metres ... the second down the fall
along its own arc"), which is not this unit's file and is not edited: it waits for the lead's ruling.

Since Dec 13, 2026, 6:18 PM MT (the lead's rulings DD3 and II2, the deputy's notes n4837 and n4843: "The _FLOW
sentence in src/world/surfaces.ts stays word for word and _FLOW keeps its one meaning everywhere. The 'how torn, 0 to
1' number gets its own name and its own sentence beside it"), the two points above no longer hold:

- `_FLOW` is two numbers in metres on every point, the first across the fall and the second down it along the body's
  own arc from the lip (a veil has its body's; the ridge runs on from the foot). `wholeBackM` is not read any more.
- `_TORN` is a new attribute, one number a point (a float), no length: how torn the water is at the point, 0 (whole)
  to 1 (the row's `tear01` in full). A body is 0 everywhere; a veil and the ridge carry the number the maker set
  before (from the fall from the lip, the veil's edge and its strands), eased as the look eased it before
  (s * s * (3 - 2 s)), so that the cut at a point is the one of the take before.
- The page reads it by `TORN_ATTRIBUTE` of `src/world/surfaces.ts` (`layTornShare`), asked for each mesh by the
  dresser (`src/world/outside.ts`, `dressModel`); a mesh without the name is drawn as before.

MEASURED, this take: 8 attributes on the one mesh where there were 7 (`_TINT`, `_FLOW`, `_TORN`, `POSITION`,
`NORMAL`, `TEXCOORD_0`, `TANGENT`, `COLOR_0`); 191,220 triangles and 97,560 points as before; 9,321,044 bytes where
there were 8,930,656 (4 bytes a point and 148 of the file's own table of contents), under the hosted limit of
10,485,760 by 1,164,716; the smaller set 62,220 triangles, 32,240 points, 3,069,996 bytes (2,940,892 before).

Since Dec 13, 2026, 6:40 PM MT (the deputy's notes n4840 and n4842, FF2, a fresh blind reader on the take with the
veils, STATED: "rebuild the water as fine material (many small drops, beads and blurred streaks with soft edges and
spray, in translucent amber with bright glints) in place of the flat outlined flakes"; and "froth and splash at the
feet in place of the smooth mounds"). The lips and the heights are as they were. What changed (`shapes.json`):

- No veil is built (`veilsMade`: none; the veils' rows are kept for the record).
- The fine water (`spray`): beside the bodies of each torrent, small closed drops of eight faces, each on its own
  throw under the earth's pull: out of the lip a little faster or slower than the bodies, some thrown up or aside
  (`fall`), and up and out from where the bodies come down (`splash`). A drop is drawn as a streak as long as it
  flies in `blurS` seconds, or as a bead. 5,596 and 5,634 of them at the two sides in the full set (1,863 and 1,885
  in the smaller). Counted from the seed by numpy's `RandomState`: the same on every run.
- The bodies are frayed (`fray`): `_TORN` over 0 along a body's two edges, in threads; its middle is whole. So the
  sentence above "a body is 0 everywhere" holds of a body's middle only.
- The ridge is lower (0.26 m where it was 0.38) and carries froth (`frothM`): round heads of foam with folds between.
- The look (`config/look.json`, `torrent-water`): `tearM` 0.6 and 0.012 (a gap is a thread), `tearFoam01` 0.3.

MEASURED, this take: 161,108 triangles and 103,732 points (191,220 and 97,560 before); 9,404,092 bytes (9,321,044
before), under the hosted limit of 10,485,760 by 1,081,668; the smaller set 53,500 triangles, 34,664 points,
3,139,888 bytes. 8 attributes, one mesh, one material, as before.

Since Dec 13, 2026, 7:20 PM MT, on the line `agent/escape-water-rr4`, cut from main (the lead's EEE2 and GGG3, the
deputy's notes n4883, n4888 and n4906, STATED: "RR4(a) with what main has, the shapes only (strap, edge, mound, drops
and threads as meshed geometry)"; "it stops itself at 10,000,000; the limit 10,485,760 stays word for word"; "Parts
list and layout untouched; added tests only"). What stands above of `_TORN`, of the look's tear and of `npm run parts`
does not hold on this line: main's surfaces read no `_TORN`, so the file carries none (`tornWritten` false), and
what the tear carried is in the shape itself:

- a body may run out toward a point at its foot (`endAt01`, `endFrom01` of a jet), so that no flat strap stands to
  the floor, and its two edges are pushed out and drawn in along the fall (`rag`): no hem;
- beside and through the bodies fly closed tubes that end in a point at both ends, each on a throw of its own
  (`strands`: thick tongues, short threads, and a crown thrown up where the bodies come down);
- where the bodies come down lie many small lumps of froth (`froth`) over the ridge, in place of one smooth mound;
- the fine drops of the take before stay (`spray`), fewer of them.

The lips are main's own, to the point: each side's `lip` in the shapes is the box of
`units.escape.build.torrents.lips` as main's `config/showcase.json` has it, and the maker lays the points in the
wall's face into it. No height changed; the config, the layout, the look, the parts list and every test stand as on
main (one test file added: `src/scenes/escape/torrents-shapes.test.ts`).

The maker stops itself: with `mostBytes` in the shapes (10,000,000) it makes both files in memory first and, if
either is larger, prints the figure, writes nothing and ends with 2. MEASURED once, on a first make with more of
everything: it stopped at 13,683,444 bytes and wrote nothing.

MEASURED, this take: the full set 157,792 triangles, 96,462 points, 8,454,856 bytes, sha256
`16e60dcba592a25941ee82e5858ba69f155385e2c6da5cd3cdd7006de4c84865` (main's file before it: 157,504 triangles,
9,612,472 bytes), under the hosted limit of 10,485,760 by 2,030,904; the smaller set 41,912 triangles, 26,966 points,
2,338,564 bytes, sha256 `6b88cf6590298c087597d0c057f7d74b64ac41855f04f7b2da4393312f0df11d`. Run twice into two
empty folders (`--to`) it gave these sums both times, and `--check` reads the files on disk as its own. Strands
1,437, lumps 947, drops 6,184 in the full set (482, 316 and 2,083 in the smaller). The lips read from the file: left
y 2.48 to 2.993, z -19.05 to -17.546; right y 2.483 to 2.992, z -18.562 to -17.55; top 2.993 m; nearest to the way
0.45 m. The maker's sha256 `2563bfc4c78373c38e6118f0407d18203f158aeb49c4828c95b6f7a09bc651d9`, the shapes'
`6eea9a8766c8437aee0dc75edee853a99fc0e863b108377552b94abbfd9887eb`; both stand in `stone.torrents` of each `models.json`.
Seen by the builder alone in rough draws, not judged.
