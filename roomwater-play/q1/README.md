# Quality round 1 of escape: the waters (room_waters_builder)

On the deputy's note n4231 of Dec 11, 2026, 7:07 PM MT. Written 7:27 PM MT. Nothing here scores anything and nothing here closes a fault.

## What was read and drawn

- Main `13767c9c23b972231e8baeab2f16a6e06af99ab8`, a clean tree, built by `npm run build -- --mode working` (RC 0, 703 files). MEASURED.
- The sheet of escape (`kit/sheets/escape.md`), `kit/03-METHOD.md` (Water; Rooms that break), `kit/04-LOOK.md` line 52. The scene by code: `src/scenes/escape/draw.ts`, `torrents.ts`, `system.ts` (`waterOf`), `src/core/draw.ts` (`Particles`, `builtWaterOf`), `src/core/particles.ts`, `src/world/pool.ts`, `src/world/flying.ts`, `config/look.json` (`water`, `surfaces.byName.torrent-water`), `config/showcase.json` (`units.escape.build.torrents`, `views.escape.walker`, `views.escape.test`).
- Two trial draws on my machine, unmarked, preview tier (4 samples), 1280x720, each by `npm run still -- --scene world --view <view> --tier preview --width 1280 --height 720`:
  - `escape.walker` (the preset escape at tick 900): 169.24 s to draw, sha256 `33e5e194453294e6fa95b4a9d573ebc7ce45fb3e7d7775eecd38df49a1aaebbb`. Its record says: 323 built models of 320 parts, 12 built sheets of water, 1 stand-in piece of 1 part (a made file that carries the flag of a stand-in: the torrents' row).
  - `escape.test` (the same state, the camera of S13, 0.275 m over the floor): 160.82 s, sha256 `5f9b01719198707f385aa0bb21987b46e061c3dd9f10a1209e7ece864ab1023a`.
- Each was opened beside S13 (`references/approved/... SR3 13 Escape Inside - 2720x1530.png`), side by side, unmarked; S14 (`references/approved/... SR3 14 Escape Outside - 2720x1530.png`) was opened alone, made smaller. No picture of a planning-era folder was opened.
- The files are on my machine under `/home/user/workspace/escape-record/out/work/q1/t1/` (git-ignored): `escape.walker.preview.png`, `escape.test.preview.png`, their records, `walker-beside-S13.png`, `test-beside-S13.png`, `S14-small.png`. Free on the work disk after them: 2,302 MB. MEASURED.

## What the scene hands, by code (MEASURED, a scratch measure, `out/work/q1/measure-900.test.ts`)

- The rising water is ONE flat rectangle, 13.9 m by 51.2 m, centred at x -1.35, z -26.6, over every room at once; its top is the surface of the room the walker is in (heart -1.2, flooded -0.8, hall 0.5, log run 0.5 at each room's first state). It has no flow, no foam, no edge of its own: a built sheet by `builtWaterOf` carries its outline, its depth and its place, and nothing else.
- The rises: heart 0.093 m/s, flooded room 0.0071 m/s, hall 0.0258 m/s, log run 0.0335 m/s (walker standing).
- At the judged state (the preset escape, tick 900) the sheet stands at y 0.197 in the hall (STATED by the view's note in the config): ankle-deep, where the kit's hall is knee-deep (y 0.5) and rising.
- Four sources of particles, all in the hall of roots, none anywhere else: at each side wall a fall (surface `torrent-water`, squares of 0.08 m, 322 to 358 in the air) and a spray (surface `foam`, squares of 0.05 m, 103 to 104 in the air). The limits of the kind today: 512 in the air a source, 2,048 a list (`src/core/draw.ts`).
- The look draws a source's particles as flat squares, one plain lit tone a surface, hard-edged, each facing the eyes (`src/world/flying.ts`). The row `torrent-water`: colour [0.27, 0.185, 0.11], dark [0.2, 0.14, 0.08], second tint times [1.7, 2.1, 3.0]. `foam`: white.
- The room's water is drawn by the look's pool (`src/world/pool.ts`) with the look file's `water` numbers for every room alike: the hue of `deepColour`, a floor seen through it (`roomSeeIntoM` 0.9, `roomSightOverM` 1.8), two slow swells and small ripples (`roomRippleSlope` 0.2). No number of it knows the escape's water from the flooded room's standing water.

## Mean colour by code, my `escape.walker` still beside S13 (MEASURED; red, green, blue of 255 and luma; shares of the frame, no mark drawn on any picture)

| Window | Mine | S13 |
| --- | --- | --- |
| The whole frame | [100, 85, 63], 86 | [100, 84, 70], 86 |
| The floor, the bottom quarter, middle third | [77, 69, 56], 70 | [144, 121, 101], 124 |
| The left third (x 0 to 0.3, y 0.2 to 0.9) | [103, 82, 54], 84 | [65, 53, 42], 55 |
| The right third (x 0.7 to 1, y 0.2 to 0.9) | [116, 95, 66], 97 | [101, 83, 66], 85 |
| The middle, far end (x 0.4 to 0.6, y 0.3 to 0.6) | [114, 106, 92], 107 | [140, 121, 105], 124 |

The windows are not the same things in the two frames (S13's camera and the walker's differ: S13 is not a target for the camera's height); they are a first number, not a judgement.

## The list: what of the rising water and the torrents stands furthest from S13 and S14, largest first

By my own eye on the two trial stills beside S13 and S14 (a builder's look, not a score), with the code's facts above.

1. The torrents' bodies. Mine: two fans of pale straw-coloured ribbons, hard-edged, each some 3 m wide at the floor, filling both sides of the walker's frame; they read as straw or hair. S13: thick dark-brown water thrown 1 to 2 m out from the wall in an arc, its crest torn white. The body is the made file of far's bake and the look's row `torrent-water`: NO particle kind. The torn crest and rim: NEEDS it.
2. No white water where a torrent lands. Mine: about 104 white squares of 5 cm a side. S13: a boil of foam and thrown water 1 to 1.5 m high and 2 to 3 m wide at each foot, the brightest thing low in the frame (the floor's window: luma 124 against my 70). NEEDS the particle kind.
3. No spray in the air. Mine: clear air and one thin shaft. S13 and the kit (\"one shaft thick with spray\"; \"spray, dust and falling grit fill the hall\"): the whole hall hazed with lit spray, thickest in the shafts and round the torrents. NEEDS the particle kind (large, soft, lit by the shafts).
4. The sheet's colour and how far one sees into it. Mine: clear dark water, the flags of the floor seen through it, pale reflections on it from the low camera. S13 and the kit (\"brown and fast\"; \"The flood water is brown swamp water carrying mud and leaves\"; \"Brown flood water\"): opaque brown. NO particle kind. It lives in the look's pool and the look file's `water` numbers.
5. The sheet does not run. Mine: two slow swells and small ripples, the water of a still room. S13: fast water that runs down the hall toward the way out, with standing waves round the torrents' feet. NO particle kind (ripples from the tick and the seed, with a way and a speed).
6. No foam on the sheet. S13: streaks and patches of foam ride the flow from each torrent's foot. NO particle kind where it is drawn in the sheet (as the swamp's scum and weed are); thrown foam is line 2.
7. The sheet's edge against the walls, the roots and the door. Mine: a clean cut line. S13 and the kit (\"ripples or scum sit at every waterline the walker comes close to\"; \"A wet band darkens stone and wood just above the line\"): froth and a wet band at every edge. NO particle kind.
8. The particles as they are drawn today: flat hard squares of 5 and 8 cm in one tone; in `escape.test` they show as squares, in `escape.walker` as white specks like snow. NEEDS the particle kind (round, soft, of many sizes, lit).
9. The rise is not seen. At the judged state the sheet is ankle-deep (y 0.197) and climbs 0.026 m a second: no front, no surge down the hall, and the kit's knee-deep hall is not in the still. NO particle kind. The state and its tick are the lead's trial, not mine to move; a surge front on the sheet would be mine.
10. S14, outside: no white water and foam bursting up at the temple's base and no foam on the wave's front. By code no source of particles stands outside the hall (MEASURED). I drew no still of S14's place this round: by eye UNKNOWN. NEEDS the particle kind.

## What I need from engine's particle kind (the three lines of the mail, with their reasons)

- Torrents: about 2,000 in the air a side (the limit today is 512 a source and 2,048 a list; I ask for 4,096 a source and 16,384 a list), each round and soft-edged, 0.15 m at the lip growing to 0.6 m at the foot (a size at birth and a size at death), drawn so that they close into one opaque body (sorted far to near, or a blend that needs no order), lit by the room's own light with the look's row for the tone (brown, paler with age), dying at the sheet's top (`floorYM`) with a fade over the last tenth of the life, never a pop.
- Spray: 500 to 1,000 a foot and as many again in the shafts, 0.3 m growing to 1.2 m, thin (each hides 5 to 20 in 100 of what is behind it), bright where a shaft of the room crosses it and dim elsewhere, slowed by the air (a drag: a share of the speed lost a second) so it hangs, dying by fading to nothing over 1 to 2.5 s; and soft where it meets a wall, the floor or the sheet (no hard line where a square cuts a surface).
- Foam: 300 to 600 a foot, flat on the sheet's top (facing up, not the eyes), 0.2 to 0.8 m, white to tan, lit as a wet surface, carried along the sheet by a flow handed in (metres a second, in plan), rising with the sheet as it rises, hidden behind walls, dying by thinning to nothing over 3 to 6 s.

For all three: the same tick gives the same picture alone or after any other tick (as `particlesAt` does today), and each new field has a default that leaves today's four sources drawn as they are.

## What I begin now

Lines 4 to 7 (the sheet's colour, its run, its foam, its edge) on a branch of their own from main `13767c9c2`. They live in `src/world/pool.ts` and `config/look.json` (`water`), which are look's files, and a new key of `config/` waits on the deputy's grant: asked in the mail. Until the grant nothing of `config/` is committed; trial draws are made on my machine with the key in the working tree alone.
