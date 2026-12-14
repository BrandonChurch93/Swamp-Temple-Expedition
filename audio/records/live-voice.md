# Swamp Temple Expedition: the live voice, open points

The record of what the live voice (src/sound/voice.ts, src/sound/live.ts, src/sound/of-walk.ts) leaves open, as it was built in stage one on the lead's rulings of Dec 14, 2026, 3:57 PM MT. No sound was made or heard for it: every word here is about what the code asks, and nothing here says how anything sounds. Listening status: UNKNOWN.

## 1. A08, Insects at the lantern: the kit's row and the sound list differ. OPEN, the lead rules it when Brandon has heard the sounds.

- kit/12-SOUND.md, the beds' table: "| A08 Insects at the lantern | A small swarm circling the glass. On the lantern, outside. Units: `hands`, outside |"
- sound/cues.json, the row of A08, `description`: "A small swarm circling the glass. On the lantern while it is held up, where the insects are: outside, in the hall of roots and in the heart."
- The lead's ruling, point 2: "reading 1, and the kit's row binds. Outside means: the unit of the state the walker stands at, or its room where the row has one, is a unit of A01. Take that from the one list A01 uses, not from a second copy, so that the two cannot drift apart. The words of sound/cues.json about holding the lantern up, the hall of roots and the heart differ from the kit's row: change neither file. The difference goes to the records as an open point; I rule it when Brandon has heard the sounds."
- As built: the bed holds while the walker stands outside by that rule (src/sound/triggers.ts, `isOutside`, from the units of the row A01 of src/sound/beds.ts) and the lantern lights anywhere (src/sound/of-walk.ts, `lightAt`): in the hand, at the belt, found or set down. It does not wait for the lantern to be held up, and it does not hold in the hall of roots or in the heart.
- Neither file was changed.

## 2. What else stands open

- Faces of rooms (src/sound/faces.ts): five faces come out with a largest share that is none of open, water and stone (boardwalk z+, crossing x+, crossing z+: `tree`; roots z-, roots z+: `root`). By the lead's rule the build stops there: the rooms boardwalk, crossing and roots are handed no faces, and the live voice asks no room for them, until the lead has ruled those faces.
- The gate's floor and the log run's z- face: the largest single kind is water and open, while the three kinds that count as stone, taken together, hold more. Built by the single kind, as the rule is worded.
- The landing: the config's `mix.rooms` row gives a length of 28 m, the layout's box is 42 by 46 by 18.2 m. The room's size is taken from the layout's box, by the config's own note ("the layout wins if the two ever differ").
- Placed beds with no place in code: A04, A10, A11, A18. They are left out and named among the faults of every tick they would hold.
- The life of the swamp (src/sound/life.ts): no places are handed in, so none of it is asked.
- A shut door between a sound and the head: nothing handed to the voice says so, so nothing is muffled by a door.
- The cross-over of beds begins at the tick the walker's unit changes and is done `mix.bedCrossM` metres on: the walk tells when an edge is passed, not how far ahead one lies.
- The walk's own table of `beds` differs from the kit's table for A13, A15, A16, A17, A18 and A19. Built by the kit's table (src/sound/beds.ts).
- The loops of mechanisms M02 and M06 are asked once, whole, as src/capture/cue-sound.ts does.
- In the escape, a room's floor counts as water from the tick the escape's moving sheet stands over the layout's `floor_y` of that room.
- Lengths of sounds in stage one come from the sound list (`seconds`, `files`); the pack's own index is read in stage two.
- How many sounds may be asked at once: the kit has no row and the config no key. Proposed to the lead; not built.
- Stage two (src/main.ts, a real browser, a device) is not begun: it waits for the lead's word.
