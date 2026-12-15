# Swamp Temple Expedition: the live voice, open points

The record of what the live voice (src/sound/voice.ts, src/sound/live.ts, src/sound/of-walk.ts) leaves open, as it was built on the lead's rulings of Dec 14, 2026 (3:57 PM MT, stage one; 4:34 PM MT, the faces, the bound of voices and stage two; 4:37 PM MT, a cue with no place). No sound was made or heard for it: every word here is about what the code asks, and nothing here says how anything sounds. Listening status: UNKNOWN.

## 1. A08, Insects at the lantern: the kit's row and the sound list differ. OPEN, the lead rules it when Brandon has heard the sounds.

- kit/12-SOUND.md, the beds' table: "| A08 Insects at the lantern | A small swarm circling the glass. On the lantern, outside. Units: `hands`, outside |"
- sound/cues.json, the row of A08, `description`: "A small swarm circling the glass. On the lantern while it is held up, where the insects are: outside, in the hall of roots and in the heart."
- The lead's ruling, point 2: "reading 1, and the kit's row binds. Outside means: the unit of the state the walker stands at, or its room where the row has one, is a unit of A01. Take that from the one list A01 uses, not from a second copy, so that the two cannot drift apart. The words of sound/cues.json about holding the lantern up, the hall of roots and the heart differ from the kit's row: change neither file. The difference goes to the records as an open point; I rule it when Brandon has heard the sounds."
- As built: the bed holds while the walker stands outside by that rule (src/sound/triggers.ts, `isOutside`, from the units of the row A01 of src/sound/beds.ts) and the lantern lights anywhere (src/sound/of-walk.ts, `lightAt`): in the hand, at the belt, found or set down. It does not wait for the lantern to be held up, and it does not hold in the hall of roots or in the heart.
- Neither file was changed.
- The lead, Dec 14, 2026, 4:34 PM MT, point 2: "a sound follows what the picture shows. If A08 is the sound of the insects at the lantern's glass, it follows the swarm itself, by the swarm's own number in the state if there is one" and "If the state has no such number, or A08 is another sound, as built stands for now and the point stays open point 1 of your record." The state the voice is handed holds no number of the swarm (src/walk/REPORT.md: "I find no code outside `src/walk/` that gathers the swarm or lays A08 or L09 at a tick"). So as built stands, and this point stays open.

## 2. The faces of the rooms: the lead's rulings of Dec 14, 2026

What each of a room's six faces is (stone, water or open) is measured from the layout's solids (src/sound/faces.ts); the table is printed by tests/sound/faces.test.ts. Shares are parts in a hundred of the face.

- The lead's ruling of Dec 14, 2026, point 3a: "sum by what the ear meets. Wall, floor and ceiling of stone count as one kind, stone. So the gate's floor and the log run's z- face turn to stone." Built so: a face is what holds its largest sum, and wall, floor and ceiling whose material is stone, or is not named, are summed as stone. Two faces of the layout are another thing by it than their largest single kind alone would say, and no others:
  - gate, floor: stone. Water 34.6, floor 28.9, wall 20.9, tree 9.7, open 5.0, ceiling 0.8; stone together 50.6.
  - logrun, z-: stone. Open 41.7, wall 25.9, ceiling 17.0, floor 7.5, pillar 6.5, prop 1.4; stone together 50.4.
- The lead's ruling of Dec 14, 2026, point 3b: "the three faces of trees (boardwalk z+, crossing x+, crossing z+) are open; the two faces of roots in the hall of roots (z- and z+) are stone." and "No fourth kind is made now." Built as a list of five rulings (src/sound/of-walk.ts, `RULED_FACES`), each for one room, one face and one kind; the table marks each RULED. A ruling counts only while the kind it names holds the largest sum of that face:
  - boardwalk, z+: open, ruled. Tree 52.1, open 47.6, the rest under 0.2 each.
  - crossing, x+: open, ruled. Tree 53.3, open 45.0, prop 0.6, step 0.3, root 0.3, pillar 0.2, wall 0.1, water 0.1.
  - crossing, z+: open, ruled. Tree 56.1, open 42.8, prop 0.4, root 0.3, pillar 0.1, water 0.1.
  - roots, z-: stone, ruled. Root 46.4, wall 23.4, ceiling 13.8, open 5.4, prop 4.3, pillar 3.6, floor 3.2.
  - roots, z+: stone, ruled. Root 48.1, wall 23.6, ceiling 13.8, open 6.3, pillar 3.6, floor 3.2, prop 1.5.
- OPEN: these five are heard again when the sound is judged at the end.
- With the sum and the five rulings no face of the layout stops the build, and every room of the config that the layout gives a box is handed its six faces. Without the rulings exactly those five would stop it.
- The landing (point 3c): the room's size is taken from the layout's box, 42 by 46 by 18.2 m (bounds min -18, -2.2, 44; max 24, 16, 90). The config's row of `mix.rooms` for the landing differs from it and was not changed: "unit": "landing", "space": "open air, over water", "widthM": 42, "lengthM": 28, "heightM": 18.2. The length differs: 28 m in the config, 46 m in the layout.
- The floors of the escape (point 3d): as built. A room's floor counts as water from the tick the escape's moving sheet stands over the layout's `floor_y` of that room.
- The kit's sentence on rooms (kit/12-SOUND.md: "Each area has its own room, worked out from its size in `world/layout.json` and kept in `mix.rooms`.") does not say what a face is. A wording was sent to the lead; the kit was not changed.

## 3. How many sounds at once: the lead's ruling of Dec 14, 2026, point 6

- The key `mix.voicesAtOnce` of config/showcase.json, starting number 24, with its note. It is the build's starting number and was not measured on a device.
- Built in src/sound/voice.ts: no more sounds are asked at once than that number, beds and cues together. A bed never gives way, nor do the set-back's own sounds. When one more cue would pass the number, the cue with the lowest gain gives way, the new one among them; the gain compared is the gain as heard at that tick, after distance; of two alike, the one started earlier. What gave way is ended and is not brought back, and it is named in what the voice hands back (`gaveWay`).
- Through the two kept takes (the short take of the landing and the whole take) the count of what gave way is 0, held by tests/sound/live.test.ts and tests/sound/live-whole.test.ts.
- Where the sounds that may not give way alone pass the number, all of them are asked and the tick names it as a fault.

## 4. What else stands open

- Placed beds with no place in code: A04, A10, A11, A18. They are left out and named among the faults of every tick they would hold. The lead rules their places; none is put into code by guess.
- A cue the walk gives with no place (the lead, Dec 14, 2026, 4:37 PM MT) is heard all round and is not placed: at the head, both sides alike, and no distance takes anything from it. Built so; it is no fault.
- The life of the swamp (src/sound/life.ts): no places are handed in, so none of it is asked.
- A shut door between a sound and the head: nothing handed to the voice says so, so nothing is muffled by a door.
- The cross-over of beds begins at the tick the walker's unit changes and is done `mix.bedCrossM` metres on: the walk tells when an edge is passed, not how far ahead one lies.
- The walk's own table of `beds` differs from the kit's table for A13, A15, A16, A17, A18 and A19. Built by the kit's table (src/sound/beds.ts); the rows that differ went to the lead.
- The loops of mechanisms M02 and M06 are asked once, whole, as src/capture/cue-sound.ts does.
- When a sound that is no loop is over is worked out by the sums from the sound list's own lengths (`seconds`, `files`).

## 5. Stage two: the voice on the page (released by the lead on Dec 14, 2026, 4:34 PM MT, point 8)

Built: the device (src/sound/device.ts), the voice of the page (src/sound/page-voice.ts), its door (src/sound/page.ts), the list of the config's keys the sound reads on the page (src/sound/config-paths.ts), and the rows of src/main.ts that hand the walk `stepped`. Held in node against a made-up audio context (tests/sound/device.test.ts, tests/sound/page-voice.test.ts). Nothing of it was run in a browser, and nothing was heard.

- Where no pack stood when the site was built, the build calls the world silent and the live voice is not handed over: nothing is made and nothing is asked for. That is so on the machine this was built on.
- Where the live voice is handed over, the flat voice of cues (src/capture/cue-voice.ts) is handed nothing, so no cue sounds twice, and a take that is played back is silent in the page.
- Before the visitor has touched the page (a key or a button pressed) the device makes nothing and asks for no file. A sound that runs round waits; a sound that does not and could not begin at its tick is not begun late and is counted.
- OPEN: the room. The device keeps the room the sums ask (its ring's length and its first echo) and makes no ring of it: how loud a ring stands against the sound itself, and what form the ring has, are no numbers of the config. None was made up.
- OPEN: no bound at the device's end. Many sounds at once are added as they are asked; nothing holds their sum under full scale.
- OPEN: a hearing in a real browser. The gains, the sides, the muffle and the loops as a browser's own engine gives them are not measured yet.
- OPEN: the length of a sound. The sums end a sound that is no loop by the sound list's length; the device plays the slice's own length from the pack index. The two may differ.
- The pack index of the repo (audio/packs.json, its placing a placeholder) holds one bed, A07; the other beds have no slice and stay silent on the page.
- What the sums leave out and name (the placed beds with no place) is not said on the page: it is counted by its wording (src/sound/page-voice.ts, `leftOut`).
- A tick that is not the one after the last one handed ends every sound and begins the voice anew from its seeded stream (`sound/voice`, from the config's seed).
- The page's cut of the config carries one more top key by the sound's list: `mix`, of it the 25 paths the sums read and no note.
- The ticks that pass while the code of the voice is on its way are handed to the sums in their order as ticks that are gone.
