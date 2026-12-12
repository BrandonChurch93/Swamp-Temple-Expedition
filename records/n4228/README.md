# Unit escape, round 1: the first evidence (notes n4228, n4236, n4255, n4256, n4271, n4279)

Written by far (the agent scenes_far_builder) at 8:52 PM MT, Dec 11, 2026. Nothing here is scored by me and nothing is called finished: the deputy looks and scores.

## 1. The two film stills (MEASURED)

Tree: out/work/wt-far2, detached at main 4ab7a43efa3c17d7ded96ecf9317945920fe3bd1, clean (one untracked node_modules link), by `npm run still` (script `evid.sh`). The preset escape at tick 900, the config's seed, no inputs.

| still | size by the PNG header | tier | bytes | sha256 | started | ended | seconds to draw | RC |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| escape.test.png (beside S13) | 2720x1530 | film, 16 samples | 5,207,300 | d9e76c0be1d45f8d1c8aeb60f1d7760085bb89de16b12fab5cdb57f1085a0301 | 7:24:55 PM MT | 8:06:22 PM MT | 2479.12 | 0 |
| escape.walker.png (the walker's still) | 2720x1530 | film, 16 samples | 4,722,285 | 7460c6c7bb7d22c62666b87f943658061f784e4366edc4224c200175fa530f09 | 8:06:30 PM MT | 8:48:12 PM MT | 2495.93 | 0 |

Records beside them: escape.test.json (56,400 bytes), escape.walker.json (57,204 bytes); copies in this folder. The tool's own line: escape.test names 316 built models of 313 parts, 12 built sheets, 1 stand-in piece of 1 part (the torrents' made file, which carries the flag); escape.walker 323 built models of 320 parts, 12 sheets, the same 1 stand-in piece.

Copies for the mail: out/work/mail/attach-n4236/ (git-ignored), compared byte for byte with cmp.

## 2. The standins view of the same frames (MEASURED by code, `flagged.py`, print `flagged.json`; no picture opened)

Same tree, same head, `--diagnostic standins`, 2720x1530, 1 sample. Each picture holds four colours and no other; the flagged colour is the mark [255, 31, 140] (MARK_STANDIN of src/core/standins.ts).

| view | bytes | sha256 | flagged pixels | of 4,161,600 |
| --- | --- | --- | --- | --- |
| escape.test | 52,077 | 2688e198f84d674708d7f3cea11ce430bcd4a665d6d97c96c97e7bf34416f5b5 | 1,350,466 | 32.45 percent |
| escape.walker | 53,392 | f7daa34b39ea060f44a68147cafbf4284f8c6d648ad1c146834cee18ec15a5f9 | 2,052,493 | 49.32 percent |

The flagged part is escape.torrents-through-the-side-walls-of-the-hall. The line of words of roots.murals.order, a stand-in by its row, is not among the flagged things of the record (it is a thing of kind words): it shows in escape.test (section 5) and is counted by neither number.

## 3. The 15 patches of escape.test against S13 (MEASURED by `npm run measure`, `patches-escape.test.json`)

Light: mean difference -0.03911, mean unsigned difference 0.0934; spread 0.2222 ours, 0.48368 S13. Colour: mean distance 60.95, largest 168.48. Before (my half-size trial, 7:27 PM MT, same head): colour mean 62.1, largest 167.87; light spread 0.22335.

| patch | across | down | light ours | light S13 | difference | colour distance |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.1 | 0.1667 | 0.048 | 0.008 | +0.040 | 52.0 |
| 2 | 0.3 | 0.1667 | 0.062 | 0.056 | +0.006 | 5.5 |
| 3 | 0.5 | 0.1667 | 0.116 | 0.492 | -0.375 | 158.3 |
| 4 | 0.7 | 0.1667 | 0.054 | 0.072 | -0.018 | 26.8 |
| 5 | 0.9 | 0.1667 | 0.151 | 0.182 | -0.031 | 7.7 |
| 6 | 0.1 | 0.5 | 0.020 | 0.018 | +0.002 | 7.1 |
| 7 | 0.3 | 0.5 | 0.161 | 0.154 | +0.007 | 22.7 |
| 8 | 0.5 | 0.5 | 0.177 | 0.100 | +0.078 | 42.9 |
| 9 | 0.7 | 0.5 | 0.231 | 0.130 | +0.101 | 49.2 |
| 10 | 0.9 | 0.5 | 0.051 | 0.234 | -0.183 | 138.1 |
| 11 | 0.1 | 0.8333 | 0.042 | 0.020 | +0.022 | 31.9 |
| 12 | 0.3 | 0.8333 | 0.229 | 0.252 | -0.022 | 17.6 |
| 13 | 0.5 | 0.8333 | 0.009 | 0.187 | -0.178 | 168.5 |
| 14 | 0.7 | 0.8333 | 0.170 | 0.356 | -0.186 | 79.9 |
| 15 | 0.9 | 0.8333 | 0.176 | 0.024 | +0.152 | 106.0 |

The four farthest: 13 (bottom centre: ours near black, S13 lit water), 3 (top centre: S13 has the bright hole in the roof, ours a dark ceiling), 10 (right middle), 15 (bottom right).

## 4. What I see in my own two stills (SEEN by me, unscored; the list of ten of 7:43 PM MT stands)

- Torrents: tall fans of pale hair-like strands from the frame's top to the floor on both sides; S13 has thick brown arcs thrown from the wall with a torn white crest. Mine (item 2 of the list; the deputy's yes in n4256).
- The roof: whole and dark; no bright break, no warm shaft. The only pale shaft stands at the far doorway.
- The walker's still shows the hall's floor dry in the middle: flagstones, no sheet of water to be seen from eye height. In escape.test the sheet stands at the camera's height and mirrors the torrents. Room waters' and look's to read; named here, not mended by me.
- Pale flat squares on the left wall and right of the middle (engine's particles kind).
- The letters "1 unc" at the top right of escape.test (section 5). In the walker's still the right torrent stands before that place and no letter shows.
- No block in the air.

## 5. The white letters (n4256 point 5, n4271 point 1; MEASURED by code, `n4271-words.py`)

They are my own unit roots' named stand-in, roots.murals.order: src/scenes/roots/draw.ts lines 103 to 104.

- Why it draws at every later state: line 103 asks only the slot's mark `lit`; src/scenes/roots/system.ts keeps the mark from the lighting on (lines 63 to 66; line 80: a set-back leaves the murals lit), so the presets roots.rears and escape carry it.
- Why it falls into these frames: S07, S08 and S13 share one camera in world/layout.json (p [0.075, 0.275, -15.086], look_at [-0.107, 1.506, -19.928], vfov 58.84), about 1 m from the stop at the murals [0.8, 0, -16]. The line stands at [2.182, 2.063, -16.413], 1.5 m from the eyes at that stop toward the murals, 1.648 m long (the print of lit.test.ts in out/work/n4118/n4198-quick.raw.log, line 668), turned to the camera. In that camera its start falls at 0.743 of the half width right of the middle and 0.947 of the half height up: inside, at the top right. Its middle (1.304, 1.534) and its end (2.677, 2.967) fall outside. In the walker's camera (eye height, looking straight ahead; the fov of 70 taken as the angle down the frame, which is my reading) the start falls at 0.714 right, 0.301 up.
- The mend planned (taken by n4279): branch agent/scenes-far-order-state from main; the line is drawn only in the table's state in which the act that lights is done (roots.murals, read from the table's row). lit.test.ts by additions, red first. To be named in the first line of the hand-in: lit.test.ts line 165, "goes down with the hall, as its things do", will then prove a draw no walk reaches.

## 6. The blocks (n4256 point 3)

- MEASURED: world/layout.json holds one solid "Falling blocks in the hall" (centre [-0.3, 3.25, -21.75], size [0.6, 0.5, 0.5], travel [0, -6.5, 0]; its note: "Three in the air in picture 13, 0.4 to 0.6 m each"). The bake holds one made file for it. So two or three in the air: at no tick.
- STATED by the code (src/scenes/escape/draw.ts line 51; system.ts, travelBy and begun): from the escape's first state the block stands in the hole of the roof until its fall is set off, and the fall is set off by an act of the table when the walker comes into the hall on the way out; the whole fall takes units.escape.build.blockFallSeconds, 1.2 s, 72 ticks at 60 a second.
- At today's tick (preset escape, tick 900, no inputs): 0 in the air. The block stands in the hole; by my projection earlier this turn its box falls at 0.93 to 1.02 of the half height up, at the frame's top edge. With no inputs no later tick of the preset sets the fall off.
- With a take: in the air for 72 ticks after the set-off, halfway at tick 36.
- Three in the air needs a mend of mine (three blocks with lags), which may change what a test proves: it would wait for the lead's ruling.

## 7. The clip (n4255, n4256 point 6, n4271 point 2)

Not made: n4271 stops it until the deputy names the tool's head; n4279: "the clip is drawn on a machine with room". Counted: 240 frames (8 s at 30), 1280x720, preview tier, about 385 MB of frames. My tree stands on the root disk (/dev/root), 595 MB free at the end of this turn's runs; the memory disk /dev/shm has 3,686 MB free.

## 8. The slow set, my share (n4279; MEASURED)

src/scenes/escape/gap-sideways.test.ts on main 1b125ef1ca804380a289b3843fae7ceb5c48f118, out/work/wt-far2 detached there, tree clean before and after. It writes no built site, no picture and no frame (by node alone): 0 MB; free 595 MB before and after.

| file | exit code | passed | failed | skipped | seconds |
| --- | --- | --- | --- | --- | --- |
| src/scenes/escape/gap-sideways.test.ts | 0 | 4 | 0 | 0 | 47.68 by vitest (tests 42.53), 49 by the clock |

Started 8:48:31 PM MT, ended 8:49:20 PM MT. Raws: slow/gap-sideways.head, .end, .raw.log in this folder.

A slip of mine, named: my low line before that run carried "8:50 PM MT" in its head, written without a read of the clock; the run started at 8:48:31 PM MT by the log.

## 9. Order from here (n4284)

The mend of the line of the order; then the heart, the idol first; the torrents' arc (n4256 point 1) after the heart's first pair unless the deputy says otherwise.
