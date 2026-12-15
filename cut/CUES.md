# The cut list, in words

This file is made by `npm run cut -- --keep` from `cut/CUTLIST.json`, the config and the music map. It is not edited by hand: change the list and run the command again.

## How it is timed

- There is no music file yet (`music.file` reads "None yet"), so the cut lies on the marked grid: 120 beats a minute, 4 beats a bar, counted from frame 0 of the body. A bar is 2 seconds, which is 60 frames at 30 frames a second.
- Every shot is a whole number of bars, so every cut falls on a bar line. Bar line 0 is frame 0 of the body. Every cut is a hard cut.
- The body, which is the Without Prompt cut: 35 shots, 82 bars, 164 seconds (2:44), 4920 frames. The most it may be is 165 seconds (`film.bodySeconds`).
- The prompt opening stands before the body in the With Prompt cut only. It may be at most 15 seconds long and has no frames yet, because its text is not known. With it the film is at most 179 seconds; the limit is 180 (`film.maxSeconds`).
- The rough cut is made from the approved pictures alone. Each shot shows one picture, whole or with one slow move inside it. Nothing is drawn on a picture; the one thing over a picture is the first pick-up message.
- No picture is shown larger than it is. On every frame of every shot the window is at least 1280 by 720 of the picture's own pixels, the size of the rough cut; the smallest, in shot m5.2, is 1339 by 753.
- Where two shots in a row are drawn from one picture, the cut must read as a cut: at the cut the smaller window has at most 50% of its area inside the other, or one of the two is the picture whole. As it stands: m1.1 to m1.2 48%; m1.2 to m1.3 44%; m2.2 to m2.3 one is the picture whole; m3.2 to m3.3 42%; m5.1 to m5.2 one is the picture whole; m5.2 to m5.3 43%; m6.1 to m6.2 one is the picture whole; m6.2 to m6.3 34%; m6.4 to m6.5 one is the picture whole; m7.1 to m7.2 one is the picture whole; m8.4 to m9.1 one is the picture whole; m9.1 to m9.2 43%; m9.3 to m9.4 36%; m9.4 to end.1 one is the picture whole.

## The parts

| Part | Shots | Bars | Seconds | Seconds in `film.timing` | Starts at |
| --- | --- | --- | --- | --- | --- |
| 1. The boat arrives through fog and a wake crosses behind it. | 3 | 9 | 18 | 18 | 0:00 |
| 2. The first vine curtain is cut and the swamp opens up. | 3 | 7 | 14 | 14 | 0:18 |
| 3. The alligator passes the broken end of the boardwalk, and then you wade across. | 5 | 12 | 24 | 24 | 0:32 |
| 4. The stone door rolls aside. | 4 | 8 | 16 | 16 | 0:56 |
| 5. A rope is cut and a log crashes down. | 3 | 6 | 12 | 12 | 1:12 |
| 6. The spider drops out of the webs. | 5 | 11 | 22 | 22 | 1:24 |
| 7. Head under the water: fish and sunken statues. | 3 | 8 | 16 | 16 | 1:46 |
| 8. The idol is taken and the water bursts in. | 4 | 9 | 18 | 18 | 2:02 |
| 9. The run out, and the temple sinking behind the boat. | 4 | 9 | 18 | 19 | 2:20 |
| The ending: the last look back | 1 | 3 | 6 | 6 | 2:38 |
| The body | 35 | 82 | 164 | 165 | 0:00 |

## Before the body: the prompt opening

The prompt text is typed and the build runs on the screen. The text is Brandon's and is not known yet. A hard cut leads to frame 0 of the body. At most 15 seconds. No frames yet.

## Moment 1. The boat arrives through fog and a wake crosses behind it.

9 bars, 18 seconds.
The hit, "the wake crosses the water", lands on bar line 1, at 0:02 (frame 60), in shot m1.2.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m1.1 | 0:00 | 1 bar, 2 s | 0 to 59 | The landing | `S01` | Stands in the flat boat as it glides toward the rotten dock, and the fog drifts past. The head is held straight and looks ahead over the bow; the hands hang empty. | A slow push in: from the picture whole to 80% of its width about a point 60% across and 44% down. |
| m1.2 | 0:02 | 2 bars, 4 s | 60 to 179 | The landing; The alligator | `S01` | Turns the head and shoulders to look back over the water as the long wake of the alligator crosses behind the boat, and follows it across. | A slow drift: a window of 56% of the picture's width moves from a point 28% across and 70% down to a point 34% across and 66% down. |
| m1.3 | 0:06 | 6 bars, 12 s | 180 to 539 | The landing | `S01` | Turns back as the boat nudges the dock, steps off onto the planks and stops at the near mooring post. Pulls the machete out of the top of the post with the main hand; it comes free on bar line 3 of the shot, and the message goes. Then lifts the lantern off its hook on the same post with the other hand. | A slow push in: from 68% of its width about a point 66% across and 50% down to 50% of its width about a point 71% across and 43% down. The first pick-up message, "Take the machete.", floats beside the machete in the mooring post, at the landing, from the first frame of the shot until the machete is pulled out of the post, on beat 12 of the shot (floating words, warm white, soft shadow, no panel). |

## Moment 2. The first vine curtain is cut and the swamp opens up.

7 bars, 14 seconds.
The hit, "the curtain falls and the swamp shows", lands on bar line 13, at 0:26 (frame 780), in shot m2.3.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m2.1 | 0:18 | 2 bars, 4 s | 540 to 659 | In your hands | `T-A` | The place before the action. Walks the boardwalk to the first vine curtain, which hangs across the way and hides the swamp behind it. The main hand brings the machete up; the other hand holds the lantern up. | A slow drift: a window of 70% of the picture's width moves from a point 58% across and 50% down to a point 44% across and 55% down. |
| m2.2 | 0:22 | 2 bars, 4 s | 660 to 779 | The boardwalk; In your hands | `LOOK` | The action. Cuts through the vine curtain with two full strokes of the machete, the second finished before the cut. | A slow push in: from 62% of its width about a point 33% across and 36% down to 50% of its width about a point 30% across and 32% down. |
| m2.3 | 0:26 | 3 bars, 6 s | 780 to 959 | The boardwalk | `LOOK` | The picture's state, after the action. The third stroke opens the curtain. Lowers the machete as the cut vines fall, and stands still while the swamp opens up: black water, rays through the canopy, the stone heads and the temple far off. | A slow push in: from the picture whole to 84% of its width about a point 50% across and 50% down. |

## Moment 3. The alligator passes the broken end of the boardwalk, and then you wade across.

12 bars, 24 seconds.
The hit, "the alligator's eyes shine in the lantern light", lands on bar line 21, at 0:42 (frame 1260), in shot m3.3.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m3.1 | 0:32 | 3 bars, 6 s | 960 to 1139 | The boardwalk; The alligator | `S02` | Walks to the broken end of the boardwalk and stops at the last sound plank. The head follows the eye bumps and the faint wake far out in the water. | A slow push in: from the picture whole to 72% of its width about a point 55% across and 60% down. |
| m3.2 | 0:38 | 2 bars, 4 s | 1140 to 1259 | The alligator | `T-F` | Looks down as the alligator glides past just below the broken end, and lowers the lantern toward it: the eyes of the alligator shine back in its light. | A slow drift: a window of 50% of the picture's width moves from a point 72% across and 62% down to a point 62% across and 62% down. |
| m3.3 | 0:42 | 2 bars, 4 s | 1260 to 1379 | The alligator | `T-F` | Holds the lantern still over the water as the alligator slides under. | A slow push in: from 56% of its width about a point 30% across and 62% down to 50% of its width about a point 27% across and 62% down. |
| m3.4 | 0:46 | 2 bars, 4 s | 1380 to 1499 | The crossing | `S03` | Climbs down into the water and wades across, waist-deep, with the lantern held up in the other hand. Rings spread from the body; the head stays on the causeway steps ahead. | A slow push in: from the picture whole to 80% of its width about a point 50% across and 52% down. |
| m3.5 | 0:50 | 3 bars, 6 s | 1500 to 1679 | The causeway | `S04` | A bridging shot of the causeway, which has no moment of its own. Hooks the lantern on the belt with one motion, where it keeps lighting; the machete is in its sheath. Lifts the carved stone disc out of the shallows in both hands and climbs the worn steps out of the water. The shot ends at the top of the steps, before the vines that close the causeway. | A slow push in: from the picture whole to 80% of its width about a point 50% across and 50% down. |

## Moment 4. The stone door rolls aside.

8 bars, 16 seconds.
The hit, "the door starts to roll", lands on bar line 34, at 1:08 (frame 2040), in shot m4.4.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m4.1 | 0:56 | 1 bar, 2 s | 1680 to 1739 | The gate | `T-J` | The place before the action. Walks up to the temple front with the stone disc in both hands and stops before the round stone door, which vines still cover. | A slow push in: from the picture whole to 76% of its width about a point 50% across and 60% down. |
| m4.2 | 0:58 | 3 bars, 6 s | 1740 to 1919 | The gate | `S05` | The action. Sets the disc down on the paving, within reach. Hacks the vines off the door with four strokes of the machete; they fall to the paving. Sheathes the machete. | A slow drift: a window of 60% of the picture's width moves from a point 37% across and 46% down to a point 45% across and 52% down. |
| m4.3 | 1:04 | 2 bars, 4 s | 1920 to 2039 | The gate | `T-C` | The action. Lifts the stone disc in both hands, fits it into the socket of the door and turns it. | A slow push in: from the picture whole to 72% of its width about a point 48% across and 48% down. |
| m4.4 | 1:08 | 2 bars, 4 s | 2040 to 2159 | The gate | `S05` | The picture's state, after the action. Lets go of the disc and stands, the lantern on the belt, as the door starts to roll aside. | A slow push in: from 80% of its width about a point 50% across and 55% down to 60% of its width about a point 50% across and 57% down. |

## Moment 5. A rope is cut and a log crashes down.

6 bars, 12 seconds.
The hit, "the log hits the floor", lands on bar line 40, at 1:20 (frame 2400), in shot m5.3.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m5.1 | 1:12 | 3 bars, 6 s | 2160 to 2339 | The log run | `S06` | The place before the action. Stands on the sill just inside the door and watches the spiked logs swing across the corridor, one after another; the head follows the nearest one there and back. | A slow pull back: from 82% of its width about a point 50% across and 50% down to the picture whole. |
| m5.2 | 1:18 | 1 bar, 2 s | 2340 to 2399 | The log run | `S06` | The action. From the middle of the corridor, just inside the sill, cuts the rope of the first log with one stroke of the machete. | A slow push in: from 60% of its width about a point 30% across and 40% down to 54% of its width about a point 28% across and 38% down. |
| m5.3 | 1:20 | 2 bars, 4 s | 2400 to 2519 | The log run | `S06` | The picture's state, after the action. Looks down as the log hits the floor, then goes to the wall and walks round the fallen log along it. | A slow drift: a window of 62% of the picture's width moves from a point 44% across and 66% down to a point 50% across and 62% down. |

## Moment 6. The spider drops out of the webs.

11 bars, 22 seconds.
The hit, "the spider lands", lands on bar line 49, at 1:38 (frame 2940), in shot m6.4.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m6.1 | 1:24 | 3 bars, 6 s | 2520 to 2699 | The hall of roots | `S07` | The place before the action. Walks into the hall of roots with the lantern raised, and stands at the hanging roots; webs hang across the far end. Standing, he looks: the head goes up to the shafts of light from the roof holes and down the hanging roots again. | A slow pull back: from 78% of its width about a point 50% across and 45% down to the picture whole. |
| m6.2 | 1:30 | 2 bars, 4 s | 2700 to 2819 | The hall of roots | `S07` | The action. Cuts the hanging roots away from the wall with one stroke and holds the lantern to the mural they covered. | A slow drift: a window of 50% of the picture's width moves from a point 68% across and 50% down to a point 74% across and 50% down. |
| m6.3 | 1:34 | 2 bars, 4 s | 2820 to 2939 | The hall of roots | `S07` | The action. Cuts through the thin roots that hang across the hall with one stroke, walks on to the far end and cuts into the webs with one stroke. | A slow push in: from 60% of its width about a point 36% across and 50% down to 50% of its width about a point 42% across and 48% down. |
| m6.4 | 1:38 | 2 bars, 4 s | 2940 to 3059 | The spider; The hall of roots | `S08` | The picture's state, after the action. The giant spider drops out of the webs and lands. Backs up the hall to its near end, by the murals, as the spider comes after him; there it rears, and the head goes up with it. | A slow pull back: from 80% of its width about a point 50% across and 46% down to the picture whole. |
| m6.5 | 1:42 | 2 bars, 4 s | 3060 to 3179 | The spider | `S08` | At the near end of the hall, thrusts the lantern forward so that the spider flinches from its light, steps in and strikes it with the machete. | A slow push in: from 70% of its width about a point 52% across and 55% down to 55% of its width about a point 52% across and 52% down. |

## Moment 7. Head under the water: fish and sunken statues.

8 bars, 16 seconds.
The hit, "the head goes under the surface", lands on bar line 57, at 1:54 (frame 3420), in shot m7.3.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m7.1 | 1:46 | 3 bars, 6 s | 3180 to 3359 | The flooded room | `S09` | Comes down the stair into the dark water and wades to the foot of the stair, waist-deep, the machete in the main hand and the lantern in the other. There hooks the lantern on the belt, so that the other hand is free for the rings. | A slow pull back: from 80% of its width about a point 55% across and 48% down to the picture whole. |
| m7.2 | 1:52 | 1 bar, 2 s | 3360 to 3419 | The flooded room | `S09` | Wades to the kerb of the pool at the edge of the landing and bends down toward the ring that is under the water, the lantern on the belt and the machete in the main hand, and holds with the face at the surface. | A slow push in: from 62% of its width about a point 45% across and 66% down to 55% of its width about a point 45% across and 70% down. |
| m7.3 | 1:54 | 4 bars, 8 s | 3420 to 3659 | The flooded room | `S10` | The head goes under the surface. Under it: green murk lit from above, small fish that turn together and scatter from the hand, sunken statues and glints of gold. The other hand reaches the ring of the head under the surface, closes on it and pulls it, the first ring; the machete stays in the main hand. | A slow drift: a window of 80% of the picture's width moves from a point 42% across and 50% down to a point 58% across and 50% down. |

## Moment 8. The idol is taken and the water bursts in.

9 bars, 18 seconds.
The hit, "the water bursts in", lands on bar line 68, at 2:16 (frame 4080), in shot m8.4.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m8.1 | 2:02 | 3 bars, 6 s | 3660 to 3839 | The heart | `S12` | The place before the action. Walks into the heart, the chamber open to the sky, and stops before the tree that has grown up through the altar; the head finds the idol held in its roots. | A slow push in: from the picture whole to 75% of its width about a point 48% across and 50% down. |
| m8.2 | 2:08 | 2 bars, 4 s | 3840 to 3959 | The heart | `S12b` | The action. Cuts the roots away from the idol with one stroke of the machete. | A slow drift: a window of 80% of the picture's width moves from a point 45% across and 50% down to a point 55% across and 50% down. |
| m8.3 | 2:12 | 2 bars, 4 s | 3960 to 4079 | The heart | `T-D` | The action. Sheathes the machete and lifts the idol out of the roots with the main hand. | A slow push in: from the picture whole to 75% of its width about a point 42% across and 50% down. |
| m8.4 | 2:16 | 2 bars, 4 s | 4080 to 4199 | The escape | `S13` | The picture's state, after the action. Turns from the tree as it groans and the water bursts in from every side, and starts to run, the idol in the main hand, the lantern on the belt and the other hand free. | A slow pull back: from 80% of its width about a point 50% across and 55% down to the picture whole. |

## Moment 9. The run out, and the temple sinking behind the boat.

9 bars, 18 seconds (`film.timing` gives 19: 1 less, the nearest whole number of bars that keeps the body inside its limit).
Whole bars stand. The cut list is in whole bars (`kit/08-BUILD-ORDER.md`, line 76; `kit/05-ARCHITECTURE.md`, line 213), and every bar line is a beat of the grid (`kit/01-BRIEF.md`, line 134). The seconds of `film.timing` are starting values: they stand last among the fitting priorities and are open to tuning (`kit/01-BRIEF.md`, lines 141 and 220). This is the lead's reading (Dec 2, 2026); it goes to the manager, and nothing waits for an answer.
The hit, "the temple goes under", lands on bar line 76, at 2:32 (frame 4560), in shot m9.4.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m9.1 | 2:20 | 2 bars, 4 s | 4200 to 4319 | The escape | `S13` | Runs back through the hall of roots as it comes down: blocks fall ahead, torrents cross the floor, and the head turns back to the temple once on the way out. | A slow drift: a window of 55% of the picture's width moves from a point 30% across and 56% down to a point 36% across and 52% down. |
| m9.2 | 2:24 | 2 bars, 4 s | 4320 to 4439 | The escape | `S13` | Reaches the round door, at the end of the log run, as it rolls shut, steps to the side and goes through the last gap. | A slow push in: from 60% of its width about a point 68% across and 58% down to 50% of its width about a point 58% across and 60% down. |
| m9.3 | 2:28 | 2 bars, 4 s | 4440 to 4559 | The escape; The alligator | `S14` | At the foot of the causeway flight, where the boat waits, steps into it and turns to look back as the wave rolls out over the water; two alligators scatter from the wave in the water of the crossing as the boat passes. | A slow drift: a window of 55% of the picture's width moves from a point 36% across and 70% down to a point 62% across and 70% down. |
| m9.4 | 2:32 | 3 bars, 6 s | 4560 to 4739 | The escape | `S14` | Stands in the boat as it drifts away, looking back, the idol in the main hand, as the temple front goes under the water. | A slow push in: from 62% of its width about a point 52% across and 34% down to 50% of its width about a point 52% across and 33% down. |

## The ending: the last look back

3 bars, 6 seconds.
The hit: none; the picture holds.

| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| end.1 | 2:38 | 3 bars, 6 s | 4740 to 4919 | The escape | `S14` | The last look back from the boat, held still: only the crown of the tree is above the water, and the idol is in the hand. | The picture whole, held still. |

## To know when reading it

- A picture shows a place at one moment, after what the walker did there (settled point SP1). The rough cut has no picture of a place before the action, so a shot marked as the place before, or as the action, is drawn from the picture of the same place or of the thing in hand, and the words say what the film will show.
- The thing pictures (`T-A`, `T-C`, `T-D`, `T-F`, `T-J`) stand in the rough cut for a close view of the thing. In the film those seconds are seen from the performer's eyes, in the world.
- The first vine curtain is not in any picture. Shot m2.2 shows the hanging vines of `LOOK`; shot m2.3 is `LOOK` as Brandon picked it, with the cut vines on the planks.
- No picture shows the water bursting into the heart. Shot m8.4 uses `S13`, which shows the hall of roots coming down. `S13` stands for the look of the collapse and not for where the round door is: the door is at the gate.
- The ending holds `S14`, which shows the temple part-way down. The film ends with only the crown of the tree above the water (settled point SP12); no picture shows that last state.
- The causeway has one bridging shot, m3.5, inside the seconds of moment 3; it ends at the top of the steps. The cut through the thick vines that close the causeway is in the world and not in the film (`kit/01-BRIEF.md`, line 110: "The film does not have to show them"). The side room has no shot.
- The world floats a message beside each thing the walker must carry. The body of the film shows the first only, "Take the machete." (`kit/01-BRIEF.md`, line 108: "No other words appear in the body."). The take of the film is recorded with the others, such as "Take the lantern.", not drawn, by a switch that belongs to the take alone and that the world a visitor walks never reads; the switch is logged with the take (the manager's ruling, Dec 2, 2026, 9:51 PM MT, for both builds).
- Shot m2.3 shows `LOOK` whole, and `LOOK` has an alligator in the water. That alligator is not the film's: in the film the alligator is first seen far off from the broken end, in shot m3.1 (settled point SP6), and `LOOK` is not the target for its alligator, its vine stems or its carved heads (settled point SP14).
- The entry of `S08` in `keys` says the spider is reared in the webs at the far end of the hall of roots. The layout puts the fight at the near end of the hall, 9.6 m back from the cut webs (`settled`, the layout; `kit/02-SUBJECT.md`, line 82), and shots m6.4 and m6.5 follow the layout.
- No picture settles which side the main hand is (`hands.note`), so the list says the main hand and the other hand and never a side.
- Every hit lands on the first frame of a shot here, so that it reads as a cut in a silent rough cut. In the film a hit may land inside a shot, on a bar line.
