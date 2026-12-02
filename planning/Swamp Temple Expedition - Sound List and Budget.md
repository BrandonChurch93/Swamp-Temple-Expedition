# Swamp Temple Expedition - Sound List and Budget

December 1, 2026, 7:37 PM MT. Draft for Brandon, written by the Desert/Swamp VR manager. Manager chat: https://www.perplexity.ai/computer/tasks/e3024a60-59ab-4d07-9194-addf68eb2230 . Repo: https://github.com/BrandonChurch93/Swamp-Temple-Expedition

Changed December 1, 2026, 11:59 PM MT: U01 and U02 changed in words only. A pick-up message is floating letters and makes no sound, so these two rows are not bought. They stay in the list and in the counts so that no id or total shifts. No count, length or credit changed.

Changed December 2, 2026, 12:25 AM MT: U04 changed in words only, to name both things it is used for (the flood, and a fall off the broken end of the boardwalk). No count, length or credit changed.

Changed December 2, 2026, 6:48 AM MT: the sound model is now my pick, v3, the newer of the two. ElevenLabs has deprecated v2 and removes it on March 1, 2027 (STATED: https://elevenlabs.io/docs/overview/models). The model test is still made on both models and you still hear both, labelled A and B, and may overrule the pick by ear. Two lines changed: the last line under the model test, and step 1 of the order of spending. No count, length or credit changed.

Nothing has been generated. No ElevenLabs call of any kind has been made for this project, and none will be made until you give this project a number. The master plan is still on hold.

Labels: MEASURED is something read from a real result. STATED is something a source says that nobody here has tested. UNKNOWN is not known yet. PROPOSAL is my recommendation.

## What you are asked to approve

- A credit cap for this project's sound effects. PROPOSAL: 15,000 credits.
- The model. PROPOSAL: ElevenLabs Sound Effects v3, after a six-clip side-by-side test against v2 that you judge by ear. The test is inside the cap.
- Anything you want added to or taken off the list.

## The numbers

A cue is one sound event. A file is one recorded version of it. Steps on wet stone is one cue with six files, so no two steps in a row are the same.

| | Cues | Files | Seconds | Credits for one take of each |
|---|---|---|---|---|
| Must | 101 | 243 | 655.6 | 7,265 |
| Should | 49 | 107 | 199.1 | 2,214 |
| Could | 10 | 23 | 26.4 | 298 |
| Whole list | 160 | 373 | 881.1 | 9,777 |

- Must: the world feels wrong or dead without it. Should: adds life and polish. Could: small touches, first to go under a tight cap.
- The 21 loops are 4,103 of those credits. They are long because a short bed is heard coming round.
- Price used: 11 credits for each second asked for. MEASURED on your account, November 25 to 29, on 159 sound-effect calls in the Worst Job build. No model was set in those calls, so they ran on the default, v2. A loop costs the same as a one-shot.
- UNKNOWN: the v3 price on your account. STATED by a third-party test on a Free plan: v2 and v3 cost the same. The first call checks it. If the charge is not 11 a second, the run stops and I bring you new numbers before anything else is spent.

## The budget

| Line | Credits | What it covers |
|---|---|---|
| First pass | 9,777 | One take of every file on the list |
| Model test | 420 | Three sounds, each made once on v3 and once on v2 |
| Retakes | 2,803 | Second takes of sounds that fail, only after the whole first pass. 29 percent of the first pass |
| Held for your notes | 2,000 | Not touched until you have listened and said what to change |
| Cap | 15,000 | |

Why the retake line is that size:

- MEASURED on Worst Job: 22 of 159 sound-effect calls were later takes, 13 percent extra credits. Ten more first takes did not fit their cue and were rebuilt for free by layering paid takes.
- STATED by the third-party test: budget two or three takes for some prompts. Its door prompt came back as a rattle, as metal clicks and once as a dog.
- These lists are harder than Worst Job: long beds, creatures and collapses. So I have allowed roughly double the measured rate. UNKNOWN until the first pass is heard: the real failure rate.
- Free fixes come first: trimming, layering paid takes, and dropping a weak variation when the cue has enough others.

Other cap levels, if you want to spend less or leave more room:

| Cap | What you get |
|---|---|
| 10,000 | Must sounds only (101 cues, 243 files, 7,265 credits), the model test, 1,315 for retakes and 1,000 held for your notes. Left out: the owl, heron and far night birds, the alligator's bellow and breath, the snake, open-water and boat-hull beds, insects at the lantern, kit rustle, running steps, the journal and old tools, the wave reaching the boat. |
| 15,000 | Everything on the list, as in the table above. PROPOSAL. |
| 20,000 | Everything on the list, 6,803 for retakes (70 percent of the first pass) and 3,000 held for your notes. |

- The cap is a ceiling, not a target. Credits not used stay in your account.
- At the cap the paid calls stop, the best takes are kept, and I tell you what is missing with a number. The project keeps building with what it has.
- For scale: on November 25 the Worst Job build read your account's quota as 131,000 credits a month, reset December 25 (MEASURED then). 15,000 is about 11 percent of that. UNKNOWN: what is left today. I have made no reads, as your rule requires, and the account is shared with your other builds.
- Every status message on this project reports credits used out of the cap. Every call is written to a ledger in the repo before the next call is made.

## The model

PROPOSAL: Sound Effects v3 (`eleven_text_to_sound_v3`) for every sound in this project, unless your ear prefers v2 for a class of sound in the test.

- The v2, v3 and v4 you know are voice models. Sound effects run on their own two models, also called v2 and v3. There is no v4 for sound effects (STATED, ElevenLabs models page).
- Neither sound-effect model takes context. A call is one text prompt of up to 450 characters, a length, a loop switch and a prompt-influence setting. All the direction has to be in the prompt (STATED, ElevenLabs API reference and product guide).
- STATED by ElevenLabs: v3 follows prompts with several parts more closely, sounds more natural, and clips less on bright sounds. It calls v3 "an incremental update" and says results vary by prompt, so compare both on your own prompts.
- STATED: v2 is deprecated and will be removed on March 1, 2027.
- MEASURED on Worst Job (v2): some takes arrived clipped, with true peaks above full scale.
- UNKNOWN until you listen: which one sounds better for this world.

The test, six clips for your ears:

| Sound | Length | Credits on each model | Why this one |
|---|---|---|---|
| A01 Swamp at dusk, as a 15 second loop | 15 s | 165 | Wildlife and water in one bed, and the loop seam |
| C14 Spider hiss | 1.5 s | 17 | A creature, the class most likely to come out silly |
| M07 Round door stops | 2.5 s | 28 | Heavy stone with real weight |
| Total for both models | | 420 | |

- Same prompt, same length, one take on each model. The clips are labelled A and B without the model name so you judge by ear. I tell you which was which at the second review stop, or sooner if you ask.
- A test clip good enough to keep saves its first-pass call.
- Looping: ElevenLabs' own pages disagree on whether v3 supports the loop switch. The test bed settles it by measuring the seam. If v3 cannot loop, beds are made without the switch and joined end to start on this side at no cost, or made on v2 if you prefer its beds.
- The Swamp and Desert tests use different sounds, so together they give you twelve clips across a wildlife bed, fire, heavy stone, breaking pottery and both creatures.

Full research, with every source: `planning/ElevenLabs Sound Effects - Model and Price Research.md` in this repo.

## How every sound is made

- One sound per call, recorded close and dry, with no room echo. The engine adds the room, the distance and the direction, so the same pot sounds right in a small cell and in a great hall.
- Real materials and real sizes in every prompt. Every prompt ends by ruling out music, melody and voice.
- Creatures make only the sounds a real animal's body makes: legs, shell, air. No roars and no screams.
- No stingers, risers or title hits. That is the music's job, and the music is yours.
- Big moments are built from layers (the crack, the body, the rumble, the debris), each its own file. That is how a film does it, and it keeps the weight on laptop speakers as well as in a headset.
- Each big mechanism is a start, a moving loop and a stop, so it lasts exactly as long as your hands take.
- Variations: enough files that no two in a row are the same. The engine also shifts pitch and level a little each time.
- The length is always set, so the cost of every call is known before it is made.
- Free checks on every take before it is kept: length, clipping, silence, and the seam of every loop.
- How anything sounds is UNKNOWN until you listen. You get short reels by section, each sound shown by its code and name as it plays, so a note can be as short as "C14 again, drier".

## Order of spending

1. The model test, on both models. You hear it once, labelled A and B. The model is my pick, v3, and the rest of the list is bought on it without waiting for an answer. If one of the two sounds better to you, say so and the model is changed.
2. One take of every bed.
3. One take of every Must one-shot, key events first: the round door, the log run, the spider, the rings, the idol and the escape.
4. One take of every Should sound, then every Could sound.
5. Second takes of failed sounds, only after the whole first pass.
6. Your notes, from the held credits.

A cap that runs short cuts from the bottom of this order, so the least important sounds go first.

## One set of files, two versions

- The showcase film and the Quest version use the same files. There is no second sound budget for Quest.
- The film is mixed from these files in separate stems under your music, so sound can change without rendering the picture again.
- The Quest version gets smaller copies made on this side for free: short sounds in mono so the headset can place them, long beds loaded by area.

## The list

Type: loop plays round and round, one-shot plays once. Credits are for one take of every file in the row.

### A. Beds

Loops that never stop. Each area plays two or three at once, at different lengths, so the pattern does not come round. 19 cues, 20 files, 363 seconds, 3,993 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| A01 | Swamp at dusk | Frogs and insects in chorus, steady and wide, no single call standing out. Outside, all the way to the gate. Two takes joined into one long bed. | Loop | 30 | 2 | 660 | Must |
| A02 | Insect layer | Crickets and katydids, higher and closer. Outside, over A01. | Loop | 22 | 1 | 242 | Must |
| A03 | Canopy air | Light wind through leaves and hanging moss. Outside. | Loop | 26 | 1 | 286 | Must |
| A04 | Water on wood | Slow lapping against posts, planks and roots. Placed at the dock, the boardwalk and the causeway edge. | Loop | 15 | 1 | 165 | Must |
| A05 | Open water | Soft surface movement all round you. The crossing. | Loop | 18 | 1 | 198 | Should |
| A06 | Boat hull | Water slapping under a flat wooden hull. Placed at the boat. | Loop | 10 | 1 | 110 | Should |
| A07 | Lantern flame | Soft hiss of an oil lantern, close. On the lantern, always. | Loop | 8 | 1 | 88 | Must |
| A08 | Insects at the lantern | A small swarm circling the glass. On the lantern, outside. | Loop | 8 | 1 | 88 | Should |
| A09 | Temple air | Big wet stone rooms, slow air, no events. Inside. | Loop | 28 | 1 | 308 | Must |
| A10 | Drips | Irregular drips in a stone chamber. Inside, placed. | Loop | 20 | 1 | 220 | Must |
| A11 | Log run ropes | Thick ropes and timber creaking under load. Placed in the log run. | Loop | 10 | 1 | 110 | Should |
| A12 | Flooded room | Water lapping on stone walls, hollow. The flooded room. | Loop | 20 | 1 | 220 | Must |
| A13 | Under the water | Muffled pressure, slow low movement, a few bubbles. Head under. | Loop | 16 | 1 | 176 | Must |
| A14 | The heart | Open roof, evening air, the leaves of the great tree high above. The heart. | Loop | 24 | 1 | 264 | Must |
| A15 | Flood roar | A great volume of water rushing through stone corridors. The escape. | Loop | 20 | 1 | 220 | Must |
| A16 | Rising water | Churning water close around the legs. The escape. | Loop | 12 | 1 | 132 | Must |
| A17 | Collapse rumble | Deep continuous rumble with grit falling. The escape. | Loop | 16 | 1 | 176 | Must |
| A18 | Falling grit | Grit and dust pouring from the ceiling. The escape, placed. | Loop | 6 | 1 | 66 | Must |
| A19 | After | Night swamp settling, disturbed water going calm. The last look back. | Loop | 24 | 1 | 264 | Should |

### L. Life around you

Single sounds placed in the world at random times and places, so the swamp never plays the same minute twice. 17 cues, 50 files, 75.4 seconds, 839 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| L01 | Bullfrog | Deep single croaks, placed round the water. | One-shot | 2 | 4 | 88 | Must |
| L02 | Tree frogs | Short high calls up in the trees. | One-shot | 1.5 | 4 | 68 | Must |
| L03 | Frog jumps in | A small plop as you come near. | One-shot | 0.8 | 3 | 27 | Must |
| L04 | Heron | A harsh squawk, far off, rare. | One-shot | 2 | 2 | 44 | Should |
| L05 | Owl | Far hoots, rare, after the crossing. | One-shot | 3 | 2 | 66 | Should |
| L06 | Night birds | Far calls. | One-shot | 2 | 3 | 66 | Should |
| L07 | Fish breaks the surface | Out on open water. | One-shot | 1 | 3 | 33 | Should |
| L08 | Mosquito by the ear | Rare, outside. | One-shot | 1.5 | 2 | 34 | Could |
| L09 | Moth taps the lantern glass | Rare. | One-shot | 0.5 | 3 | 18 | Could |
| L10 | Single drips | Into a pool and onto stone. Placed inside. | One-shot | 0.5 | 6 | 36 | Must |
| L11 | Bats burst out | Many wings and squeaks rushing past you. Hall of roots, once. | One-shot | 3 | 2 | 66 | Must |
| L12 | One bat passes | Inside, now and then. | One-shot | 1 | 3 | 33 | Should |
| L13 | Old timber creaks | Dock and boardwalk. | One-shot | 1.5 | 3 | 51 | Should |
| L14 | Living roots creak | Inside. | One-shot | 2 | 3 | 66 | Should |
| L15 | Grit falls | Inside. | One-shot | 1 | 3 | 33 | Should |
| L16 | Leaves stir in a gust | Outside. | One-shot | 3 | 2 | 66 | Could |
| L17 | Branch cracks far off | Rare. | One-shot | 2 | 2 | 44 | Could |

### C. Creatures

The alligator, the snake, the fish and the spider. 20 cues, 44 files, 73 seconds, 809 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| C01 | Alligator glides past | A heavy body moving through water, a soft wake. The boardwalk, and the wake in the film's opening. | One-shot | 4 | 2 | 88 | Must |
| C02 | Alligator slides under | Water closing over it. | One-shot | 2 | 2 | 44 | Must |
| C03 | Alligator breathes out | A low hiss at the surface. The crossing. | One-shot | 2 | 2 | 44 | Should |
| C04 | Alligator bellow | Deep and far, once, during the crossing. | One-shot | 4 | 1 | 44 | Should |
| C05 | Alligators thrash away | Tail slaps and splashes as the wave reaches them. The escape. | One-shot | 2 | 3 | 66 | Must |
| C06 | Something brushes past your legs | Under the water, during the crossing. | One-shot | 1.5 | 3 | 51 | Must |
| C07 | Snake slides over stone | The causeway. | One-shot | 2 | 1 | 22 | Should |
| C08 | Snake slips into the water | The causeway. | One-shot | 1 | 1 | 11 | Should |
| C09 | Small fish scatter | Heard with your head under. | One-shot | 1 | 3 | 33 | Should |
| C10 | Webs strain overhead | Just before the spider drops. | One-shot | 2 | 1 | 22 | Should |
| C11 | Spider lands | A heavy body and eight legs hitting stone. | One-shot | 1.5 | 1 | 17 | Must |
| C12 | Spider footfalls | Hard leg tips on stone, in quick runs. | One-shot | 1 | 5 | 55 | Must |
| C13 | Spider at rest | Low clicks and rasps. | One-shot | 2 | 3 | 66 | Should |
| C14 | Spider hiss | A dry rasping threat. | One-shot | 1.5 | 3 | 51 | Must |
| C15 | Spider rears | Legs lift and the hiss rises. The warning before each strike. | One-shot | 1.5 | 2 | 34 | Must |
| C16 | Spider strikes | A lunge, legs slamming the floor. | One-shot | 1 | 3 | 33 | Must |
| C17 | Spider hurt | A sharp recoil, legs scrabbling, a harsh rasp cut short. One for each machete hit. | One-shot | 1 | 4 | 44 | Must |
| C18 | Spider flinches from the lantern | A startled hiss and a scramble back. | One-shot | 1.5 | 2 | 34 | Should |
| C19 | Spider falls | Legs fold, a heavy slump, a last rasp. | One-shot | 3 | 1 | 33 | Must |
| C20 | Last twitches | Leg tips ticking on stone. | One-shot | 1.5 | 1 | 17 | Could |

### F. Feet, water and body

Every surface you cross, with enough versions that no two steps in a row are the same. 19 cues, 75 files, 72.4 seconds, 822 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| F01 | Boat deck | A hollow knock and the hull rocking. Landing and ending. | One-shot | 0.8 | 3 | 27 | Should |
| F02 | Old planks | Steps on wet boards. Dock and boardwalk. | One-shot | 0.5 | 6 | 36 | Must |
| F03 | Plank creaks | A board taking your weight. | One-shot | 1 | 4 | 44 | Must |
| F04 | Mud and shallows | By the causeway steps. | One-shot | 0.7 | 5 | 40 | Must |
| F05 | Climbing down into the water | At the broken end of the boardwalk. | One-shot | 2 | 2 | 44 | Must |
| F06 | Wading, waist-deep | One stride pushing through water. The crossing and the flooded room. | One-shot | 1.5 | 6 | 102 | Must |
| F07 | Wading fast, chest-deep | The escape. | One-shot | 1.5 | 4 | 68 | Must |
| F08 | Climbing out | Water pouring off you onto stone. | One-shot | 2.5 | 2 | 56 | Must |
| F09 | Wet stone | Causeway and temple floors. | One-shot | 0.5 | 6 | 36 | Must |
| F10 | Stone under a skin of water | The steps, and every floor once the flood starts. | One-shot | 0.6 | 6 | 42 | Must |
| F11 | Stone with leaf litter and roots | Hall of roots, the heart. | One-shot | 0.5 | 5 | 30 | Should |
| F12 | Running on wet stone | The escape. | One-shot | 0.5 | 5 | 30 | Should |
| F13 | Wet boots | A squelch for a while after wading. | One-shot | 0.6 | 4 | 28 | Could |
| F14 | Clothes and kit | Canvas, leather, a buckle, moving with the body. | One-shot | 1 | 4 | 44 | Should |
| F15 | Head goes under | The surface closes over your ears. | One-shot | 1.5 | 2 | 34 | Must |
| F16 | Head comes up | Water streams off and the air comes back. | One-shot | 2 | 2 | 44 | Must |
| F17 | Hand through water | Anywhere in water. | One-shot | 1 | 3 | 33 | Should |
| F18 | Bubbles | Under the water. | One-shot | 1.5 | 3 | 51 | Should |
| F19 | Pushing through hanging roots and moss | They drag across your shoulders and kit. | One-shot | 1 | 3 | 33 | Should |

### H. Machete and lantern

What your two tools do, including being dropped. 25 cues, 70 files, 54.7 seconds, 621 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| H01 | Machete pulled out of the post | The landing. | One-shot | 1.5 | 1 | 17 | Must |
| H02 | Machete out of the sheath |  | One-shot | 1 | 2 | 22 | Must |
| H03 | Machete into the sheath |  | One-shot | 1 | 2 | 22 | Must |
| H04 | Machete through air | Every swing. | One-shot | 0.5 | 5 | 30 | Must |
| H05 | Cuts a hanging vine |  | One-shot | 0.7 | 5 | 40 | Must |
| H06 | Chops thick vine | The causeway and the gate. | One-shot | 0.8 | 4 | 36 | Must |
| H07 | Cut vines drop | Leaves and stems falling, some into water. | One-shot | 1.5 | 3 | 51 | Must |
| H08 | Cuts a hanging root | Hall of roots, the heart. | One-shot | 0.7 | 4 | 32 | Must |
| H09 | Cuts web | Thick silk tearing. | One-shot | 0.8 | 4 | 36 | Must |
| H10 | Cuts a taut rope | The log run. | One-shot | 1 | 3 | 33 | Must |
| H11 | Cuts reeds | At the waterside. | One-shot | 0.6 | 3 | 21 | Could |
| H12 | Blade on stone | A miss, or a wall. | One-shot | 0.6 | 4 | 28 | Must |
| H13 | Blade bites wood |  | One-shot | 0.6 | 3 | 21 | Must |
| H14 | Blade through water |  | One-shot | 0.8 | 3 | 27 | Should |
| H15 | Blade into the spider |  | One-shot | 0.7 | 4 | 32 | Must |
| H16 | Machete dropped on wood |  | One-shot | 0.8 | 2 | 18 | Must |
| H17 | Machete dropped on stone |  | One-shot | 0.8 | 2 | 18 | Must |
| H18 | Machete dropped into water |  | One-shot | 1 | 1 | 11 | Must |
| H19 | Machete picked up |  | One-shot | 0.5 | 2 | 12 | Should |
| H20 | Lantern lifted off its hook | Wire handle squeaks, glass rattles. The landing. | One-shot | 1 | 2 | 22 | Must |
| H21 | Lantern clipped to the belt |  | One-shot | 0.7 | 2 | 16 | Must |
| H22 | Lantern unclipped |  | One-shot | 0.7 | 2 | 16 | Must |
| H23 | Lantern handle squeaks | As it swings in your hand. | One-shot | 0.7 | 3 | 24 | Should |
| H24 | Lantern set down or dropped on wood |  | One-shot | 0.8 | 2 | 18 | Must |
| H25 | Lantern set down or dropped on stone |  | One-shot | 0.8 | 2 | 18 | Must |

### P. Things you pick up

Loose things, the disc and the idol. 15 cues, 31 files, 28.7 seconds, 322 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| P01 | Loose stone picked up |  | One-shot | 0.5 | 2 | 12 | Should |
| P02 | Stone lands in water |  | One-shot | 1 | 4 | 44 | Must |
| P03 | Stone hits stone and skitters |  | One-shot | 0.8 | 3 | 27 | Must |
| P04 | Stone hits wood |  | One-shot | 0.6 | 2 | 14 | Should |
| P05 | Stone lands in mud |  | One-shot | 0.6 | 2 | 14 | Could |
| P06 | Journal picked up | The explorer's camp. | One-shot | 0.8 | 1 | 9 | Should |
| P07 | Journal pages turn |  | One-shot | 0.8 | 3 | 27 | Must |
| P08 | Journal closed |  | One-shot | 0.6 | 1 | 7 | Should |
| P09 | Old iron tools | Picked up or dropped. The explorer's camp. | One-shot | 0.8 | 3 | 27 | Should |
| P10 | Bones shift | The explorer's camp. | One-shot | 1 | 2 | 22 | Could |
| P11 | Stone disc lifted out of the shallows | Mud lets go, water runs off. | One-shot | 2 | 1 | 22 | Must |
| P12 | Stone disc knocks | Set down on stone or wood. | One-shot | 0.8 | 2 | 18 | Should |
| P13 | Roots let go of the idol | Fibres creak and part. | One-shot | 2 | 2 | 44 | Must |
| P14 | Idol lifted free |  | One-shot | 1.5 | 1 | 17 | Must |
| P15 | Idol set down or dropped on stone |  | One-shot | 0.8 | 2 | 18 | Should |

### M. The door, the rings and the log run

Heavy stone and timber. Each big move is built from a start, a moving loop and a stop, so it can last as long as your hands take. 19 cues, 31 files, 67.4 seconds, 746 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| M01 | Disc set into the socket | Heavy stone seats. The gate. | One-shot | 1.2 | 1 | 13 | Must |
| M02 | Disc turning | Stone grinding on stone, for as long as you turn. | Loop | 4 | 1 | 44 | Must |
| M03 | Disc locks | A deep clunk inside the wall. | One-shot | 1.5 | 1 | 17 | Must |
| M04 | Counterweights shift | Stone and timber moving behind the wall. | One-shot | 3 | 1 | 33 | Must |
| M05 | Round door breaks its seal | Grit falls. | One-shot | 2 | 1 | 22 | Must |
| M06 | Round door rolling | A massive stone wheel in a stone track. The gate, and again in the escape. | Loop | 6 | 1 | 66 | Must |
| M07 | Round door stops | A boom, then settling. | One-shot | 2.5 | 1 | 28 | Must |
| M08 | Round door slams shut | The escape. | One-shot | 3 | 1 | 33 | Must |
| M09 | Log swings past | Heavy timber through air, the rope groaning. | One-shot | 2 | 4 | 88 | Must |
| M10 | Rope snaps | After the cut. | One-shot | 1 | 2 | 22 | Must |
| M11 | Log crashes down | Slams the stone, bounces, rolls. | One-shot | 3 | 3 | 99 | Must |
| M12 | Spikes scrape stone |  | One-shot | 1.5 | 2 | 34 | Should |
| M13 | Ring grabbed | Iron knocks stone. The flooded room. | One-shot | 0.6 | 2 | 14 | Must |
| M14 | Ring pulled | A chain dragging through stone. | One-shot | 2 | 3 | 66 | Must |
| M15 | Ring let go | The chain runs back. | One-shot | 1.5 | 2 | 34 | Must |
| M16 | Right ring | A stone catch drops somewhere inside the wall. | One-shot | 1.5 | 2 | 34 | Must |
| M17 | Wrong order | Every catch lets go at once. | One-shot | 2 | 1 | 22 | Must |
| M18 | Ring pulled under water | Muffled. | One-shot | 2 | 1 | 22 | Should |
| M19 | Far door opens | The slab lifts and water sluices through the gap. | One-shot | 5 | 1 | 55 | Must |

### E. The escape

The flood and the collapse, built from separate layers so each room can fall differently. 16 cues, 36 files, 124.5 seconds, 1,376 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| E01 | The tree groans | Enormous living wood straining. | One-shot | 6 | 2 | 132 | Must |
| E02 | The chamber answers | One deep shock through the stone as the idol comes free. | One-shot | 3 | 1 | 33 | Must |
| E03 | Roots tear at the walls | Wood wrenching, stone cracking. | One-shot | 3 | 3 | 99 | Must |
| E04 | Water bursts through a seam | A hard jet. | One-shot | 3 | 3 | 99 | Must |
| E05 | A wall gives way to water |  | One-shot | 4 | 2 | 88 | Must |
| E06 | Block falls and breaks on the floor |  | One-shot | 2.5 | 4 | 112 | Must |
| E07 | Block falls into water |  | One-shot | 2.5 | 3 | 84 | Must |
| E08 | Roof breaks open | Hall of roots. | One-shot | 5 | 2 | 110 | Must |
| E09 | Small debris patters down |  | One-shot | 1.5 | 3 | 51 | Should |
| E10 | Roots whip and snap overhead |  | One-shot | 1.5 | 3 | 51 | Should |
| E11 | Shudder | A deep jolt through the building. | One-shot | 3 | 3 | 99 | Must |
| E12 | The temple sinks | A huge mass going under, water rushing in. Outside. | One-shot | 8 | 2 | 176 | Must |
| E13 | Giant air bubbles break the surface |  | One-shot | 5 | 1 | 55 | Must |
| E14 | The wave | A surge over the causeway and through the trees. | One-shot | 5 | 2 | 110 | Must |
| E15 | Wave reaches the boat | The hull lifts and knocks. | One-shot | 3 | 1 | 33 | Should |
| E16 | Last bubbles | Water settling. | One-shot | 4 | 1 | 44 | Should |

### B. The boat

The first and last things in the film. 5 cues, 9 files, 14 seconds, 158 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| B01 | Bow nudges the dock | Wood on wood, a creak. The film's opening and the landing. | One-shot | 2 | 1 | 22 | Must |
| B02 | Hull knocks against the dock |  | One-shot | 1.5 | 3 | 51 | Should |
| B03 | Mooring rope stretches |  | One-shot | 1.5 | 2 | 34 | Should |
| B04 | Pole pushes off the bottom | The film's opening. | One-shot | 1.5 | 2 | 34 | Could |
| B05 | Stepping into the boat | It takes your weight. The ending. | One-shot | 1.5 | 1 | 17 | Should |

### U. Messages and set-backs

Sounds that are not part of the world, kept quiet and made of real materials. 5 cues, 7 files, 8 seconds, 91 credits.

| ID | Sound | What you hear and where | Type | Seconds | Files | Credits | Priority |
|---|---|---|---|---|---|---|---|
| U01 | Pick-up message appears | Not bought: a pick-up message makes no sound (the manager's call, December 1, 2026). The row is kept so that the ids and the counts do not shift. | One-shot | 0.5 | 2 | 12 | Must |
| U02 | Message clears | Not bought, as U01. | One-shot | 0.5 | 1 | 6 | Should |
| U03 | Set-back, struck | A dull blow and the world drops away. The log and the spider. | One-shot | 1.5 | 2 | 34 | Must |
| U04 | Set-back, water | The surface closes over. The flood, and a fall off the broken end of the boardwalk into the water. | One-shot | 2 | 1 | 22 | Must |
| U05 | Return | Air and sound come back. | One-shot | 1.5 | 1 | 17 | Should |

## Not on the list

- Music. You pick it. Nothing musical is generated.
- Voice. None is planned. If one is ever added it gets its own audition budget, and the model would be Eleven v4.
- The player's own breath and effort. Left out by default: in a headset, a body sound that is not yours feels wrong. Say so if you want them tried for the film.
- Things with no sound of their own: fireflies, fog, light shafts, shining eyes, ripples and duckweed.
- Echo, distance, direction and the muffling of everything when your head is under water or a door is shut. The engine does these for free.
- A few sounds are close to the same in both projects (kit rustle, the message card, a deep shudder). They are counted in both budgets. If one project's kept take fits the other, it is copied across at no cost.

## Open questions for you

1. The cap for this project. PROPOSAL: 15,000.
2. Sound Effects v3 after the six-clip test. Yes or no.
3. The player's breath and effort sounds. PROPOSAL: none.
4. Anything missing, or anything on the list you do not want.

## Sources

- ElevenLabs sound effects overview: https://elevenlabs.io/docs/overview/capabilities/sound-effects
- ElevenLabs models page: https://elevenlabs.io/docs/overview/models
- ElevenLabs sound effects API reference: https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert
- ElevenLabs sound effects product guide: https://elevenlabs.io/docs/eleven-creative/playground/sound-effects
- ElevenLabs, Introducing SFX v3 for developers: https://elevenlabs.io/blog/sfx-v3-for-developers
- RanThis, third-party price and model test of November 11, 2026: https://ranthis.com/guides/elevenlabs-sound-effects
- Worst Job credit ledger (your account, MEASURED): https://github.com/BrandonChurch93/Worst-Job-Application-Ever-2/blob/agent/merge55/audio/CREDITS.md
- Worst Job sound log: https://github.com/BrandonChurch93/Worst-Job-Application-Ever-2/blob/agent/merge55/audio/RECIPE.md
- Meta, immersive sound design for VR: https://developers.meta.com/vr/design/immersive_sound/
