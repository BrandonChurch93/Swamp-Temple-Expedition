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
