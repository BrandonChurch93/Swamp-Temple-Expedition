# The torrents' part: hand-over to hero (n4345, point 2)

Dec 11, 2026, Mountain Time. Builder of the room waters. Facts read at main 4bf39c647.

## The part

- Row `escape.torrents-through-the-side-walls-of-the-hall` in `src/scenes/escape/parts.json`; the register
  (`parts/PARTS.json`) reads it `stand-in`, method "Rooms that break", made of: by "stand-in", no script.
- Its files by the register: `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`,
  `public/models/escape/made/models.json`, `src/scenes/escape/draw.ts`, `src/scenes/escape/made.ts`,
  `src/scenes/escape/torrents.ts` (106 lines).
- Its test: `src/scenes/escape/torrents.test.ts` (383 lines, in the deputy's quick list). The made file is held by
  `src/scenes/escape/made.test.ts`.
- Its numbers: `config/showcase.json`, `units.escape.build.torrents` (one key, each number with its note): the
  lips of both walls (MEASURED from the made file), `pullMps2`, `fall` (surface `torrent-water`, speedMps 2.95,
  scatterMps 0.1, perSecond 640, lifeS 0.8, sizeM 0.015), `spray` (surface `foam`, upMps 3.6, scatterMps 0.1,
  perSecond 850, lifeS 0.6, sizeM 0.012, halfWidthM 0.2).

## What stands in today

The made file: at each side wall a ribbed tan sheet with hanging strands, from the lip to the water; it carries
the flag of a stand-in (the still's record: "1 a made file that carries the flag of a stand-in"). Beside it,
since batch 127, four sources of water that flies (src/core/draw.ts, Particles), handed under the same part by
`torrentSources` in torrents.ts: a fall from each lip and a spray where each fall meets the water; tuned in
batch 145. Where the water has reached a lip that lip hands no source. The particles are small squares: their
shape is the engine's, their tone the look's (n4306).

## What a built torrent must be against S13

S13 (`references/approved/Swamp Temple Expedition - SR3 13 Escape Inside - 2720x1530.png`), by eye: through each
side wall, 2.5 to 3 m up, a thick mass of brown-tan water bursts into the hall and arcs down, torn and streaked
by its speed, never a smooth sheet and never strands; it is cream where it churns and white only in small
glints; at its foot a wide churn of pale tan foam and thrown spray, lit warm from the door. Roots hang before it.

## Branches that hold tried work

- `agent/roomwater-torrents-source` 5eb0b89ef: the four sources. Landed (batch 127). Lacks nothing.
- `agent/roomwater-torrents-spray` 5bb09fc38: the numbers of the fall and the spray. Landed (batch 145).
- `agent/roomwater-torrents-row` 2775825b6, on the old main c7636729f, never landed: the row turned to built by
  the command alone (`node tools/parts.mjs`). It lacks the lead's yes (ASK 28 A, n4161: the row stays a stand-in)
  and it is red: the command says "hash relabel … each of its 5 file(s) stands at the sum kept of its stand-in";
  src/scenes/escape/made.test.ts line 424 and escape.test.ts line 287 fail. Detail: this branch at 4eca7a783,
  `roomwater-play/row/README.md`.
- `agent/scenes-far-torrents` 59821ed91 is not mine: scenes far's take 48 of the made file ("a scratch take, not
  offered"). What it lacks is theirs to say.
- Not built: the spray's tan (n4314; the lead's yes to ASK 54: "Yes if the case stays as strict: one named
  colour, the same tolerance, the new case shown red once on the old white, a record line on why by S13").
  `spray.surface` "foam" to "torrent-water". The edit, dry-checked against main 03d3dd398 (every old text found
  once), is `spray-tan.py` beside this file: `python3 spray-tan.py test` (the case; commit; run red on the old
  white; keep the raw), then `python3 spray-tan.py config` (green). Old lines of torrents.test.ts: line 172
  `expect(mine(drawOf(first)).map((p) => p.surface)).toEqual(['torrent-water', FOAM, 'torrent-water', FOAM]);`
  and line 378 `expect(t.spray.surface).toBe(FOAM);`. The record line by S13: at the foot of each fall S13 shows
  a churn of pale tan to cream foam, the fall's brown made lighter, white only in small glints.

## What stays mine

- `config/look.json`, `water.risen`: the flood's sheet, and in it the feet's foam (foamFootM, foamFoot01,
  foamStretch, foamCover01 and the rest).
- `tests/world/risen-water.test.ts`.

## What hero must not touch while agent/roomwater-feet-foam (1ed938643) is open

- The two files above.
- What places the feet. The sheet lays foam round each source of particles that is born at the water's line in
  the hall (src/world/pool.ts, feetOf: the middle of the source's box and half its longer side). So: the lips,
  `pullMps2`, `fall.speedMps`, `fall.lifeS` (they set where a fall lands), `spray.halfWidthM`, and the spray
  being a source born at the water's line. Two cases of risen-water.test.ts hold two feet in the hall at the
  judged state, and the new one holds them up the run of the camera of escape.test. A fall that lands elsewhere
  moves the foam on the sheet: that is what made the near sheet one even tone after batch 145.
