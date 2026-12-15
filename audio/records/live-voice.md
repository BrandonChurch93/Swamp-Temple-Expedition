# Swamp Temple Expedition: the live voice, open points

The record of what the live voice (src/sound/voice.ts, src/sound/live.ts, src/sound/of-walk.ts) leaves open, as it was built on the lead's rulings of Dec 14, 2026 (3:57 PM MT, stage one; 4:34 PM MT, the faces, the bound of voices and stage two; 4:37 PM MT, a cue with no place; SB-12, the places of the placed beds, the beds of the escape, the ring and the sum at the device's end). No sound was made or heard for it: every word here is about what the code asks, and nothing here says how anything sounds. Listening status: UNKNOWN.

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
- The kit's sentence on rooms (kit/12-SOUND.md: "Each area has its own room, worked out from its size in `world/layout.json` and kept in `mix.rooms`.") does not say what a face is. The kit was not changed. PROPOSED, taken by the lead as proposed (SB-12, row 14: "They are laid in the kit when your line may land, not before; keep them in the record."), to follow that sentence: "What each of the room's six faces is (stone, water or open) is measured from the layout's solids: a face is what holds the largest share of it, wall, floor and ceiling of stone counted together as stone. A face the measure cannot name is ruled by the lead and marked so."

## 3. How many sounds at once: the lead's ruling of Dec 14, 2026, point 6

- The key `mix.voicesAtOnce` of config/showcase.json, starting number 24, with its note. It is the build's starting number and was not measured on a device.
- Built in src/sound/voice.ts: no more sounds are asked at once than that number, beds and cues together. A bed never gives way, nor do the set-back's own sounds. When one more cue would pass the number, the cue with the lowest gain gives way, the new one among them; the gain compared is the gain as heard at that tick, after distance; of two alike, the one started earlier. What gave way is ended and is not brought back, and it is named in what the voice hands back (`gaveWay`).
- Through the two kept takes (the short take of the landing and the whole take) the count of what gave way is 0, held by tests/sound/live.test.ts and tests/apart-sound/live-whole.test.ts.
- Where the sounds that may not give way alone pass the number, all of them are asked and the tick names it as a fault. RULED TO STAY by the lead (SB-39 of Dec 14, 2026, point 3). Through the two kept takes no tick names it: held by one case each in tests/sound/live.test.ts (the short take of the landing) and tests/apart-sound/live-whole.test.ts (the whole take).
- Each voice of a placed bed is one sound of that count (section 6): at the causeway A04 is two.
- PROPOSED for the kit, taken by the lead as proposed (SB-12, row 14), laid in the kit when this line may land and not before: "`mix.voicesAtOnce` (24, the build's starting number, not measured on a device): the most sounds the live voice asks for at once, beds and cues together. A bed never gives way, nor do the set-back's own sounds. When one more cue would pass the number, the cue with the lowest gain as heard at that tick, after distance, gives way, the new one among them; of two alike, the one started earlier. It is ended, is not brought back, and is counted in what the voice hands back."

## 4. What else stands open

- The places of the placed beds A04, A10, A11 and A18 are ruled and built: section 6. A placed bed with no ruled place and none handed in is still left out and named; with the ruling none is.
- A cue the walk gives with no place (the lead, Dec 14, 2026, 4:37 PM MT) is heard all round and is not placed: at the head, both sides alike, and no distance takes anything from it. Built so; it is no fault.
- The life of the swamp (src/sound/life.ts): built on the lead's ruling SB-40 of Dec 14, 2026, point 7, and handed to the walk's voice (section 14). It is asked on the page and in the mix. While the walk's unit is the escape none begins (the lead's ruling SB-43 of Dec 15, 2026, point 4, L1).
- A shut door between a sound and the head: nothing handed to the voice says so, so nothing is muffled by a door.
- The cross-over of beds begins at the tick the walker's unit changes and is done `mix.bedCrossM` metres on: the walk tells when an edge is passed, not how far ahead one lies.
- The config's three numbers of a room (`mix.rooms`: width, length, height) are read by nobody in the live voice, which takes a room's size from the layout's box; the landing's length there is 28 m against the layout's 46 m (section 9). Left as they are, no change (the lead, SB-13, point 9).
- The bed A18 in the heart (the lead, SB-14, point 7): by measure it is all but absent there for 693 ticks, from 44.6 dB down to 117.8 dB under its own level, since the heart's box is 22 m high and the bed stands at its top (section 6). It stands as built and no number is added to mend it. Whether a second place is wanted there, for instance where the grit lands, is a matter for the ear when packs exist and Brandon has listened.
- The walk's own table of `beds` differs from the kit's table for A13, A15, A16, A17, A18 and A19. Ruled by the lead (SB-12, rows 11 and 12): A13 by the kit; the five beds of the escape by the walk's rows. Section 7.
- The loops of mechanisms M02 and M06 are asked once, whole, as src/capture/cue-sound.ts does.
- When a sound that is no loop is over is worked out by the sums from the sound list's own lengths (`seconds`, `files`).

## 5. Stage two: the voice on the page (released by the lead on Dec 14, 2026, 4:34 PM MT, point 8)

Built: the device (src/sound/device.ts), the voice of the page (src/sound/page-voice.ts), its door (src/sound/page.ts), the list of the config's keys the sound reads on the page (src/sound/config-paths.ts), and the rows of src/main.ts that hand the walk `stepped`. Held in node against a made-up audio context (tests/sound/device.test.ts, tests/sound/page-voice.test.ts), and in a real browser by the hearing (section 8), whose levels are read by code. Nothing was heard.

- Where no pack stood when the site was built, the build calls the world silent and the live voice is not handed over: nothing is made and nothing is asked for. That is so on the machine this was built on.
- Where the live voice is handed over, the flat voice of cues (src/capture/cue-voice.ts) is handed nothing, so no cue sounds twice. A take that is played back is handed its ticks as a walk is and sounds through the live voice (the lead's ruling SB-22 of Dec 14, 2026, A1: "a played take sounds in the page no less than it does on main"; until that ruling it was silent in the page on this line, by his words of SB-8, point 6, and SB-12, point 3 (c), which he withdrew). The film's sound is still made by the mix, not by the page.
- Before the visitor has touched the page (a key or a button pressed) the device makes nothing and asks for no file. A sound that runs round waits; a sound that does not and could not begin at its tick is not begun late and is counted.
- The room's ring. As it stood until the ruling SB-39: no ring in the page (the lead, SB-12, row 5). "The device keeps the ring's length and the first echo it is handed, as built." His reason: "how loud the ring stands and what form it has is a matter of what sounds good, and it must be one ruling for the film's mix and the page, so that both ring alike." This row held as PROPOSED and not built: one key for the ring's level under the sound, and as form one delay of the first echo's length, fed back so that it has died away after the ring's length. BUILT so on the lead's ruling SB-39 of Dec 14, 2026, point 5 ("I RULE A STARTING NUMBER, as I ruled the number of voices at once: minus 12 dB, one number for all rooms alike. It is a starting number, not judged by ear by anyone; Brandon sets it by listening later"), for the page and the film's mix alike: section 13.
- The bound at the device's end: RULED by the lead (SB-14 of Dec 14, 2026, point 8) after the measure of section 9: a guard of two parts, a fixed trim and a limiter of the tree's own code at one place at the end of the chain. Section 11 says what of it is built.
- OPEN, the lead's word (SB-12, row 6): "a guard against a sum over full scale must stand before any pack reaches a copy that a person hears in a headset".
- The hearing in a real browser is built (section 8): the gains, the sides and a sound that runs round, as a browser's own engine gives them, are measured there. OPEN still: the muffle as a browser's engine gives it is not measured; and the page of the built site, with the walk's own world, is the runner's.
- OPEN: the length of a sound. The sums end a sound that is no loop by the sound list's length; the device plays the slice's own length from the pack index. The two may differ.
- The pack index of the repo (audio/packs.json, its placing a placeholder) holds one bed, A07; the other beds have no slice and stay silent on the page.
- What the sums leave out and name is not said on the page: it is counted by its wording (src/sound/page-voice.ts, `leftOut`).
- A tick that is not the one after the last one handed ends every sound and begins the voice anew from its seeded stream (`sound/voice`, from the config's seed).
- The page's cut of the config carries one more top key by the sound's list: `mix`, of it the 30 paths the sums read and no note. The sound's list holds 33 paths in all (src/sound/config-paths.ts): the 30 of `mix` and 3 of `danger`, which the walk's list names as well. This row said 25 until Dec 14, 2026; it is set to the count of the source on the lead's word (SB-36, point 3 (a)), by the reader's small row (h) of section 12. It held 32 and 29 at 352def50e; the one more is the level of the room's ring, `mix.roomRingDb` (section 13).
- The ticks that pass while the code of the voice is on its way are handed to the sums in their order as ticks that are gone.

## 6. The places of the placed beds: the lead's ruling of Dec 14, 2026 (SB-12, rows 7 to 10)

All of these are the lead's ruling of Dec 14, 2026: "starting places, not heard, heard again when the sound is judged at the end". No one has heard them. Built in src/sound/places.ts (the ruling as a table, `RULED_PLACES`, and the sums that read it against the layout); the voice plays each from its place (src/sound/voice.ts); held by tests/sound/places.test.ts, tests/sound/voice.test.ts and, through the whole take, tests/apart-sound/live-whole.test.ts.

- A04 Water on wood: "landing: one voice, the solid Landing platform of the dock; the posts are not counted. boardwalk: one voice, the three solids Boardwalk, bend 1 and Boardwalk, bend 2 and Boardwalk, last run to the break, taken together. causeway: two voices, one for Kerb, left and one for Kerb, right. The place of a voice at a tick is the point of its solid nearest to the head (of several solids taken together, the nearest of those points), set to the height of the water's surface there as the layout gives it; where the layout gives none, take the solid's lowest face and tell me. Where two voices of one bed sound at once, the second is played from the file's middle, so that the two are not one sound."
  - The layout gives the water's surface (`water_level_y`, -1.2) in each of the three units; no place is set to a solid's lowest face.
  - The second of two voices stands half the file's length further on, and keeps that for as long as it sounds, so that it does not jump when the first has ended. Through a cross-over (landing to boardwalk) the voice of the unit left goes out and that of the unit entered comes in, by the cross-over's own shares. A third voice of one bed at once has no rule: it is named as a fault and not asked.
- A10 Drips: "One voice in each of its five units, at a fixed point of the unit's box: at the middle of the box's longer floor side and one quarter of the way across its shorter floor side, counted from the face of the lower number; at the height of the floor or of the water's surface under that point, whichever is the higher. If the point lies inside a solid, leave it there and tell me which."
  - The floor is the layout's `floor_y` of the unit and the water's surface its `water_level_y`. No point lies inside a solid; a point on the top face of the floor's own solid is on the face, not inside (nearer than a millionth of a millimetre counts as on the face, since the layout's decimal numbers do not meet to the last digit).
- A11 Log run ropes: "one voice, at the middle of the solid Beam between the piers."
- A18 Falling grit: "one voice; its place at a tick is the point of the top of the unit's box straight above the head." The unit is the escape; its box is the whole way back out, and its top stands far over the roof of the rooms the walk runs through. RULED ANEW by the lead (SB-13 of Dec 14, 2026, point 5): "A18 stands at the top of the box of the room the stretch runs through, as the config's own note on the escape reads." The kit's row does not stand against it: "Grit and dust pouring from the ceiling. The escape, placed." Built: the height is the top of the box of the room the walker stands in at the tick (the room of his state, the same one the ring is worked out for), straight above the head. In a room with no box handed in the voice is left out and named; no height is guessed. MEASURED through the whole take (tests/apart-sound/live-whole.test.ts prints it at each run), 4290 ticks in four rooms:

  | room | top of its box (m) | ticks | over the head (m) | level asked (dB) |
  | --- | --- | --- | --- | --- |
  | heart | 22 | 693 | 21.28 to 22.55 | −117.8 to −44.6 |
  | flooded | 3.4 | 994 | 1.75 to 3.95 | −29.9 to −22.9 |
  | roots | 6.9 | 1191 | 5.23 to 5.25 | −32.4 |
  | logrun | 3.7 | 1412 | 2.04 to 2.05 | −24.3 to −24.2 |

  The heart's own box is as high as the escape's (top at 22 m), so there the grit stands as far over the head as before. A starting place, not heard.
- A voice is named by its bed and unit (`bed/A04/landing`), and by its number where a unit has two (`bed/A04/causeway/1`).
- The boat's bed (A06) is placed at the boat of the tick, as before.

## 7. When a bed runs: the lead's ruling of Dec 14, 2026 (SB-12, rows 11 and 12)

- A13 Under the water: "by the kit. It sounds while the head is under the water's surface, in both units the kit names, crossing and flooded, as the state the voice is handed shows it". The walk's state shows the head under at every water of the world; built so, and nothing was changed for it.
- The five beds of the escape: "by the walk, not by the unit alone. The kit's table names the unit; the walk's rows (src/walk/areas/09-escape.ts rows 130 to 132) name the acts at which each bed begins and ends, and they are the nearer word: Flood roar, Rising water and Falling grit from take to squeeze; Collapse rumble from take to look; After from look to the end."
  - Built: a bed runs at the states the walk comes to after the act its row starts at, and not at a state after an act that ends it (src/sound/triggers.ts, `runsAtOf`; the rows are read from the walk's own table, src/sound/of-walk.ts, `runsAtOfWalk`). The state the voice is handed shows all three acts; no bed of the five runs by the unit alone.
  - Within the escape these beds begin and end whole at the tick the state changes: the cross-over of beds is ruled for the edge of two units, and no rule gives one within a unit.
  - This replaces the rule of 3:57 PM MT for A19 (from the cue of the wave that has passed the boat, or from the state escape.away where a walk reaches that first).
- PROPOSED for the kit, one sentence, not laid in: "The table names the unit of a bed; where the walk's bed rows name acts, a bed begins and ends within its unit at those acts."

## 8. The hearing: the live voice in a real browser, its levels read by code (the lead, SB-12, rows 2 and 3)

The file is tests/apart-sound/hearing-browser.test.mjs; what runs in the page is tests/apart-sound/hearing-page.ts. The browser is the workspace's own with no window. The page is an empty one of a site the hearing itself serves, at this machine's own address (127.0.0.1) and nowhere else: the test answers every asking itself, with the hearing's page side and the files of src/ it reads, each as the tree has it, not bundled, and breaks off an asking of any other site (why it is served: section 11, the limiter in the device). The sound is a tone made by code in the page (a file of silence, a tone of 480 Hz, silence, a tone of 960 Hz, at full scale): no kept sound, no bought sound, no pack, nothing of a sound model. No picture is made and none is opened. The world of the voice is made up (one bed that runs round, placed where the tick says, and one cue); the numbers of the sums are the config's.

How it runs: alone (no other run at that time, one worker), by `npm test -- tests/apart-sound/hearing-browser.test.mjs`. It waits on the device's own clock and on the page's state. Beside other runs the page may stall and the reading of the cue come too late; the case then fails and says so. It stands in tests/apart-sound (the lead's ruling SB-13, section 10), so a run of the folder tests/sound does not reach it.

What a reading is: two meters, one a side, stand between the device and the browser's output, behind the device's limiter (section 11). A meter keeps its last 32768 samples (0.743 s at the 44100 samples a second the browser gave). A reading cuts them into blocks of a sixtieth of a second and fits the two tones to each block.

The tolerance: a level read may stand 0.1 dB from the level asked, either way. A cue that was not begun must read 30 dB or more under the level it was asked at.

MEASURED on the builder's machine, Dec 14, 2026 (the file prints these rows at each run; 4 runs alone, 7 of 7 cases green in each, 9.45 to 9.73 s):

These rows were measured before the live trim (SB-14). With the trim every level asked of the device and every level read stands 7.03 dB lower; section 11 has the rows of (b) read anew.

- (a) Before a press, 3 ticks handed (the tone at each, a cue at the second), a pointer moved over the page and its button: audio contexts made in the page 0; files asked of the device 0; askings of the page after its code stood 0; sounds begun 0; the tone waits; the cue is counted as missed.
- (b) A key pressed, the tone at 1.414 m to the right: asked -21.010 dB (left -33.851 dB, right -21.242 dB); read -21.011 dB (left -33.851 dB, right -21.243 dB), over 2 windows, every block of each.
- (b) The tone at 8.485 m to the left: asked -36.573 dB (left -36.805 dB, right -49.414 dB); read -36.574 dB (left -36.806 dB, right -49.414 dB). From near to far the level falls by 15.563 dB as read and as asked.
- (b) A button pressed, the tone at 1.414 m to the left: asked left -21.242 dB, right -33.851 dB; read left -21.243 dB, right -33.851 dB.
- (d) A cue asked before the press: counted as missed, and in the window that holds all since the press its tone reads 56.0 dB or more under the level it was asked at; sounds begun 1, the tone alone.
- (d) A cue asked while its pack was on its way (the pack's bytes held back by the hearing): counted as missed; after the pack came its tone reads 58.6 dB or more under the level it was asked at.
- (d) A cue asked once the pack was there, at 1.414 m to the right, at 1.0048 times its speed (the sums' own change of pitch): asked left -14.586 dB, right -1.977 dB; read left -14.599 dB, right -1.990 dB; it holds 15 blocks, its length in the file at that speed being 14.9.
- (c) The page's own door (src/sound/page.ts) before its first tick, a key and a button pressed: voices made 0; audio contexts made in the page 0; askings of the page 0. The same door handed 3 ticks and a key pressed: voices made 1, audio contexts 1, the tone at the level asked. So sounds a visitor's walk, and since the ruling SB-22, A1, so a take played back, which src/capture/interface.ts hands its ticks alike. (Before that ruling the first measure was written here as the measure of a take played back, which was handed no tick.) The hearing plays no take: the page of the built site with a take played back in it is the runner's.
- The largest difference between a level read and the level asked, over every reading of a run: 0.0129 dB (the cue played off its own speed); for the tone that runs round, 0.0003 dB.
- Six faults put into src/sound/device.ts by hand, one at a time, and taken out again (none is in the tree): a cue that cannot begin waits and begins late; the sides swapped; the level 0.2 dB up; a device made with no touch; the turn of a sound that runs round takes in the silence after its slice; a tick's new gains not led to. The file was red at each.
- Dec 14, 2026, mended in the test's page on the lead's word (SB-23 of Dec 14, 2026, points 2 and 4; the words of this row turned on his word SB-25 of the same day, point 5). MEASURED: in 3 of 22 runs of the hearing alone, before the mend, case (e) was red; in the two reds whose rows were kept no sample stood over the ceiling; the browser's device ran at 44100 samples a second there; with the mend, 42 runs of the hearing alone, 42 green (the count when this row was written; as of Dec 14, 2026, 09:32:04 PM MT: 63 runs of the hearing alone with the mend, 63 green, the 42, then 20 at f6e6ba6e2 and 1 more there for the slow list's row; the lead's word SB-31, point 2). READ FROM THE SOURCE, not measured: src/sound/device.ts begins each sound by itself, at the device's clock as read at that moment, so sounds asked in one turn may begin in different blocks of the browser. STATED, not measured here: a block of the browser is 128 samples, its published size. WHAT THE SUMS FIT, the blocks themselves not seen: case (e) asks four loud loops of one tone in one turn and counts on their plain sum; that the four did not begin in one block is what the sums fit to the numbers of the reds, twice (begun at the blocks 0, 0, 1 and 3 their sum stands 7.9276 dB under the plain sum, and one red read 7.9258; begun at 0, 0, 3 and 3 its size at 6 dB over is 0.7613, and another red read 0.7638). THE MEND: case (e) now holds the clock so that its four are handed one time to begin at: while they are asked, the test's page (tests/apart-sound/hearing-page.ts) holds the clock that the device reads at one time, 0.1 s ahead of the browser's own, and lets it go after. No source of the live voice is changed for it. How that sounds: UNKNOWN, no claim.

UNKNOWN: how any of it sounds. These are levels read by code, and nobody has listened.

NOT MEASURED here: the muffle; the ring (the hearing hands its device no door for the ring, and the context it hands the device gives no delay, so none is made there: section 13); a sum of many sounds; the walk's own world and the kept packs in a browser; the page of the built site and a take played back in it (the runner's files); any headset.

## 9. Rows owed to the lead (SB-12, rows 5, 6 and 13), MEASURED on Dec 14, 2026

**Row 5: does the film's mix make a ring today?** It makes none, because there is no film mix yet. By search of the tree (planning/ and out/ not searched):

- package.json has the script row `"sound": "node pipeline/sound/sound.mjs"` and no script row named mix.
- kit/12-SOUND.md names the command: "The soundtrack of a video is mixed afterwards from the world's own event log (`npm run mix`)".
- tools/measure.mjs: `'npm run sound and, once it is built, npm run mix'`. src/capture/interface.ts: "The take's sound events, for `npm run mix`. None exists yet."
- No file under tools/, pipeline/, src/ or tests/ names a node or a filter that makes a ring (searched: amix, aecho, afir, reverb, convolver, createConvolver, createDelay).
- The ring's length and the first echo are worked out in src/sound/mixing.ts (`roomOf`), called by src/sound/voice.ts alone (`roomOfTick`), handed on by src/sound/live.ts and kept by src/sound/device.ts (`roomAsked`). Nothing reads what the device keeps.
- SINCE THEN (the lead's ruling SB-39 of Dec 14, 2026, point 5): the rows of this answer are the measure of their day. The film's mix stands (audio/records/mix.md) and lays a ring; src/sound/device.ts names `createDelay` and makes a ring of the room it keeps (section 13).

**Row 6: the highest sum at one tick of the gains of all sounds asked at once, every source taken at full scale.** The gains are those the sums ask at each ear, added as they stand: what the device's end would come to if every source stood at full scale and all rose together. Measured in node, no browser (tests/sound/live-output.ts, `HighestSum`; printed at each run by tests/sound/live.test.ts and tests/apart-sound/live-whole.test.ts). The performer has two takes, and tools/kept-take.json names the second as the kept one (41394 ticks):

| take | highest sum, dB against full scale | sum of gains | ear | tick | unit | sounds asked at once | ticks with a side's sum over full scale |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the short take of the landing | +2.77 | 1.3753 | right | 1194 | landing | 9 | 219 of 2267 |
| the first whole take | +14.25 | 5.1601 | right | 13700 | gate | 11 | 8757 of 41394 (8722 before A18 was ruled anew, SB-13) |

These two rows were measured before the live trim; with the trim the numbers are those of section 11. No real source stands at full scale all the time, so this is the bound of the sum and not a level anyone would read; how it sounds is UNKNOWN.

**Row 13: the config's three numbers of each room against the layout's box.** config/showcase.json, `mix.rooms`, against `bounds` of the unit's area in world/layout.json (x across, z along, y height):

| unit | config: width, length, height (m) | layout box: x, z, y (m) | |
| --- | --- | --- | --- |
| landing | 42, 28, 18.2 | 42, 46, 18.2 | DIFFERS: length 28 against 46 |
| boardwalk | 26, 18, 18.2 | 26, 18, 18.2 | same |
| crossing | 20, 18.25, 18.2 | 20, 18.25, 18.2 | same |
| causeway | 18, 17.75, 18.2 | 18, 17.75, 18.2 | same |
| gate | 18, 7.2, 22.2 | 18, 7.2, 22.2 | same |
| logrun | 3.7, 12, 4 | 3.7, 12, 4 | same |
| roots | 6.6, 15, 7.2 | 6.6, 15, 7.2 | same |
| flooded | 5.3, 10.9, 5.9 | 5.3, 10.9, 5.9 | same |
| sideroom | 4, 5.65, 4.2 | 5.65, 4, 4.2 | same, width and length changed over, by the config's own note ("The side room is entered from the side, so its lengthM is the box's size away from the route and its widthM the size along it") |
| heart | 11.2, 12.7, 24.5 | 11.2, 12.7, 24.5 | same |
| escape | no size ("the way back out: each stretch takes the room of the unit it runs through") | 42, 124.2, 24.5 | |

Who reads the config's rows, by search for `mix.rooms`:

- src/sound/numbers.ts reads the list whole into the sums' numbers (`rooms`, each with its `size`), and names the path among the paths the sound reads; src/sound/config-paths.ts names it for the page's cut of the config.
- src/sound/of-walk.ts reads the units of the rows, and no size.
- The live voice does not read the three numbers. It takes a room's size from the layout's box, the one its faces were measured on (src/sound/voice.ts, `roomOfTick`), by the config's own note: "the layout wins if the two ever differ". So the landing's 28 m changes nothing that the live voice asks today.
- No other file of src/, tools/ or pipeline/ reads the rows. Of the tests, tests/sound/numbers.test.ts reads them (that the rows are read as written, that a row with a number missing is refused, and that each size gives a ring over 0).

## 10. An existing test was red by its time (found Dec 14, 2026, at 41b8fe3fe); RULED and green

tests/tools/sound-scratch.test.mjs (on main since ce8892202 of Dec 3, 2026; tests/QUICK-SET.txt), case 'are gone after a run of the sound's tests', runs the whole folder tests/sound in a run of its own and waits for it, under the bound of 120 s a test that vitest.config.ts gives every test (`testTimeout: 120000`). MEASURED on this line's machine (4 cores):

- At 41b8fe3fe the case is red twice of two, with "Test timed out in 120000ms" (126.5 s and 124.8 s).
- With the run option `--testTimeout=400000` and nothing else changed the file is green, 3 of 3; the run within took 127.15 s and ended with status 0, the hearing among its 43 files. So the case is red by time alone: no scratch folder is left, and no test within is red.
- The whole folder run on its own, the hearing left out: 115 to 118 s before the ruling SB-12 was built, 121 to 125 s after. The two files that play the whole take in node are this line's and are the heaviest: live-whole.test.ts (69 s alone) and take-events.test.ts (44 s alone), both in tests/sound then.

Neither the test nor vitest.config.ts was changed: neither is this line's to change.

RULED by the lead (SB-13 of Dec 14, 2026, points 1 to 3): the two files that play the whole take and the hearing, with its page's side, move out of tests/sound into one folder of their own, and every guard that reached them by their folder reaches them there. Built: the folder is tests/apart-sound (the runner takes a path it is asked for as a part of a file's path, so the folder's name does not begin with that of tests/sound). The files named above stand there now. What reached them by their folder, and what holds them now:

- tests/sound/buy.test.mjs, case 'stands in no file of the sound tool, its tests, its records or the ledger' (on main; it reads what git tracks under tests/sound): it no longer reaches them. tests/apart-sound/held.test.mjs holds the same shape over every file of the new folder.
- tests/tools/sound-scratch.test.mjs (on main; it runs the folder tests/sound): it no longer reaches them, as ruled. None of them makes a scratch folder (none names the helper's `workDir`, nor `mkdtemp`).
- The two lists: the rows name the new paths; tests/apart-sound/held.test.mjs holds that each test file of the folder stands in exactly one list by its new path and in neither by its old one.
- The guards against the network (tests/sound/no-network.test.mjs, tests/sound/no-network-new.test.mjs) read the files of pipeline/sound and what those load; they never reached a test file. tests/apart-sound/held.test.mjs holds by reading that no file of the folder loads a module that opens an address, and that the addresses named are the hearing's two: this machine's own, where it serves its site itself, and a made-up site (section 11; the hearing alone loads the module that serves, and listens at this machine's own address alone).
- tests/sound/tracked.test.mjs and the gate's file sizes read the whole tree by what git tracks, and the runner's list of test files is `tests/**`: they reach the new folder as any other.
- tests/apart-sound/held.test.mjs also holds that the folder has the files it names and no other, that a run of tests/sound does not reach it, and that no file left in tests/sound plays the whole take or opens a browser.

MEASURED after the move, at 66fa85e24 (SB-13, point 2 b): tests/tools/sound-scratch.test.mjs alone, nothing beside it, three runs, each green 3 of 3. The case 'are gone after a run of the sound's tests' (the run within):

| Run | The run within | The file |
| --- | --- | --- |
| 1 | 82.49 s | 83.37 s |
| 2 | 86.68 s | 87.62 s |
| 3 | 83.36 s | 84.20 s |
| At main's head 65ccb543d, in a scratch worktree, once | 31.14 s | 31.99 s |

Main has 18 test files in tests/sound, this line has 40. The run within is not under 80 s in any of the three runs, so by the lead's point 3 the numbers go to him and nothing is changed: the case on main and vitest.config.ts stand letter for letter. RULED by the lead (SB-14 of Dec 14, 2026, points 2 and 3): the one case takes a bound of 300 s of its own, with a note above it; nothing else of the case moves and vitest.config.ts stands. The file leaves the quick list on his word and stands in the slow list (84 s alone then; 98 s alone since the mix's test stands in the folder, one run of Dec 14, 2026: 3 cases, 98.07 s, the run within 97.26 s). The heaviest files left in tests/sound, from one run of the folder (80.98 s, 41 files with the guard file of the new folder): sound-test-match.test.mjs 45.4 s, sound-test-videos.test.mjs 36.5 s, sampler.test.mjs 24.0 s, no-network-new.test.mjs 12.7 s (these four are this line's; each makes scratch folders by the helper's `workDir`, so the case's meaning needs them in the run within), no-network.test.mjs 12.6 s (on main), page-voice.test.ts 10.2 s.

The hearing in a runner's whole run (SB-13, point 4), a reading and no change: vitest.config.ts names the files that run apart as "The test files that open a page of the whole world in a browser, themselves or through a tool they run. Each holds some gigabytes while its page is open". The hearing opens an empty page of a made-up site with a few modules of the sound's code, and no page of the whole world. The words do not fit it letter for letter, so no row was added. RULED by the lead (SB-14, point 5): no row. The hearing stays among the other files, in the quick list. If it ever reads red, or takes more than 60 s, beside other files in a train's batch or in a whole run, the numbers go to the lead, and the row is laid then with the header's words mended. SINCE THEN (the lead's ruling SB-29 of Dec 14, 2026, point 1): the hearing has left the quick list and stands in the slow list, not for its seconds, which are under that list's 20 s, but because it opens a browser and must run with nothing beside it; the words above stay as the ruling of their hour.

## 11. The guard of the live voice: the lead's ruling of Dec 14, 2026 (SB-14, points 8 to 14)

RULED: "both, the fixed trim and the limiter of the tree's own code, at one place at the end of the chain". Until the guard is built, measured by the hearing and read by a reader, no pack reaches a copy a person hears in a headset.

**The trim, built.** The key `mix.live.trimDb`, 7.03 dB: a starting number, WORKED OUT AND NOT HEARD. It is the power bound of the kept take before the trim (6.03 dB over full scale at its highest) and the ceiling `mix.truePeakMaxDb` (1 dB under full scale). The sums take it (src/sound/voice.ts): the two factors of every sound are turned down by it, beds and cues alike; a sound's level in dB is the mix's and does not carry it. A trim under 0 is refused. The layer and the device hold no number.

MEASURED through the kept takes with the trim laid in, every source taken at full scale (tests/sound/live-output.ts, `HighestSum`; printed at each run):

| take | plain sum, highest | power sum, highest | ticks with the plain sum over full scale | ticks with the plain sum over the ceiling | ticks with the power sum over the ceiling |
| --- | --- | --- | --- | --- | --- |
| the short take of the landing | -4.26 dB (0.6122), right ear, tick 1194 | -9.55 dB (0.3330), left ear, tick 2017 | 0 of 2267 | 0 (its highest stands under the ceiling) | 0 |
| the first whole take | +7.22 dB (2.2970), right ear, tick 13700, gate, 11 sounds | -1.0003 dB (0.8912), right ear, tick 14460, logrun, 12 sounds | 1605 of 41394 | 1879 of 41394 (as before the life of the swamp was handed to the voice; 1880 while it sounded in the escape too, section 14) | 0 |

The plain sum is the gains added as they stand, as if every source stood at full scale and all rose together. The power sum is the root of the sum of their squares, what sources unlike each other come to on the mean. By the plain bound the limiter may work at 1879 ticks of the whole take, by 8.22 dB at most. The power sum stands 0.0003 dB under the ceiling at its highest: the number is worked out to the hundredth of a dB and has no room to spare.

MEASURED in a real browser by the hearing (section 8), with the trim: the tone at 1.414 m to the right, asked -21.010 dB in the mix and -28.040 dB with the trim (left -40.881 dB, right -28.272 dB), read -28.041 dB (left -40.881 dB, right -28.273 dB); at 8.485 m to the left, asked -36.573 dB in the mix and -43.603 dB with the trim, read -43.604 dB. The largest difference between a level read and the level asked over the run: 0.0129 dB, the tolerance 0.1 dB. The hearing's device plays in real time: a real audio context of the browser, read by its own meters; the test waits on the device's clock.

HELD: tests/apart-sound/live-whole.test.ts, 'with the live trim (`mix.live.trimDb`) the power sum of the gains stands at no tick of the whole take over the ceiling (`mix.truePeakMaxDb`)'. If the take or the sums change so that it does, the case reads red and the number is worked out again; the case is not changed to pass (the lead's word).

**The limiter, built as sums** (src/sound/limiter.ts, `limiterOf`): one function, with no device, page, file, clock or chance in it, for node and for the page alike. Its numbers are the config's: the ceiling `mix.truePeakMaxDb`; the look-ahead `mix.live.lookAheadSeconds`, 0.005 s; the letting go `mix.live.releaseSeconds`, 0.25 s. Neither of the two is heard. HOW IT SOUNDS IS UNKNOWN until Brandon has listened.

What it does, both ears at once: the sound is kept back by the look-ahead (240 samples at 48000 a second). A sample needs the gain 1 where neither ear stands over the ceiling, else the ceiling over the higher ear. The gain goes down in a straight line over the look-ahead and stands at what a sample needs when that sample comes out; it lets go in a straight line, the whole way from nothing to 1 in the release time, so from a gain g the sound is as it went in again after (1 - g) of the release time and twice the look-ahead. Both ears are turned by the one gain. Under the ceiling what comes out is what went in, sample for sample, the look-ahead later. The ceiling held is the highest sample of 32 bits that is not over the config's.

MEASURED in node (tests/sound/limiter.test.ts, 12 cases, about 2 s; chance is the tree's seeded stream):
- waves of chance 30 dB over the ceiling (the whole band; loud and still by turns; single samples far over in one ear; 30 seconds on end), in blocks of 128, of 1, of 4096 and of unlike lengths: no sample of either ear over the ceiling, and the highest sample at it;
- under the ceiling, a wave of chance comes out sample for sample, 240 samples later;
- the straight line down over the look-ahead, each step alike within 0.000001; the straight line up, one step a sample; the sound as it went in again from (1 - g) of the release time and twice the look-ahead on;
- the same samples out whatever the blocks; a sample that is no number goes in as silence.

THE PEAK BETWEEN THE SAMPLES, read on a wave four times finer (the lead's ruling, point 12), the samples held at the ceiling of -1 dB:

| wave | highest reading of the finer wave, of full scale |
| --- | --- |
| six tones of one phase, asked 6 dB over the ceiling: where the wave begins at its crest out of silence | -0.026 dB |
| the same, while it goes on | -0.983 dB |
| six tones of one phase, asked 14.25 dB over: at its beginning; while it goes on | -0.026 dB; -0.983 dB |
| a wave of chance over the whole band, asked 30 dB over | +4.886 dB: OVER FULL SCALE |
| a tone at a quarter of the rate whose crest the samples miss by 3.01 dB | +2.010 dB: OVER FULL SCALE |

WHAT THE GUARD HOLDS, in plain words: the samples, and not the wave between them. RULED by the lead (SB-16 of Dec 14, 2026, row 2): a limiter that reads the finer wave between the samples is not built now; it stands on the open list for the sound's quality pass and is measured when the first pack exists; the case that holds the two readings over full scale stays as it is.

So the 1 dB the ceiling leaves is enough for tones, and for a sound that begins at its crest out of silence by 0.026 dB alone; it is not enough for a wave over the whole band or for a tone the samples miss. The limiter holds the samples: it does not read the wave between them. A limiter that read the finer wave itself would hold these too; it is not built, since the ruling has the samples held at the ceiling. What the packs' sounds are like between their samples is UNKNOWN: no pack exists. The last case of the file holds the two readings as over full scale, so that they are seen; if a limiter on the finer wave is ruled, that case becomes its bound.

**The trim made anew** (the lead's word SB-15, row 4: "worked out again, by your script and not by hand, whenever the whole take's length moves"): one command, `npm test -- tests/apart-sound/live-whole.test.ts -t "the take asks"`, plays the take in node and prints `THE LIVE TRIM THE TAKE ASKS`, the smallest number of two places with which the power sum stands at no tick over the ceiling. The case that prints it holds the config's trim against that number both ways (his ruling SB-16, row 4: "Keep a guard both ways, but not to the hundredth in the deep direction"): it reads red where the take asks more than the config has, by however little, and where the config's trim is deeper than the take asks by more than the slack `mix.live.trimSlackDb`, 1 dB, a starting number that has not been heard. It names the number to set. The ruled case above reads red only where the take asks more, and is as it was. The slack is that check's number alone: the sums and the page do not read it.

**The limiter in the device** (SB-14, points 10 to 13). In the page the same function runs in a sound worklet (src/sound/limiter-worklet.ts), made by src/sound/limiter-node.ts with the config's three numbers. In the device (src/sound/device.ts) every sound's joiner goes to the limiter and the limiter alone goes to the device's output: the word for the output stands once in the device's code, in that one row (tests/sound/device.test.ts holds it by reading).

NO LIMITER, NO SOUND. The limiter is asked for once, when the device is made (at the visitor's first touch). Until it stands nothing is joined to the output, no pack is asked for and nothing sounds. Where it cannot be made, nothing is ever joined to the output: the device stays silent, says once in words why, and asks for no pack. No other limiter is fallen back on, and none is built. Held by the graph in the device's stand-in (tests/sound/device.test.ts): the limiter standing; held back; refused in three ways (the door says no, the door throws, the limiter cannot be joined).

How the built page carries the worklet's file (point 13): with no row in src/main.ts and none in the build's config. MEASURED: asked for as a worker's file of its own, the build STOPS: its own check of what the site ships finds a file whose origin the bundler does not name. So the worklet's module is a script of the site like any other: it tells the address it stands at itself, the page asks for it as code with the voice and hands that address to the device's context. The cost: the worklet is three small files with plain imports (itself, src/sound/limiter.ts, src/sound/mixing.ts) and not one. tests/apart-sound/built-worklet.test.mjs builds the site, writing nothing, and holds that the worklet's script with all it reaches for holds code of those three files and of nothing else, and asks for nothing later. tests/sound/limiter-worklet.test.ts runs the worklet's own code in node against a made-up worklet's door: what it gives out is the limiter's function, sample for sample.

A worklet is given to a page that is served securely, and to no other. On a page that is not, the device stays silent and says so (the hearing, case (f)). Whether the place the built site is hosted at lets a page load a worklet's module is UNKNOWN: no site is hosted by this builder.

MEASURED in a real browser by the hearing (section 8), the meters behind the limiter; the device gave 44100 samples a second, so the look-ahead is 221 samples there:
- under the ceiling, every level read stands at the level asked within 0.0129 dB, as before the limiter stood (the tolerance is 0.1 dB); what the limiter adds there is its look-ahead of 0.005 s and nothing else;
- four tones of one phase whose plain sum is asked 6 dB over the ceiling (left +5.000 dB, right -1.021 dB of full scale): the highest sample from the first block on, left -1.0000 dB, right -7.0206 dB; both ears turned down by 6.236 dB, the loud and the quiet tone alike within 0.001 dB;
- the same asked 14.25 dB over (left +13.250 dB, right +7.229 dB): the highest sample left -1.0000 dB, right -7.0206 dB; both ears turned down by 14.340 dB (the quiet tone by 14.338 dB in one run and 14.346 dB in another, each ear alike);
- letting go: from 0.2767 s after the loud tones end (one tick, the release time and twice the look-ahead) a quiet tone reads its asked level again (asked left -26.021 dB, right -32.041 dB; read -26.021 dB, -32.042 dB);
- on a page that is not served securely: the device is made and runs, begins nothing, asks for no file, the output reads nothing at either ear, and the words are said once;
- the file alone: 9 of 9 cases green in 16.15 to 16.39 s (under the 20 s at which the slow list's rule moves a file; it stands in the slow list all the same, on the lead's word SB-29, because it must run with nothing beside it);
- a fault put in by hand and taken out again (a worklet that lets everything through): the case of the limiter reads red (a sample of 1.8276 against the ceiling 0.8913).

Why the hearing serves its own site: a browser fetches a worklet's module by a way the test's answering of a made-up site never sees (MEASURED: 0 askings seen, the module did not come, and the device stayed silent with its words). The site is served at this machine's own address, which a browser counts as secure, at a port the machine gives; the folder's guard (tests/apart-sound/held.test.mjs) holds that the hearing alone serves, there alone, and breaks off every other asking.

OPEN:
- When packs exist, the true sum of the samples is read through the take and the number is worked out anew.
- The limiter stands in the device (below). No one has read it yet but its builder, and the ruling holds until then: no pack reaches a copy a person hears in a headset before a reader has read the guard.
- The look-ahead keeps the world's sound back by 0.005 s behind the picture on the page. Not heard.
- MENDED on the lead's word (SB-16 of Dec 14, 2026, row 1): tests/core/site.test.mjs, the case 'holds none of the config's notes, quoted words or addresses of a service, but for the keys a folder's code reads', read red on this line from the commit that brought the mix's starting numbers (63c6e7230): 16 notes of this line's keys under `mix` began with the 60 letters that notes the hands' code carries to the page end with, so the case found those letters in the site. None of the 16 notes was in the site. The 16 notes now begin "The build's starting number (addendum 005, rule 23) of the world's sound, free to tune"; no test was touched. MEASURED: the file is green, 15 of 15. His word: "From now on run that file whenever config/showcase.json changes on your line."
- For the first check on a headset and on the host (the lead, SB-16, row 3): the worklet of three files stands; its module reaches for two files by plain imports. The workspace's browser takes that (MEASURED by the hearing). Whether a headset's browser loads it is UNKNOWN until a headset has loaded it; whether the host lets a page load it is UNKNOWN. Where it is not loaded, the device stays silent and says so. The mend if a headset refuses the three files is the one-file way, a row in vite.config.ts, which is not ordered now.
- The peak between the samples, for the sound's quality pass (the lead, SB-16, row 2): the guard holds the samples, and not the wave between them (the numbers above). A limiter that reads the finer wave is not built. When the first pack exists, the finer wave of the true sum is read through the take.
- A film's mix takes no part of the trim. No mix is built; the choice between one gain for the whole and the limiter's function is the lead's when a mix is ordered.

## 12. Open rows, one list (the lead, SB-31 of Dec 14, 2026, point 4 (b) and (c); SB-33, point 3)

One list of what the plan speaks of and this line does not yet do, with what each row waits on. NONE OF IT IS BUILT NOW; the lead rules what is done and when, and the rows go on Brandon's list of what is left. SINCE THEN row 1 of the six, the room's ring, is built on the lead's ruling SB-39 of Dec 14, 2026, point 5; it stays in the list with what it still waits on. The small rows are the reader's (its note of Dec 14, 2026, 09:29:54 PM MST), set down here as it sent them.

Six things the plan speaks of and the line does not yet do live:

| | What | As it stands | Waits on |
| --- | --- | --- | --- |
| 1 | The room's ring | BUILT on the lead's ruling SB-39 of Dec 14, 2026, point 5 (section 13): the page's device makes it and the film's mix lays it, of the same three numbers of one sum (src/sound/ring.ts) at the config's one number `mix.roomRingDb`. Until then: worked out by the voice and handed to the device, which kept it and sounded none; the mix made none either. | Brandon's listening, which sets the number. A ruling on the form and on how the number is read, both the build's and ruled by nobody. A ruling on the live trim, which was worked out without the ring. A measure in a real browser: none is made. |
| 2 | A shut door's muffle | Nothing handed to the voice says a door is shut, so nothing is muffled by a door (src/sound/voice.ts). | The walk handing in which doors stand shut between a sound and the head; a ruling on that hand-over. |
| 3 | The life of the swamp | THE LIST AND THE RULE ARE BUILT on the lead's ruling SB-40 of Dec 14, 2026, point 7 (section 14): fifteen places and twelve cues in a file of their own (src/sound/life-places.json), each point held to the layout's own numbers by a test; a place sounds only while the walker stands in its area or in one the layout joins to it; a rare cue sounds a fifth as often; while the walk's unit is the escape none begins (the lead's ruling SB-43 of Dec 15, 2026, point 4, L1). HANDED to the walk's voice (src/sound/of-walk.ts, `voiceWorldOf`, takes the list's places where it is given none), so the page and the film's mix ask it. Until then: the sums stood (src/sound/life.ts) and no place of a thing of life was known to the walk. | Brandon's listening, which sets the gap, the fifth and the list itself: every number is a starting number set by count. The lead's row L5 (SB-43 of Dec 15, 2026, point 4): a case of the hearing in a real browser is built for it, by count, on the lead's ruling SB-51 of Dec 15, 2026, row 3 (section 14; tests/apart-sound/hearing-browser.test.mjs, case (g)), as of Dec 15, 2026, 1:41 AM MT by free sound's clock. It plays a made-up world with one made-up place of life and holds the count of beginnings; it reads no meter, and it does not play the walk's own places in a browser. |
| 4 | Speed and force choosing a cue's file and its level | The sum stands (src/sound/mixing.ts, `forceOf`); a cue of the walk carries no speed, so a cue's files are given in turn, by count. | The walk writing a speed with a cue event; a ruling on that, since it is the walk's contract. |
| 5 | A mechanism's start, loop and stop | src/sound/loops.ts is called by nothing; the walk gives a mechanism's loop as one cue, and it is played once, whole. | The walk telling the stretches in which the hands keep a thing moving; a ruling on that hand-over. |
| 6 | The reader of a take's event log | src/sound/events.ts is loaded by no file under src, pipeline or tools, only by its two tests (MEASURED by the builder's word search, Dec 14, 2026). The mix was built the other way (way two: it asks the voice tick by tick). | Nothing. RULED TO STAY by the lead (SB-39 of Dec 14, 2026, point 2: "It stays where it is with its two tests; nothing moves and nothing leaves."). Why: no source loads it, and the guard of the lead's ruling SB-21, point 3, reads the whole take through it (tests/apart-sound/take-events.test.ts), so a change of the shape of the walk's cue event reads red there. UNKNOWN: that the built page does not hold the file; the page was not built to see. |

The mix:

- The command's end for a cue with no place (3) is reached by no take at this head; it is held by made rows through the function the command calls. The first time a take holds a cue event without a place, that end is also held by one run of the command on that take (the lead, SB-33, point 3; audio/records/mix.md, section 7).

For the quality pass (the lead, SB-35, row 2):

- The placing's list in tests/sound/no-network-new.test.mjs, the files of pipeline/sound that stood before the new ones, was a list of names inside the first case and was held to no test of its own, where the added list of the mix's command is held to its test. Left as it was on the lead's word (SB-35, row 2): "right to leave it; it goes as one open row for the quality pass." BUILT ahead of the quality pass on the lead's word (SB-37, point 4 (iii)), as a test and nothing more: one case in that file, the last of its first group. It holds: each name of the list stands in the tree, once, and on neither list of the new files; the placing's test (tests/sound/no-network.test.mjs) stands in the tree, stands on one of the two lists of tests, and carries the three rows by which it reads the placing's command and every file it loads; every file of pipeline/sound the placing loads, worked out as that test works it out, is of the list; the files of the list the placing does not load are five by name (the buying's command, pipeline/sound/sound.mjs, and lib/buy.mjs, lib/cause.mjs, lib/code.mjs, lib/service.mjs), each loaded by the buying's command and by no new file; four of the five stand among the files that reach out, which no new file may load, and the fifth (lib/cause.mjs) is read in the case itself: no fetch, no address, no program started, no word of the secret, no module that opens an address, and it loads nothing the placing's test does not read. Not held, and not to be held by a test: that the buying's command makes no network call; it is the command that buys. No source is changed and no test that stands on main is changed; in the first case one row now takes the list from above the cases instead of writing it out, with the same names. Waits on nothing.

The next blind test's form (the lead, SB-31, point 4 (c)):

- No measure of a clip is printed by letter. Until Brandon has picked, nothing of the sampler or of the listening file is changed or made again, and nobody sets what the sampler printed beside the ledger's rows.

The reader's small rows, none a fault by its reading:

- (a) The sharpness of the low-pass is left at the browser's own value, so one number of a muffled sound stands in no key. Waits on: a ruling whether it becomes a key.
- (b) The help of the sampler tool names two of its five forms. Waits on: Brandon's pick; nothing of the sampler is changed before it.
- (c) src/sound/of-walk.ts gives every file of a cue the sound list's length, not the pack's own. Waits on: the first pack; the open row of section 5 on the length of a sound.
- (d) src/sound/page.ts keeps the ticks that pass while the voice is made by the state object handed in; whether the run makes a new state each tick the reader could not tell from those rows. READ AND HELD on the lead's word (SB-37, point 4 (i)). By reading: the page hands `run.state` at each tick (src/capture/interface.ts); the run stands at what its seam's step gave and copies and writes nothing (src/capture/world.ts); the walk's step builds its state anew and gives it back (src/walk/state.ts, `stepState`). By test, every state frozen whole as it is made (tests/sound/frozen.ts), so that a write into a state made before throws where it is written: the short take of the landing, the page's run driven and played, and the door itself, in tests/sound/kept-state.test.ts; the whole take in tests/apart-sound/live-whole.test.ts. No write was found, and no source is changed. Not held: a walk that is neither of the two takes, so a write some folder's code would make only on another way through the world. Waits on nothing.
- (e) src/sound/life.ts counted every place's plays from 0 at every tick, so its work grew with the walk's length; the result was the same. BUILT on the lead's word (SB-37, point 4 (ii)): for each stream handed in and each place under it the file remembers how far the counting has come, and an asking that lies after that goes on from there; any other asking, and a place whose gap or cues are not the ones counted with, is counted from 0 again. Every answer is held to the counting from 0, which tests/sound/life.test.ts keeps as its measure; a walk asked tick by tick makes each place's stream once and draws each play once. Still as it was: no place of a thing of life is handed in (row 3 above), so no walk reaches these rows yet. Waits on nothing.
- (f) Where more sounds that may not give way are asked than the bound allows, src/sound/voice.ts names it and goes on over the bound. RULED by the lead (SB-39 of Dec 14, 2026, point 3): "The behaviour stays as it stands in both"; "one check is added in each of the two test files"; "through the two kept takes no tick names either fault." The checks: one case each in tests/sound/live.test.ts and tests/apart-sound/live-whole.test.ts, with the fault's wording held in tests/sound/two-faults.ts and asked of the voice on a made row (section 3). Waits on nothing.
- (g) A set-back whose cause the config does not have is named and left silent, not stopped on. RULED by the lead (SB-39 of Dec 14, 2026, point 3), in the same words as (f): the behaviour stays, and the same two cases hold that through the two kept takes no tick names it; its wording too is held in tests/sound/two-faults.ts and asked of the voice on a made row. The voice prints whatever cause it was handed, so the pattern takes whatever stands there; made rows with a cause of -1 and of 1.5 show the check catching a cause under 0 and one that is not whole (the lead's ruling SB-42 of Dec 14, 2026, point 3 (b); until then the pattern took digits alone, and such a cause would have been named by the voice and not caught by the two takes' cases). Waits on nothing.
- (h) Section 5 of this record said of `mix` "the 25 paths the sums read"; src/sound/config-paths.ts holds 32 paths at 352def50e, 29 of `mix` and 3 of `danger`, by the reader's count and by the builder's. TURNED on the lead's word (SB-36, point 3 (a)): section 5 now names the 32, the 29 and the 3. Waits on nothing.

## 13. The room's ring: built on the lead's ruling SB-39 of Dec 14, 2026, point 5

The ruling: "I RULE A STARTING NUMBER, as I ruled the number of voices at once: minus 12 dB, one number for all rooms alike. It is a starting number, not judged by ear by anyone; Brandon sets it by listening later", "and the config's note says so in those words". The number is `mix.roomRingDb` of config/showcase.json, -12, with its note beside it. Nobody has heard a ring: how it sounds is UNKNOWN until Brandon has listened.

What is built:

- The sum (src/sound/ring.ts, `ringOf`): of a room's two times, which the voice works out as before (src/sound/mixing.ts, `roomOf`), and the config's number it gives three numbers: the delay between two echoes, what each echo is of the one before it (the feedback), and what the first echo is of the sound.
- The page (src/sound/device.ts): once the limiter stands, every sound goes to the limiter as before and beside it to one bus; a room asked gets a send from that bus, one delay fed back through a gain, and one gain from the delay to the limiter. The send of the room asked is led to 1 over one tick and the send of every other room to 0, so a room that is left rings out and takes in nothing new. A room asked again has its ring already. src/sound/page-voice.ts hands the device the sum with the config's number.
- The film's mix (pipeline/sound/lib/mix-core.mjs, `LaidSound` with `ring`; pipeline/sound/mix.mjs): the same three numbers of the same sum, laid sample by sample, the sends led alike. Its record names every room rung (audio/records/mix.md, section 8).

THE FORM IS NOT RULED. It is the form section 5 of this record held as proposed since the ruling SB-12: one delay of the length of the room's first echo, fed back so that the ring is 60 dB down after the room's ring length (the rule the ring length is worked out by names that time so). What a room gives back is a row of echoes, one each delay. It is the build's, heard by nobody.

HOW THE NUMBER IS READ IS NOT RULED. The build's reading: the number says how far the whole ring stands under the sound itself by energy, the sum of the squares of all its echoes against the square of the sound. So a room that rings long and a room that rings short stand alike under the sound, as "one number for all rooms alike" asks; the long one has the fainter first echo.

MEASURED by sum on Dec 14, 2026, at the config's -12 (the rooms as the voice works them out of the layout's boxes and the config's faces; each room with its own floor and, where the water may rise, with water; printed by a scratch file outside the tree, pinned by no test):

| room | floor | ring length, s | first echo, ms | feedback | first echo, of the sound | a steady tone in step, with its ring, over the tone alone, dB |
| --- | --- | --- | --- | --- | --- | --- |
| landing | water | 1.10 | 58.02 | 0.6938 | 0.1809 | 4.03 |
| boardwalk | water | 0.66 | 39.14 | 0.6640 | 0.1878 | 3.86 |
| crossing | water | 0.61 | 36.50 | 0.6599 | 0.1887 | 3.83 |
| causeway | water | 0.58 | 34.95 | 0.6576 | 0.1892 | 3.82 |
| gate | stone | 0.37 | 24.35 | 0.6343 | 0.1942 | 3.70 |
| gate | water | 0.37 | 24.35 | 0.6351 | 0.1940 | 3.70 |
| logrun | stone | 1.25 | 9.66 | 0.9482 | 0.0798 | 8.10 |
| logrun | water | 1.32 | 9.66 | 0.9507 | 0.0779 | 8.23 |
| roots | stone | 5.64 | 16.33 | 0.9802 | 0.0498 | 10.91 |
| roots | water | 6.42 | 16.33 | 0.9826 | 0.0467 | 11.31 |
| flooded | water | 5.07 | 12.96 | 0.9825 | 0.0468 | 11.30 |
| sideroom | stone | 3.03 | 8.77 | 0.9802 | 0.0498 | 10.91 |
| sideroom | water | 3.41 | 8.77 | 0.9824 | 0.0469 | 11.28 |
| heart | stone | 0.43 | 27.92 | 0.6355 | 0.1940 | 3.71 |
| heart | water | 0.43 | 27.92 | 0.6362 | 0.1938 | 3.71 |
| escape | open | 1.11 | 80.23 | 0.6063 | 0.1998 | 3.56 |
| escape | water | 1.53 | 80.23 | 0.6963 | 0.1803 | 4.05 |

- A broad sound and its ring together stand 0.27 dB over the sound alone, by power, in every room (held by tests/sound/ring.test.ts).
- A steady tone is not held by that sum. At a pitch whose period goes a whole number of times into the delay the echoes come back in step and add up: the last column, 3.56 dB at the least and 11.31 dB at the most (the hall of roots with water). At other pitches less, and at some the ring takes away.
- THE LIVE TRIM (section 11, `mix.live.trimDb`) was worked out without the ring: the highest sum of the gains asked, which tests/apart-sound/live-whole.test.ts bounds, counts the asks' gains alone and no ring. The key is not this builder's to open. The limiter stands behind the ring's last gain, so what the ring adds goes through it.

NOT MEASURED: the ring in a real browser. The hearing (section 8) hands its device no door for the ring, and the context it hands gives no delay; it has no case of the ring. In node the device is held against a made-up audio context (tests/sound/device-ring.test.ts): which nodes are made, what they are joined to, and the numbers they are given.

As it stands and ruled by nobody:

- A context that gives no delay rings no room, and the device says nothing of it. A ring that cannot be made is said once ("The room's ring is not made: ..."), no ring is tried again, and the sounds sound on.
- The page takes a room's delay in seconds; the mix lays it at the nearest whole number of samples, and at one sample where it is shorter than half of one.
- A sound that began in the room left is no longer sent to that room's ring once its send has come to 0, and is sent to the ring of the room entered.

The tests: tests/sound/ring.test.ts (8 cases, the sum and its text), tests/sound/device-ring.test.ts (6, the device), tests/sound/mix-ring.test.mjs (9, the mix against a sum made anew), one case each in tests/sound/numbers.test.ts (the key and its note), tests/sound/page-voice.test.ts (the page hands the sum with the config's number) and tests/sound/mix.test.mjs (the command's record of the rooms rung). Each was seen red once on a copy broken by hand.

## 14. The life of the swamp: the list and the rule, built on the lead's ruling SB-40 of Dec 14, 2026, point 7; none begins in the escape, on his ruling SB-43 of Dec 15, 2026, point 4

The ruling: "THE LIFE OF THE SWAMP: my ruling by count and not by ear. Every number here is a starting number until Brandon has listened." How any of it sounds is UNKNOWN until Brandon has listened, and nothing here claims it.

What is built:

- THE LIST'S HOME (point 7 (f)): src/sound/life-places.json, a file of its own. Fifteen places and twelve cues of group L, "TAKEN as written: none struck, none moved, L08 left out" (point 7 (a)). Each place names a thing of the layout and holds the thing's centre as its point; two places (3 and 7) name a water too and hold the thing's place across and along at that water's height. None stands in the log run, in the side room or in the escape. The list's file holds names and numbers alone: the page loads it whole, so what it holds rides into the built site. The words that explain it (whose the numbers are, the way of rare, why place 8 is counted to the causeway) stand beside it in src/sound/life-places.notes.json, which nothing loads. FOUND AND MENDED on Dec 15, 2026: as first written the list's file held those words itself, and with the hand-over the built page carried them, a person's name among them; tests/core/site.test.mjs, a slow file that stands on main, read red by it ('holds none of the config's notes, quoted words or addresses of a service, but for the keys a folder's code reads': a built file of the page's voice named Brandon). That test was not changed. The words were moved out, and one case of tests/sound/life-places.test.ts holds the list's file to names and numbers alone, quickly.
- THE TEST OF ITS OWN (point 7 (f)): tests/sound/life-places.test.ts holds every point of the list to the layout's own numbers for the thing it names, number for number. It moves each thing of a copy of the layout by a hundredth of a metre, each of its three numbers, and reads that the place resting on it is named and no other; so a change of world/layout.json turns the test red.
- WHERE A PLACE IS HEARD FROM (point 7 (b), the builder's way (iii), ORDERED): "a place may sound only while the walker stands in its own area or in an area the layout joins to it. A sound that has begun plays to its end." The joins are read from the layout's own rows of doors, both ways (src/sound/life-places.ts, `joinedBy`): nine joins, and the escape, whose one row leads to itself, is joined to none. The area the walker stands in is the room of his state where the walk's row has one, else his unit, as the room's ring takes it (src/sound/voice.ts). A time of a place that comes while he stands elsewhere passes in silence and is not put off. Beyond `mix.distance.farM` a sound is not played, as before.
- THE ESCAPE (the lead's ruling SB-43 of Dec 15, 2026, point 4, L1): "while the walk's unit is the escape, no sound of life begins; one that began before plays on to its end." And: "The room's ring is not touched by this rule." Built so: the voice of a walk is handed the units in which no sound of life begins (src/sound/of-walk.ts, `NO_LIFE_BEGINS_IN`, the one name `escape`, read against the layout by `noLifeInOf`, which refuses a unit the layout does not have; `voiceWorldOf` hands it on as `noLifeIn`). At a tick whose state is of such a unit the voice begins no sound of life, whatever room the state has and wherever a place is heard from: it is the unit that is read there, not the room (src/sound/voice.ts). A time that comes there passes in silence and is not put off; the times and the lots of every place are drawn all the same, so what sounds after is what would have sounded. A sound that began before is a sound like any other and plays to its end. The beds, the cues of the walk and the room's ring are not read by this rule. A voice handed no such unit sounds as before. UNTIL THEN, as first built on point 7 (b): on the way back out a place was heard from the room the walker ran through, and seven sounds of life began in the escape of the first whole take (below).
- PLACE 8 ("For place 8 say which area you count it to, and why"): counted to the causeway. The layout names its trunk under the crossing; its point lies in the causeway's box and not in the crossing's, and the walker too is counted by where he stands; the sound list puts its one cue, L05, after the crossing. So it is heard from the causeway, the crossing and the gate. The test holds the boxes.
- THE GAP (point 7 (c); the lead's word SB-41): `mix.lifeGapSeconds` of config/showcase.json, least 20 and most 60 seconds, in the place of the planner's 4 and 20.
- RARE (point 7 (d)): "a cue the sound list calls rare (L04, L05 and L17 on your list) sounds about a fifth as often at its place as a cue not called rare would." Built as A WEIGHT OF THE CUE, by lots (src/sound/life-places.ts, `lotsOf`): every cue of a place has as many lots as the next; of the lots of a rare cue one in five names the cue and four are silent (src/sound/life.ts, `NO_SOUND`). Why this and not a gap of the place's own: places 2, 3 and 6 hold a rare cue beside one that is not, and a gap of the place would have made the cue beside it rare too; places 8 and 11 hold rare cues alone, and a weight among the cues alone would have left them as often as any place. The five (`rare.oneIn`) stands in the list's file; the config was not opened for it.

THE MEASURE BY COUNT (point 7 (e)), MEASURED by sum on Dec 14, 2026, and held by tests/sound/life-places.test.ts; a draw of the seed over 400000 seconds agrees with the sum within a twentieth in every area. For the area the walker stands in: the places that may sound, and the seconds between two beginnings of a sound of life on the average.

| area the walker stands in | places that may sound | seconds between two beginnings, gap 20 to 60 | the before: the same rule with the planner's gap of 4 to 20 |
| --- | --- | --- | --- |
| landing | 5 | 9.52 | 2.86 |
| boardwalk | 7 | 6.9 | 2.07 |
| crossing | 6 | 8.33 | 2.5 |
| causeway | 6 | 10 | 3 |
| gate | 4 | 16.67 | 5 |
| logrun | 2 | 33.33 | 10 |
| roots | 2 | 20 | 6 |
| flooded | 4 | 10 | 3 |
| sideroom | 1 | 40 | 12 |
| heart | 3 | 13.33 | 4 |
| escape | 0 | none | none |

- No area reads oftener than one beginning in 4 seconds with the gap of 20 to 60 (the lead's bound: "If any area reads oftener than one beginning in 4 seconds, tell me before you build further"); the test holds the bound.
- The before of the rule: all fifteen places heard from everywhere and no silent lot, as the sums stood, read one beginning in 0.8 seconds with the gap of 4 to 20, and one in 2.67 seconds with 20 to 60.
- No state of the walk stands in the escape with no room of its own (MEASURED over the walk's table, Dec 14, 2026), so by the rooms alone the row of the escape was the sum's and was never stood in: on the way back out the walker stood in the rows of the rooms. SINCE the lead's ruling SB-43 of Dec 15, 2026, point 4, L1, no sound of life begins while the walk's unit is the escape, whatever the room: "So the row escape 0 of your measure by count is true of the take as well." The rows of the rooms are true of the way in.

THE HAND-OVER: the voice of a walk takes the places of the list, each with the areas it is heard from by the walk's own layout, where it is given no list (src/sound/of-walk.ts, `lifeOfWalk` and `voiceWorldOf`). The page (src/sound/page-voice.ts) and the film's mix (pipeline/sound/mix.mjs) give none of their own, so both ask the life of the swamp by the same sums and the same seed. A list given is taken as given, an empty one too. With any list the voice of a walk is handed the unit of the escape as the one in which no sound of life begins. Held by tests/sound/life-places.test.ts and, through the whole take, by tests/apart-sound/live-whole.test.ts: every sound of life of the take begins while the walker stands in an area its place is heard from, with a cue of its place, and none begins at a tick whose unit is the escape.

MEASURED through the first whole take on Dec 15, 2026, with the rule of the escape (tests/apart-sound/live-whole.test.ts; printed at each run, not pinned: the walk is other builders' and may change):

- 41 sounds of life begin in the 689.9 seconds of the take. By cue: L01 5, L02 5, L05 1, L07 8, L10 7, L13 3, L14 2, L15 8, L16 1, L17 1. Two of the twelve cues of the list do not sound in this take, L04 and L06: every time of a place that drew one of them came while the walker stood where that place is not heard from (MEASURED on Dec 14, 2026, by a scratch print of the places' times, outside the tree).
- By the area stood in (sounds begun, seconds stood there, seconds a beginning): landing 2, 48.5, 24.3; boardwalk 8, 40.9, 5.1; crossing 7, 74.7, 10.7; causeway 4, 61.8, 15.4; gate 3, 50.5, 16.8; logrun 1, 55.6, 55.6; roots 6, 165.7, 27.6; flooded 6, 81.8, 13.6; sideroom 1, 48.6, 48.6; heart 3, 61.9, 20.6. The seconds stood there count the way in and the way back out together; the sounds begun are of the way in alone. This is one draw of the seed over short stays; the measure by count above is the average.
- THE ESCAPE in this take: 6893 ticks, 114.9 seconds, from tick 34502 to the last; no sound of life begins in it. By the walk's unit at the beginning the 41 read: landing 2, boardwalk 8, crossing 7, causeway 4, gate 3, logrun 1, roots 6, flooded 6, sideroom 1, heart 3. BEFORE THE RULE (MEASURED on Dec 14, 2026, the same take): 48 sounds of life, the seven more all begun while the unit was the escape: by cue L07 3, L10 2, L14 1, L15 1; by the room stood in crossing 2, causeway 1, logrun 1, roots 1, flooded 1, heart 1.
- Against the take before the hand-over: the voice asks 590 sounds to start where it asked 549, the 41 more; the most at once is 12 of the 24 allowed, as it was (13 while the seven of the escape sounded); nothing gives way, as before; no tick names a fault.
- THE LIVE TRIM (section 11): the trim the take asks reads 7.03 dB as before, the highest power sum at the same tick (14460, in the log run, of 12 sounds) and the highest plain sum at the same tick (13700, at the gate, of 11 sounds), both numbers unchanged. A side's plain sum stands over the ceiling at 1879 of 41394 ticks, as before the hand-over (1880 while the seven of the escape sounded). The config's number was not touched.
- The short take of the landing: its numbers of section 11 read as they did.
- THE HEARING in a real browser (section 8; tests/apart-sound/hearing-browser.test.mjs) was run anew with the hand-over and was green, 9 of 9. Its cases of the sums then played a made world that held no place of life (tests/apart-sound/hearing-page.ts); whether a sound of life begins in the few ticks of its two cases of the page's own door was not read. So no browser was then known to have played a sound of life: the page asks it by the same voice as the node's sums, and that was all that was held (the lead, SB-43 of Dec 15, 2026, point 4, L5: "taken as an open row: no browser is known to have played a sound of life"). Run once more with the rule of the escape, on Dec 15, 2026: green, 9 of 9. SINCE Dec 15, 2026, 1:41 AM MT by free sound's clock, on the lead's ruling SB-51 of Dec 15, 2026, row 3 ("A browser plays a made world that holds a place of life, and the case holds the count of beginnings there"): the made world of the hearing takes places of life where the test hands them in, and none where it hands none, as in its nine older cases; a tenth case, (g), hands it one made-up place with one cue of its own, heard from the unit the hearing stands in, presses a key, waits until the tone sounds, and hands the ticks of three of the longest gaps of the config in their order. It holds three counts to each other: the times of the place by the sums counted in node from 0 with a stream of the same seed and name (src/sound/life.ts); the sounds of life the sums in the page asked, each once and by the same names in the same order; and the rise of the count of beginnings that the device keeps (src/sound/device.ts) in the browser's own audio context; and that none was missed and none had no slice. MEASURED by one run of the file alone, Dec 15, 2026: 10800 ticks handed, 3 times by the sums in node, 3 sounds of life asked in the page, 4 beginnings counted by the device (the tone 1, the place 3), missed 0; the file green, 10 of 10, in 16.94 s. Seen red twice before it was green: with the made world still holding no place (no sound of life asked in the page), and with the place's cue given no slice of the pack (no beginning beside the tone's). WHAT THE CASE DOES NOT HOLD: the ticks are handed faster than the device's clock runs, so when on that clock a sound of life begins and how long it sounds are not held; no meter is read for it, so no level of it is held; the place and its cue are made up, so the walk's own fifteen places are not played in a browser by it (the page of the built site is the runner's).
