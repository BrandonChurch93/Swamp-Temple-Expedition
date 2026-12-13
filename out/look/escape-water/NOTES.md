# Escape water: notes (builder: causeway_water_builder_two)

Times in Mountain Time. Short, pushed with each step. MEASURED / BELIEVED said of each claim.

## The task (deputy's note n4728, Dec 12, 5:26 PM; the lead's mail 66, point 3)

The Escape's cascades, spray, ridge and pool, reader's point 2c: "round 3's colour mix and turbulence with main's
unbroken softness; no holes, no hard facets, no cloth; lower and brown, with foam and blur; the pool a rushing wet
floor, not a mirror." It touches no light, haze or air (the escape light builder holds them); no other unit's
files; shared files asked line by line.

- Start head: `agent/escape-build` b1ed019d6 (round 3). My branches: `agent/escape-water` (code),
  `agent/escape-water-report` (this one).
- Judged view: `escape.test`, preview, 1280x720, tick 900 (the view's own), seed 1936, beside
  `references/approved/Swamp Temple Expedition - SR3 13 Escape Inside - 2720x1530.png`.
- Hand-in: single stills (my head and round 3's), preview, unmarked, neutral names with no round number and no
  scene code, the key to the deputy alone; the deputy packs the panel.
- The Causeway standby ended with n4728; my notes of it are beside this file (`causeway-standby-notes-dec12.md`).

## Done

- 5:26 PM: fetched b1ed019d6; branch `agent/escape-water` made at it and pushed (no commit of mine yet).
- 5:27 PM: `npm run build` exit 0 (3.8 s); room before: work disk 10,698 MB, memory disk 3,979 MB (MEASURED).
- 5:27 to 5:30 PM: first still of b1ed019d6: `escape.test`, preview, 1280x720, tick 900 (the state's own),
  168.0 s to draw, sha256 d8881f1687ddc0619d2de3c8849700144d2a9b1516c77d1c2809982f84370298 (PNG, MEASURED). The
  tool says "STAND-IN in part: ... 1 stand-in piece of 1 part". A JPG 92 copy is in `work/`.
- My eye beside S13 (not a score): the cascades are two tall cream shells of shards from the top corners; S13's
  are brown, low (from about mid-height), frothing, blurred; the pool is a mirror with cream reflections; S13's
  floor is wet flagstones with running foam.

- 5:31 PM: note n4737 with the escape light builder's handover (three parts) read whole; `kit/sheets/escape.md`
  read whole (1,024 lines); the light builder's round-3 paper read whole.
- READ (not run): cascades and ridge = one made file `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`
  (157,504 triangles, 9,612,472 bytes; rough set 52,708 and 3,287,428), surface row `torrent-water` of
  `config/look.json`; the shards = the hard `discard` of TEAR in `src/world/surfaces.ts` (row keys tear01 0.5 ...);
  flying water = `src/scenes/escape/torrents.ts`, numbers in `config/showcase.json` `units.escape.build.torrents`,
  drawn by `src/world/flying.ts` (round by the row's puffSoft01); pool = `water.risen` of `config/look.json`
  (`src/world/pool.ts`). Caps: 512 particles a source, 2,048 a list (`src/core/draw.ts`); the eight sources stand
  at about 2,046 now, so only size, speed and life can move, not the count.
- MEASURED from the made file by code: box x -2.7..2.7, y 0..2.993, z -20.57..-15.86; area 146.6 m2, of which
  86.0 m2 under y 0.4 (mean _TINT 0.65) and 19.5 m2 over y 2 (mean _TINT 0.11): the falls' bodies are hardly
  marked as foam, yet draw cream: the row's colour [0.29, 0.2, 0.11] is linear (about 148, 124, 92 of 255 on
  screen) and the hall's light lifts it.
- The camera (layout): y 0.275, 8 cm over the water's top (y 0.197 at tick 900); lips at x +-2.7, y 2.48..2.99,
  z -19.05..-17.55 stand in the frame's top corners (BELIEVED from the camera's numbers: half the view is 45
  degrees wide, the lips lie 35 to 48 degrees off its middle and 16 to 23 degrees over it).
- 5:35 PM: plan sent to the deputy (1,497 characters): 1 tear01 to 0; 2 a new made file (lumpy jets, a boiling
  ridge), bends named: own maker (Python, numpy) and the ask whether the lips may stand 0.9 to 1.6 m up against
  the layout's "2.5 to 3 m up"; 3 water.risen numbers; 4 the flying water's sizes. No draw until the deputy's word.

## Next

1. On the deputy's word: steps 1, 4, 3 as numbers (rough trials, then one preview), each a commit; then the mesh.
2. Meanwhile, no draw: write the maker (parametric lips), read `made.test.ts`, `torrents-top.test.ts`,
   `risen-water.test.ts` for what holds the file and the rows.
