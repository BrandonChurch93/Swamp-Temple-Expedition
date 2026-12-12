# The lid's colour, in words first (the deputy's note n4484, point 1)

Written 6:53 AM MT, Dec 12, 2026. Nothing is built yet: these are the words, for a yes.

## T-B's numbers and ours (MEASURED, `colour.txt`; ours on the ring's still, phone, 1360 by 765)

| where | mean red, green, blue | green less red | red less blue | light, 10th to 90th of a hundred |
|---|---|---|---|---|
| T-B, the lid (1230,95,1490,140) | 59.1, 57.9, 60.9 | -1.1 | -1.8 | 8 to 128 |
| ours, the lid's dome (325,292,400,304) | 45.8, 50.1, 49.1 | +4.3 | -3.2 | 38 to 57 |
| ours, the lid with its rim (320,295,405,310) | 50.0, 49.4, 46.5 | -0.7 | +3.6 | 38 to 61 |
| ours, the hood under it (305,340,400,370) | 78.5, 75.5, 76.8 | -3.1 | +1.7 | 48 to 99 |
| T-B, the hood (1200,200,1500,300) | 82.5, 77.8, 74.7 | -4.7 | +7.8 | 35 to 112 |

- T-B's lid is a charcoal with no colour to speak of: red, green and blue within 3 of each other, green the least.
- Ours on the dome has green over red by 4.3 and blue over red by 3.2: that is the blue-green. The wider box, which takes in the rim, shows none (red over blue by 3.6); the hood's tin under it shows none.
- The sheet is not where the blue-green comes from. STATED from `tools.json`: the lid's metal is 0.05, 0.047, 0.045 (a grey, hardly warm), its grain 0.09, 0.09, 0.0927, its pits 0.012 three times. The dome faces up and takes the colour of the world's light from above; that light is the look's, not the hands'.
- T-B's lid also runs from far darker to far lighter (8 to 128) than ours (38 to 57): a hard light from the side in the picture, a soft one in the world. That is not this mend.

## The mend, in words

- The lid's colour alone, in the sheet alone: the lid's metal and its grain warmed, red up by about a tenth and blue down by about a twentieth (the metal towards 0.055, 0.047, 0.043; the grain towards 0.099, 0.09, 0.088), so that under the world's light the dome reads as a charcoal with green no higher than red. The pits stay.
- The aim, to be MEASURED on the dome's box after: green less red at or under 0 (T-B's -1.1), red less blue between -2 and +2 (T-B's -1.8), the mean light not under today's.
- One trial still, then at most one more step of the same two colours.
- What it would move: `rusted-tin.colour.png`; the lid, the neck under it and the wire ring wear that metal, so all three warm together. No shape, no hold. Whether `lantern.glb` changes by a byte is said MEASURED in the hand-in.
- What it would not do: change the world's light, or the hood's tin.
- On a branch of its own on top of the ring `767473f08`.

## Built (written 7:28 AM MT, Dec 12, 2026; the deputy's yes: n4511, point 3)

Head: `agent/hands-lidcolour` `3777402d6`, one commit on the ring's head on main `0f7ac82d2`. Script: `agent/hands-bake` `9b0d450e` (tools take k195). No test edited. Not looked at by the deputy; the hands stay 4.

- Two steps, as allowed. The first (red up a tenth, blue down a twentieth) left green over red by 1.7 on the dome. The second and last: the lid's metal 0.059, 0.0465, 0.045 and its grain 0.1061, 0.0891, 0.0927: red up about a sixth, green down a hundredth, blue as it was. The pits stay.
- MEASURED on the dome's box (325,292,400,304) of the phone's still, both stills on the same tree with main 65dcc1e81 in it (`colour-after.txt`):

| | mean red, green, blue | green less red | red less blue | mean light |
|---|---|---|---|---|
| before | 45.8, 50.1, 49.1 | +4.3 | -3.2 | 49.1 |
| first step | 48.4, 50.1, 47.4 | +1.7 | +1.0 | 49.5 |
| after | 50.5, 49.8, 49.0 | -0.8 | +1.5 | 49.9 |
| T-B's lid | 59.1, 57.9, 60.9 | -1.1 | -1.8 | 58.4 |

- The aim: green less red at or under 0: met (-0.8). Red less blue between -2 and +2: met (+1.5). The mean light not under today's: met (49.9 against 49.1).
- Not gained, by my own eye and the numbers: in the wider box that takes in the rim (320,295,405,310) red stands over blue by 8.6 (3.6 before): the rim reads a little brown. The lid is still darker and flatter in light than T-B's (the world's light, not this mend). The hood's box is the same to the tenth (78.5, 75.5, 76.8).
- What moved: `rusted-tin.colour.png` (261,757 bytes before, 269,992 after). In `lantern.glb` the metal's colour in the file's head changes and nothing else (`glb-colour.txt`: every number of all six materials' points the same; 3,488,120 bytes before and after). The neck and the wire ring wear the same metal and warm with it. No shape, no hold: `src/hands/things.json` unchanged.
- Checks on the head: `tsc` rc 0; `npm run parts` rc 0; `npm run parts -- --check` rc 0; the quick set 42 files, 415 tests passed, 111 s, before the push. person-coarse not run again: the head changes a sheet and the hands' records only.
- Pairs, unmarked: `colour.pair-close.png` (1320 by 440: before | after | T-B), `colour.pair-phone.png` (582 by 495: before | after).
