# The performer: report on the glance in the escape

For the lead. Answers note n2450 (Dec 4, 2026, 11:46 AM MT), point 3. Written by hand by the builder of
`src/perform/`. Each line is marked MEASURED (a run or a count of mine, with its log), STATED (my reading or my
choice) or UNKNOWN. The logs and the frames lie under `out/work/perform/`, which git ignores.

## The head

- Branch `agent/perform`, commit `48b6cce740eac3d5937c2166a3b997fb6563a4e7`, over 551d4a03 with main merged in.
  This file comes in a commit of its own on top, which changes no code: the four ran on 48b6cce7.
- The four, alone, once (MEASURED, `gates/gate29-48b6cce7.log`): started 12:29:10 PM MT, ended 1:12:00 PM MT, Dec 4,
  2026, green.
  - `npx tsc --noEmit -p .`: clean. `npm run build`: built.
  - `npx vitest run`: 188 files passed; 2032 tests passed, 1 expected fail, 2 skipped; 2143.89 s; no red.
  - `npm run determinism`: PASS, 9 draws in 4 fresh browser processes, every frame the same bytes.
  - `npm run perform -- --take whole`: 38788 ticks, 646.47 s, 10.77 min; 77 of the 77 acts; 0 set-backs,
    252 cues, 194 steps of the table, 0 refused.
- `tests/hands/reading.test.mjs` was left out of the whole run, as ruled, and run alone after it: 1 passed.

## What he does now

As the boat carries him on and the two alligators make off along their lines, his head turns from the crown of
the tree to the nearer one, the big one, follows it until it is wholly under, and turns back to what the last
stop names, the look he had. He does it once. No key was added: the pace of each turn is the head's whole turn
to a side (`headMaxYawDeg`) in the time of the shortest look (`lookSeconds`), both read from
`config/showcase.json` by code.

MEASURED on the whole take of this head (`mytests14-glance-middle.log`, `sight2.log`):

- The two make off at ticks 38034 to 38213 (180 ticks); the big one begins to go under at tick 38154 and is
  wholly under at tick 38214.
- The middle of its body stands in the middle third of his view, with no solid of the world between, at 67 of
  those ticks, 38098 to 38164; 56 of them lie before it begins to go under. 30 were asked.
- His fastest head turn from tick 38034 to the end is 75.8 degrees a second, at tick 38281, on the way back.
  103.5 is the bound.
- What the last stop names is back in his view from tick 38282 to the last tick, 38788.

## What moved in the take

MEASURED against the take of 551d4a03 with main merged in (c9a7f8c0; `takes-c9a7f8c0/`):

- The length is the same: 38788 ticks, 646.47 s, 10.77 min, 77 of 77 acts, no set-back.
- The inputs differ at 754 ticks, the 38035th to the last, and at none before: the turn of his head, the turn of his body
  that follows it, and his hands, which go with his body (0.092 m at the most). His head stays where it was.
- Every entry into a state of the table stands at the tick it had (59 entries, 525 events, 252 cues, 194 steps).
- The count of cues was 183 on 551d4a03 and is 252 since main was merged in; the same 252 with and without the
  glance. That change came with main, and is none of the glance's.
- The take: sha256 `1760098a5f6fff3bec5a44632523be734aa6831a67cdf66d11c353ac57c6e840`; its inputs: 
  `66ade659cad4cbfcf97a067c2a9b0698f64d9abc477988b3af2019ec1f4b8179`.

## The test, and its broken copy

`src/perform/whole.test.ts`, "glances at the nearer of the two as they make off, from the boat". It watches the
whole take and fails where the middle of the animal's body stands in the middle third of his view, with no
solid of the world across the line from his eyes, at under 30 of the ticks it makes off; where his head turns
103.5 degrees a second or faster from then to the end; and where, once the animal is under, what the last stop
names is not back in his view. The numbers 30 and 103.5 are the note's, written in the test, and no keys.

The broken copy is a performer who does not know of the alligators (`performer.alligators = () => []`). It is
named (MEASURED): "the nearer of the two stands in the middle third of his view, with nothing between, at 0 of
the 180 ticks it makes off".

`src/perform/` tests: 2 files, 62 passed (MEASURED, `mytests14-glance-middle.log`).

## Readings I chose (STATED)

- "The nearer one, the big one": the animal whose nose is nearer his eyes at the tick the two start. It is the
  big one, the first of the state's two, on the layout's `line_2` (MEASURED: 4.1 m against 6.5 m).
- "It stands in the middle third": the middle of its body, and not its nose. A first build followed the nose.
  MEASURED there: the nose stood in the middle third at 101 ticks, but with a clear line at 24 only; from tick
  38137 the trunk `boardwalk.near-trunk-right-of-the-break` lay across. The body goes behind that trunk later.
- "Before it goes under": counted both ways, to the tick it begins to sink (56) and to the tick it is wholly
  under (67). The test holds the second.
- "He looks back to his way": his look returns to what the last stop names, which is the look he had on the
  boat before the glance.

## Not mended: the thing he carries stands in the way

MEASURED (`held.log`, `held2.log`, and the two frames): through the glance he holds the idol in his main hand,
0.48 m from his eyes. As drawn now, a grey block that stands in for it, 0.3 m each way, it covers the right of
his frame from just left of the middle to the right edge, and from the lower edge to above the middle. The
middle of the animal's body lies behind it in the frame at every tick of the glance. The fore part of the
animal shows to the left of the block while it floats.

The test does not see this: it counts the solids of the world, and a thing in his hand is none.

STATED: the mend is his to make, by lowering the hand that carries for as long as he glances. That needs a
number that no key holds (how far down), so I did not build it. I ask the lead for that number, or for another
ruling: a look past the carried thing to its left, or the glance as it is.

UNKNOWN: how much of the frame the built idol will cover once it replaces the grey block.

## The two frames

Drawn by `npm run still` from the take of this head, unmarked. No target picture exists for this beat among
those I may open; the target is the note's words.

`perform-escape-glance-tick-38120-take-1760098a.png`

1. Seen: the dark water from the boat, two grey trunks beyond; the back of the big alligator, with its scutes,
   left of the middle; a grey block over the right half; a pale flat shape and a hand at the lower left.
2. Differs from the note's words: the middle of the animal lies behind the grey block, which is the thing he
   carries; only its fore part shows.
3. Mend next: the carrying hand lowered through the glance, once the lead names how far.

`perform-escape-glance-tick-38160-take-1760098a.png`

1. Seen: the water and reeds, a barked trunk at the upper right, the same grey block over the lower right; the
   animal has begun to go under and hardly shows.
2. Differs from the note's words: the animal is not to be made out; the carried thing covers where its middle
   lies, and the trunk stands just beyond.
3. Mend next: the same; and with the hand lowered, a second look at whether the glance should end as it sinks.

## Slips of mine

- 31c109ee was pushed at 12:25 PM MT without main merged in first. I merged main (its changes lie in `kit/`
  alone) and pushed 48b6cce7 three minutes later. The four ran on 48b6cce7.
- The first two frames I drew failed with a fault of the drawing's list. The cause was my stale build from
  before main was merged; after `npm run build` they drew. No folder's fault.

## The carrying hand lowered: the frames and the measure (note n2481)

For the lead. Answers note n2481 (Dec 4, 2026, 1:28 PM MT), points 2 to 4. Nothing here changes the code of
this branch: the trial was made on a scratch tree over 48b6cce7 (local branch `scratch/hand-lowered`, pushed
nowhere, its patch kept at `out/work/perform/scratch-hand-lowered.patch`, which git ignores). No key was added.
The four did not run on any of it. `tests/hands/reading.test.mjs` was not run.

### What the scratch does (STATED)

- `Performer` gets a depth by which a hand's rest is lowered. The glance eases the depth of the hand that holds a
  thing down with the head's led turn to the animal, keeps it while he looks, and eases it back up as the head is
  led back.
- Three switches of the scratch alone, read from the environment: the depth in metres, an angle by which he aims
  to the side of the animal's middle (the look past the thing), and the end of the glance as the animal begins
  to go under.

### The four frames, tick 38120, film tier, unmarked

Side by side, left to right as it is, 0.10 m, 0.20 m, 0.30 m:
`out/work/perform/send/mail-lowered/perform-escape-glance-tick-38120-lowered-000-010-020-030-side-by-side-film.png`
(the four single frames lie beside it). Each is drawn by `npm run still` from a whole take of the scratch:
38788 ticks, 77 of the 77 acts, 0 set-backs in each.

| lowered | take (sha256, first 8) | the thing over the animal's middle, of the 56 ticks | the thing covers of his frame at 38120 | of the thing inside his frame |
|---|---|---|---|---|
| 0 (as it is) | 1760098a | 56 | 36.9 % | 64 % |
| 0.10 m | 488d505f | 48 | 24.3 % | 44 % |
| 0.12 m | 4b8a615f | 0 | 22.0 % | 39 % |
| 0.20 m | 044b5083 | 0 | 13.2 % | 22 % |
| 0.30 m | daba3c29 | 0 | 5.0 % | 7 % |

All MEASURED (`scratch/held3-000.log`, `held3-lowered.log`, `held3-012.log`). The middle column counts the ticks
at which the straight line from his eyes to the middle of the animal's body passes through the carried thing's
block (0.3 m each way). The last two columns come from 96 by 54 rays through his frame; the means over the 56
ticks lie within one point of the numbers at tick 38120.

What covers what (SEEN in the frames):

- As it is: the carried thing covers the right half of the frame from the lower edge to above the middle, and the
  animal's body and head with it. Only the animal's tail end shows, left of the thing, dim on the dark water.
- 0.10 m: the top of the thing lies just under the middle of the frame. It still covers the animal's back and
  head; the tail end and a sliver of the back's ridge show.
- 0.20 m: the animal shows whole along its back, from the tail to the head, above the thing. The thing covers the
  water under it and the animal's near flank and legs.
- 0.30 m: the animal shows whole, with water beneath it. The thing is a strip at the lower edge.

### The measure (point 3)

- MEASURED: the least lowering at which nothing of the carried thing lies over the animal's middle in the 56
  ticks before it goes under (38098 to 38153) is **0.12 m**, to the nearest 0.01 m. Two ways agree: the take as
  it is with the block moved down in steps of 0.01 m (0.11 m: over the middle at 25 of the 56; 0.12 m: at none),
  and a whole take with the hand lowered 0.12 m (at none; with the block 0.01 m higher: at 25).
- STATED: 0.12 m frees the one point and no more. The frame at 0.10 m shows how little of the animal is seen
  near that depth; the animal as a whole is first seen at 0.20 m.
- MEASURED: the hand is at its full depth from tick 38087 to 38222, so through all 56 ticks.
- MEASURED, short of the note's word: the hand's rest is back up at tick 38282, the hand is not. It settles
  after its rest (`handSettleSeconds`), and a fifth of the depth is left at 38282 (0.02, 0.04, 0.06 m at the
  three depths); it is within 5 mm from tick 38296, 38300, 38302. Mend, if a depth is ruled: begin the way up
  sooner, so that the hand is up at 38282.
- MEASURED: the head is as before in all three (fastest turn 75.8 degrees a second at tick 38281; the animal's
  middle in the middle third of his view at the same 56 ticks).

### The look past the thing to its left (point 2, the added frame)

`out/work/perform/send/mail-lowered/perform-escape-glance-tick-38120-look-past-left-20deg-take-5b5e9d1c.png`,
film tier, the hand not lowered, his aim 20 degrees left of the animal's middle.

- MEASURED (`scratch/held3-m13.log`, `held3-m20.log`): the carried thing turns with him, so the look past gains
  little. Aimed 13 degrees left, the thing lies over the animal's middle at 21 of 50 ticks; aimed 20 degrees
  left, at 4 of 45. The middle stands in the middle third at 50 and at 45 ticks, not 56. The thing covers 38 %
  of his frame as before.
- SEEN: the tail and the hind part of the body show left of the thing; the fore part and the head stay behind
  it at both angles.
- STATED: the look past is the weaker way. It shows less of the animal than 0.20 m of lowering and keeps the
  thing across a third of the frame.

### Whether the glance should end as the animal sinks (point 4)

- STATED, my proposal: yes. He turns back when it begins to go under (tick 38154). The 56 clear ticks stay
  whole; after them the animal hardly shows, and from tick 38165 a trunk stands across it.
- MEASURED on a scratch take with that switch (take 549d2581, hand not lowered): he begins to turn back at tick
  38156 instead of 38215, about a second sooner, and his head is still again at 38302 instead of 38378. The
  take ends as before: 38788 ticks, 0 set-backs.
- Frame: `out/work/perform/send/mail-lowered/perform-escape-glance-tick-38160-lowered-020-take-044b5083.png`
  (film tier, hand lowered 0.20 m, six ticks after it begins to go under). SEEN: reeds, floating leaves and
  the near trunk across the right of the frame; the animal is not to be made out.

### The key I would add (named, not added)

- `performer.build.glanceCarryLowerM`: how far the hand that carries a thing is lowered while he glances at the
  animals, in metres. I would set what the lead rules from the frames; my own pick is 0.20.
- Only if the look past is ruled instead: `performer.build.glancePastCarriedDeg`.
- The end of the glance as the animal sinks needs no key.

### Also seen, not mine

- SEEN in the film tier: the animal is dark on dark water and reads faintly even where nothing covers it.
- SEEN: three small black specks by the animal's head, in the frames where the thing does not cover them.
  UNKNOWN what draws them.
- A slip in my section above ("Not mended"): I wrote that the fore part of the animal shows left of the block.
  The film frames show it is the tail end; the head lies to the right.

## The carrying hand lowered, built; the glance ends as the animal goes under (note n2485)

Built on `agent/perform` in commit 3c9fef25, over 48b6cce7 and main; head 3ae8ce35 (main 3795d6a3 merged in).

### What is built

- The key `performer.build.glanceCarryLowerM` = 0.2 in `config/showcase.json`, with its note; named by the
  lead's note n2485. MEASURED: the check of the config's paths (`tests/core/config-paths.test.ts`, 5 tests)
  passes with the key in and asked for no line, so I added none: `src/perform/config-paths.ts` lists
  `performer.build` whole. Nothing else outside `src/perform/`.
- `src/perform/whole.ts`, `lookBackWithGlance`: a hand that holds a thing goes down by that depth, eased with
  the led turn to the animal, and comes up eased with the led turn back. The look stays on the middle of the
  animal's body only until it begins to go under; then he turns back.
- `src/perform/performer.ts`: `lowered`, taken from the rest of each hand. `src/perform/numbers.ts` reads the key.

### The measure (MEASURED; take 9bd76fea of commit 3c9fef25, and the test's own lines)

- The middle of the animal's body stands in the middle third of his view, nothing between, at ticks 38097 to
  38164; 57 of them before it begins to go under (tick 38154). The 56 clear ticks are whole, and one more.
- The thing he carries lies over that middle at 0 of the 57 (before this build: at all of them).
- He turns back from tick 38156 (his head turns 2.4 degrees a second at 38154, 5.0 at 38156, 15.1 at 38161).
  As the animal goes under (60 ticks) its middle is still in the middle third at 20, the last tick 38173,
  while his head is already turning away.
- The hand: at the full depth from tick 38088 to 38159; nothing of the depth left from tick 38237 on, so
  nothing at tick 38282. Measured against a take with the same head and no lowering
  (`out/work/perform/scratch/ends-000.inputs.json`). It moves at most 6.2 mm a tick on the way: no snap.
- His fastest head turn from tick 38034 on: 72.8 degrees a second (the bound is 103.5).
- The take ends as before: 38788 ticks, 0 set-backs.
- A measure, no fault: on the way down and up the thing lies over the middle at 46 of the 180 ticks the
  animals make off; none of them is one of the 57 clear ticks.

### The test and its broken copies

- `src/perform/whole.test.ts`, the glance test, now also fails where a thing he carries lies over the middle
  of the animal's body at any of the clear ticks, and where the middle stays in the middle third at 30 or
  more of the ticks in which it goes under.
- The new broken copy: a performer whose carrying hand stays at its place and who does not see the animal
  begin to go under. MEASURED, it is named twice: "a thing he carries (idol) lies over the middle of its body
  at 57 of the 57 ticks" and "he looks on as it goes under ... at 60 of the 60 ticks ... not under 30".
- The broken copy from before (a performer who does not know of the alligators) is still named.

### The frames (film tier, unmarked, before on the left, built on the right)

- `out/work/perform/send/mail-built/perform-escape-glance-tick-38120-before-take-1760098a-beside-built-take-9bd76fea.png`
  SEEN: on the left the grey block he carries covers the animal but for its tail end; on the right the
  block stands lower and the animal shows whole along its back, tail to head, above it.
- `out/work/perform/send/mail-built/perform-escape-glance-tick-38150-before-take-1760098a-beside-built-take-9bd76fea.png`
  SEEN: on the left the block covers the right half of the frame and no animal shows; on the right the
  block stands lower and the animal's back shows faintly above it, behind reeds, by the near trunk.
- No target picture exists for this beat. The frames were drawn from take 9bd76fea, made on the tree of
  commit 3c9fef25 before main 3795d6a3 was merged in. MEASURED: the take of the head
  3ae8ce35 has the same hash, 9bd76fea, so the frames are the head's.
- The animal is dark on dark water in both, and the black specks by its head show at tick 38120: the
  lead's, by note n2485, not mine.

### The four on 3ae8ce35, run alone

RED, by one test of mine; mended in the commit after.

- MEASURED (gate30, nothing beside it, 2:20 to 2:47 PM MT, Dec 4; log `out/work/perform/gates/gate30-3ae8ce35-RED.log`):
  tsc clean; the build clean; tests: 192 files passed and 1 failed, 2106 tests passed, 1 failed, 1 expected
  fail, 2 skipped (`tests/hands/reading.test.mjs` left out, as ruled); determinism PASS (9 draws in 4 fresh
  browser processes); the take: 38788 ticks, 10.77 min, 77 of 77 acts, 0 set-backs, 366 cues, 194 steps of
  the table, hash 9bd76feace2418f4a0dc80c67cc5668843d757d1b5a21ecb488ef6761fa92e25, inputs a581a2e0.
- The one red: `src/perform/perform.test.ts`, "every number of it has its note". The note of the new key
  did not carry the words that test asks of every note ("addendum 005, rule 23"). A slip of mine: before the
  gate I ran the three glance tests and not that file. The note is mended; that file then passes (14 tests).
- I stopped the gate after the take; `tests/hands/reading.test.mjs` did not run on this head.
- The four run again, alone, on the head that carries the lantern build of note n2500.

## The lantern at his looks (the lead's note n2500 of Dec 4, 2026, 2:38 PM MT)

What was asked: in the hall of roots, the flooded room, the side room and the heart he raises the lantern into the lower left of his view where he stops to look, 2 to 4 seconds each, never across the thing he looks at, the wrist turned no further than the hold of 30 degrees; one new key with its note; frames at three such stops; what the take's hash does.

### What is built

- The key (STATED): `performer.build.lanternLook` in `config/showcase.json`, with `lanternLookNote`. Its numbers, the build's starting ones: `units` roots, sideroom, heart; `seconds` 2.8 to 3.4 (the least and the most it is held up); `easeSeconds` 0.7 (its way up, its way down); the place of the hand `leftM` 0.21 to the left of the line of his look, `belowM` -0.09 (the hand 9 cm above that line: the lantern hangs under the hand by its ring, so its body stands in the lower left), `aheadM` 0.5 along it.
- `src/perform/performer.ts`: `raised` (the share of the raise for each hand, 0 to 1), `raisedTo` (the place before his eyes), `leftHand`. The rest of the hand is taken toward that place in the frame of his look (head turn and tilt), no further from his shoulder than `performer.build.armReachM`: where his look goes steeply up the place comes nearer along the line from his eyes.
- `src/perform/whole.ts`: `lanternUp` begins a raise once at each place he stops to look (after he halts at a stop of the way, at the first look of a stay, before he stands to see a thing that waits over him), only in the key's areas, never while a creature is after him; `lanternTick` eases the share up and down and cuts the raise short (down within `easeSeconds`) where a creature comes after him or the hand lets go of the light; where the lantern rides at his belt and his left hand is free he takes it into that hand for the look, and `lanternBack` puts it back when the hand is down.

### What was measured (MEASURED, the take of this head, by `src/perform/whole.test.ts`)

The take has 6 raises (in the frame, left and below are under 0 and the edges at 1):

| from tick | state | ticks of the raise | lantern's middle in the lower left of his view | where in the frame at its height | across the line of his look | hand turned from flat, most |
|---|---|---|---|---|---|---|
| 16296 | `roots.murals` (the stay at the murals) | 228 | 183 ticks, 3.05 s | [-0.36, -0.53] | 0 ticks | 13.0 degrees |
| 18625 | `roots.murals` (the stop of the way by the murals) | 245 | 183 ticks, 3.05 s | [-0.67, -0.44] | 0 ticks | 3.5 degrees |
| 20193 | `roots.webs` (before he stands to see the webs) | 209 | 139 ticks, 2.32 s | [-0.89, -0.67] | 0 ticks | 21.6 degrees |
| 27378 | `sideroom.read` (taken from the belt for it) | 228 | 182 ticks, 3.03 s | [-0.65, -0.49] | 0 ticks | 19.7 degrees |
| 30071 | `heart.chamber` (the first sight of the tree; taken from the belt) | 221 | 150 ticks, 2.50 s | [-0.89, -0.69] | 0 ticks | 23.5 degrees |
| 30814 | `heart.freed` (taken from the belt) | 228 | 178 ticks, 2.97 s | [-0.46, -0.35] | 0 ticks | 13.2 degrees |

- Each is 2 to 4 s in the lower left; none lies across the line of his look; the hand is turned 23.5 degrees at the most, under the hold's 30 (`hands.build.lanternHoldTurnDeg`).
- Apart from the raises the lantern's middle stands in the lower left of his view at 854 ticks of these areas (the hand at its rest, his look down): that is no raise and is not judged.
- The glance of n2485 holds in this take (MEASURED, the same test): the middle of the nearer animal clear in the middle third at 70 ticks, 38608 to 38677, 59 of them before it begins to go under (38667); the carried tool over it at 0 of those 59; fastest head turn 72.8 degrees a second.

- The flooded room (MEASURED): no raise. The take has no stop to look above the water there: the layout's stop of that room is held while his hands work (the grips), so he never halts to look, and the stay at the foot is the look under the water. `flooded` is therefore not among the key's `units`. OPEN, a ruling is asked: where in the flooded room he is to stop and look with the light.
- What the carried light does to the spider and to the curtain (MEASURED): nothing. No raise begins while a creature is after him and a raise under way is cut short; head and main hand are the same at every tick of the trial that had no take from the belt (trial a against the take before, 732 ticks of the left hand differ, all in the hall of roots); set-backs 0, cues 366.

### What the take's hash does

- Before (head 3ae8ce35, MEASURED): 38788 ticks, sha256 9bd76feace2418f4a0dc80c67cc5668843d757d1b5a21ecb488ef6761fa92e25.
- Now (MEASURED): 39302 ticks (655.03 s, 10.92 min), 77 of 77 acts, 0 set-backs, 366 cues, 200 steps of the table, 0 refused; `whole.take.json` sha256 5a6963b1a6584cebf6c07d745bb302e33079b9b118f5c67974aeaad737bbc130, `whole.inputs.json` 2309f3abf40f97b4e0bfda7594a873f84e38dfe9a243f807f7ac0bdfa539cb75. The hash changes and the take is 514 ticks (8.6 s) longer.
- Why the length changes (MEASURED): taking the lantern from the belt and putting it back are acts of the hands that take ticks (side room and heart: 514 ticks, 8.6 s, in all; steps of the table 194 to 200). With no take from the belt (trial a) the length stayed 38788 and only the left hand's place differed.

### The test and its broken copy

- `raises the lantern into the lower left of his view where he stops to look`: which ticks are a raise is the performer's own share; where the lantern's block stands in the frame drawn from his head, whether it lies across the line of his look, and the turn of the holding hand from flat are measured from the state at each of those ticks.
- Broken copy (MEASURED): a performer who raises the lantern to the middle of his view is named twice: "at the raise from tick 16296 (`roots.murals`, 228 ticks) the lantern stands in the lower left of his view for 1.65 s: not 2 to 4 s" and "at the raise from tick 16296 (`roots.murals`) the lantern lies across the line of his look at 178 of its 228 ticks". (That copy is stopped after its first raise, so it also names the side room and the heart as having none.)

### The pictures (film tier, unmarked; no approved picture of these stops is in my hands, so the gaps are named against the words of the note)

Each was drawn by `npm run still`, scene world, film tier, from the take 5a6963b1 (the tree of head 8a9f504c). Copies for the mail lie in `out/work/perform/send/mail-lantern/` (git-ignored).

1. `perform-roots-lantern-tick-16410-take-5a6963b1.png` (the hall of roots, the stay at the murals).
   - Seen: the lantern whole in the lower left, lit, the left fist on its ring and the forearm coming in from the left edge; the wall of blocks, the floor with leaves and the hanging roots clear in the middle and right; the tool in the right hand at the lower right.
   - Gaps: (1) the lantern is near and large, about a third of the frame's width; (2) it casts no warm light on the wall beside it that the eye can tell; (3) the middle of his view rests on a plain block of the wall, not on a mural (none is built there yet).
   - Next: hold it a little further out and lower so it takes less of the frame.
2. `perform-sideroom-lantern-tick-27492-take-5a6963b1.png` (the side room, as he begins to read).
   - Seen: the lantern in the lower left with the fist and forearm, its foot cut by the bottom edge; the room is grey stand-ins (two walls and a block); the tool's tip at the lower right corner.
   - Gaps: (1) the room is unbuilt, so the light has nothing to show; (2) the lantern's foot is cut by the frame; (3) the forearm enters from the left edge at mid height, where an arm would rise from below.
   - Next: the same tuning of the place as in 1; the room's look is another folder's.
3. `perform-heart-lantern-tick-30182-take-5a6963b1.png` (the heart, the first sight of the tree, his look steeply up).
   - Seen: the lantern from below, very near, filling the left two fifths of the frame, its guard wire reaching the left side of the grey trunk in the middle; the fist at the upper left; the tree is a grey stand-in.
   - Gaps: (1) the largest of all three pictures: at a steep look up the arm's reach pulls the lantern to about 0.3 m from his eyes, so it is far too large and crowds the tree he looks at (the line of his look itself stays clear, which is all the test judges); (2) only its top and chimney show, not the flame; (3) the tree is unbuilt.
   - Next: at looks steeper than the arm can follow, keep the lantern low at the corner (the fist and the lantern's top only) instead of bringing it nearer, and judge "never across the thing he looks at" by the thing's own shape, not only by the line of his look.

### Not done, or open

- OPEN, a ruling asked: the flooded room (above).
- OPEN, a ruling asked: whether the take may be 8.6 s longer for the taking of the lantern from his belt and its putting back in the side room and the heart.
- NOT DONE: the lantern at a steep look up (picture 3) is too near and crowds the tree; the test judges the line of his look only, not the shape of the thing he looks at.
- NOT DONE: no picture stands beside an approved one: none of these stops is in my hands as an approved picture.

### The four, alone (MEASURED, gate31 on head 8a9f504c, 3:20 to 3:51 PM MT, Dec 4, 2026; log `out/work/perform/gates/gate31-8a9f504c.log`, git-ignored)

- `npx tsc --noEmit`: clean. `npm run build`: exit 0.
- `npx vitest run --exclude tests/hands/reading.test.mjs`: 193 files passed of 193; 2109 tests passed, 1 expected fail, 2 skipped, of 2112.
- `npm run determinism`: PASS, 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order.
- `npm run perform -- --take whole`: the take above, the same bytes as the take the pictures were drawn from.
- `tests/hands/reading.test.mjs` was left out of the run of the tests, as the lead asked, and run alone after: 1 file, 1 test passed.

### The mend of picture 3, the same afternoon (head 96e21184)

- What changed (STATED): where his look goes up more steeply than his arm can follow, the raised lantern no longer comes nearer and nearer to his eyes. It comes no nearer than `performer.build.lanternLook.nearestM` (0.38 m, a field of the same key, told in its note); past that the place is taken in a frame tilted less than his look, so the lantern stands lower in his view. The shoulder from which the reach is measured now turns with him (it stood in the world's own axes before: my slip, of no weight at these stops). The test judges the lantern by three points along its upright (its top, its middle, its foot): it stands in the lower left where one of them is inside the frame, left of the frame's middle and below it. Its broken copy holds the lantern a hand's breadth to the right of the line of his look and is named twice: "the lantern stands in the lower left of his view for 0.67 s: not 2 to 4 s" and "the lantern lies across the line of his look".
- MEASURED (the take of this head): six raises, in the lower left 3.55 s and 3.35 s (`roots.murals`), 2.55 s (`roots.webs`), 3.23 s (`sideroom.read`), 2.72 s (`heart.chamber`), 3.18 s (`heart.freed`); across the line of his look at 0 ticks; the hand turned 23.5 degrees at the most.
- The take (MEASURED): 39302 ticks (655.03 s, 10.92 min), 77 of 77 acts, 0 set-backs, 479 cues, 200 steps of the table, 0 refused; `whole.take.json` sha256 7bc63e4831b85afc2b96b4b813e28d2c3bfdc4ef08e3dcf22b52dd42bf0404e9, `whole.inputs.json` c884a471d22cc73d211ecb9923019f959ad7571e71797328746082293f6b3782. The length is that of 8a9f504c; the hash is another (the lantern stands elsewhere at the steep looks, and main's merge).
- The cues (MEASURED): 479 where the take of 8a9f504c had 366. That came with the merge of main (other folders' work), not with the lantern: the take of the merged tree had 479 before this mend's last number was set as well.
- The picture, `perform-heart-lantern-tick-30182-take-7bc63e48-mended.png` (copy in `out/work/perform/send/mail-lantern/`):
  - Seen: the left fist and the upper half of the lantern in the lower left; the crown of the tree and its trunk stand clear in the middle.
  - Gaps: (1) the lantern is still near and large, its wire meets the foot of the trunk at the bottom edge; (2) the flame is below the frame; (3) the tree is a grey stand-in, so the light has nothing to show.
  - Next: a place further to the left at steep looks, so that nothing of the lantern comes near the trunk.
- The four, alone, on this head: MEASURED, gate32, 3:59 to 4:28 PM MT, Dec 4, 2026 (log `out/work/perform/gates/gate32-96e21184.log`, git-ignored): `npx tsc --noEmit` clean; `npm run build` exit 0; `npx vitest run --exclude tests/hands/reading.test.mjs` 195 files passed of 195, 2121 tests passed, 1 expected fail, 2 skipped, of 2124; `npm run determinism` PASS (9 draws in 4 fresh browser processes); `npm run perform -- --take whole` the take above. `tests/hands/reading.test.mjs` was left out, as the lead asked, and was not run alone this time.

## Notes n2550 (points 4 and 6) and n2590: the raised lantern further out and lower; the performer's deciding sooner (Dec 4, 2026)

### What changed (STATED)

- The heart's first sight and the webs (his look 42 degrees up; head 374a15dd): where the place stays behind his look it now stands lower and further to the side. `performer.build.lanternLook.nearestM` 0.38 -> 0.415 (its note told). The fist and the lantern's top alone stand in the lower left corner; the tree holds the view.
- The hall (note n2550, point 4; head b9d4e8f2): `leftM` 0.21 -> 0.28, `belowM` -0.09 -> -0.04, `aheadM` 0.5 -> 0.66 (the same key, its note told): the same line to the left of his look, as far out as his arm reaches at a look down at a wall, and the hand only a little over the line of his look, so that the lantern hangs whole below it.
- The performer's deciding (note n2550, point 6; head 175b0714): `gapAt` passes by every solid whose round in the plan lies further off than the least gap found, `carriedIn` asks for no gap beyond `clearHandsM`, and `moving()` is read once a state. No tick of the take moved: MEASURED, the take's bytes were the same before and after (hash of the take c6a376c1f727c008 both times).

### MEASURED (the take of this head, played alone)

- The take: 39302 ticks (655.03 s, 10.92 min), 77 of 77 acts, 0 set-backs, 479 cues, 200 steps of the table, 0 refused; `whole.take.json` sha256 350ba372eda3d60f5d2c3b64afe9b58c5d7e1cdc76a45c91c8248cfe3491d75b, `whole.inputs.json` 1d7481c942a3261ca983579b06a1e24010171fbfba4aefe57d777b1400e4e588. The length is that of 89f4eef0; the hash is another (the lantern stands elsewhere at each raise).
- The raises (my test's own print): `roots.murals` 3.52 s and 3.33 s in the lower left, `roots.webs` 2.42 s, `sideroom.read` 3.22 s, `heart.chamber` 2.60 s, `heart.freed` 3.17 s; across the line of his look at 0 ticks at each.
- Where the lantern stands in the frame (half the frame = 1, from its middle; from the take's inputs by code):
  - the hall, tick 16410 (look 26 degrees down): the hand at (-0.61, +0.15), 0.66 m out (was (-0.60, +0.46), 0.50 m); the lantern's top at -0.02, its foot at -0.85: inside the frame.
  - the side room, tick 27492 (look 10 degrees down): the hand at (-0.52, -0.39), 0.42 m out (was (-0.53, +0.17), 0.51 m); top -0.68, the foot far below the frame. NEARER, not further: he stands close before the wall there and the rule that keeps a hand clear of a wall (`clearHandsM`) carries the hand in.
  - the heart, tick 30182 (look 42 degrees up): the hand at (-0.76, -0.59), 0.40 m out (was (-0.59, -0.15), 0.39 m); the lantern's top at -0.90, the rest below the frame.
- The bounds (MEASURED by code from the arm: `armReachM` 0.62 from a shoulder 0.2 m to the side and 0.3 m under his eyes; the lantern hangs 0.35 m under the hand; half the frame's height is tan 0.394):
  - at a look 42 degrees up nothing in the frame can be held further than about 0.42 m from his eyes; "out" is at its bound there, "down" is what was left.
  - at a look near straight ahead (the side room, the second mural) the lantern's foot comes inside the frame only with the hand at the frame's top edge; at a look 26 degrees down (the hall) it comes inside with the hand low, and does now.
- Times (point 6), MEASURED:
  - the whole take, played in one process: 79 s where it took 99 s; `npm run perform -- --take whole`: 80 s.
  - `src/perform/whole.test.ts`: run beside `perform.test.ts` and nothing else, 337 s of tests after a kept take of about 85 s (the two files together 437 s by the clock; 442 s on the head before these two mends); inside the run of all the tests, 490 s. walk_builder counted 394 s; how it was counted is UNKNOWN to me, so I claim no gain for the file. Its longest: the two broken copies of the glance at the alligators 74 s and 73 s, the same take byte for byte 68 s, the broken copy of the pool 40 s, that of the lantern 23 to 28 s.
  - `src/perform/perform.test.ts`: 14 s of tests beside the other file; 18 s inside the run of all the tests.
- The profile before the mend (MEASURED): his tick 89% of the run; of it the walk's own step 51.5% (the spider 22%, the hands' settling 14%: other folders'), the performer's `carriedIn` -> `gapAt` 15.5%, the check of the skins each tick 10.4% (the creatures' code), `movingOf` read again and again about 6%. `lookAt` itself is small; its time is the wait inside it. UNKNOWN: the shares after the mend (no second profile was taken).

### The pictures (copies in `out/work/perform/send/mail-n2590/`, git-ignored; each built frame beside its approved picture, unmarked)

1. `pair-heart-first-sight-tick-30182-take-350ba372-beside-approved-S12.png`
   - Seen: the grey trunk and crown of the stand-in tree fill the view; a fist and the rim of the lantern's top in the bottom left corner.
   - Gaps: (1) his look goes 42 degrees up at the crown, where the picture looks straight at the trunk with the idol in its roots; (2) the tree and the chamber are grey stand-ins on black: no walls, no shafts of light, no idol; (3) a fist stands in the corner where the picture has no hand, and it is near (0.40 m: the arm's bound at this look).
   - Next: the first sight as the picture has it: his look at the foot of the tree and the idol first, then up.
2. `pair-hall-murals-tick-16410-take-350ba372-beside-approved-S07.png`
   - Seen: the lantern whole in the lower left, lit, its foot inside the frame, the fist over it and the forearm coming up from the lower left; the wall's blocks, the floor with leaves and the hanging roots; the tool in the right hand at the lower right.
   - Gaps: (1) his look rests on the foot of a plain pillar, 26 degrees down, where the picture looks straight down the long hall to the webs; (2) the lantern is still about a quarter of the frame's width and half its height (at the arm's full reach), where the picture shows only its orange light on the near wall; (3) no warm light of it lies on the wall (the look's).
   - Next: the stop's look at a mural once one is built there; nothing more is to be had from the arm.
3. `pair-sideroom-read-tick-27492-take-350ba372-beside-approved-S11.png`
   - Seen: grey stand-in walls close before him; a fist and forearm from the lower left and the lantern's top at the bottom edge; the tool's tip at the lower right.
   - Gaps: (1) the room is unbuilt: no skeleton, no bedroll, no journal; (2) the lantern is nearer (0.42 m) and only its top shows: its foot is not inside the frame, as was asked; (3) his look rests on the bare wall, not down on the journal at the lower right of the picture.
   - Next: a ruling (below).

### Not done, or open

- NOT DONE as asked: the side room. The lantern is lower there but nearer, and its foot is out of the frame. He stands close before the wall, and a place further out lies in the wall.
- OPEN, a ruling asked: the side room. Either he stands further back from the wall as he reads, or his look goes down at the journal there (at a look down the arm reaches further and the foot comes inside, as in the hall), or the lantern stays as it is until the room is built.
- NOT DONE: the time of `src/perform/whole.test.ts`. No check could be dropped and none shortened: the broken copies end as soon as their fault is seen (they stop by a throw), but each plays from tick 0, and the two longest (the alligators making off, 73 s each) have their stretch at the end of the take. A copy over its stretch only needs the state at a tick saved and set again (the walk's, the world's, the creatures' and the performer's: other folders' with mine). The copies gained what the take gained.
- NOT DONE: ring 1's faults of the whole take (note n2590, point 2, last): not reached within the limit.

### The four, alone (MEASURED, gate33 on head 60866e36, 5:45:59 to 6:13:21 PM MT, Dec 4, 2026; log `out/work/perform/gates/gate33-60866e36.log`, git-ignored)

- `npx tsc --noEmit`: clean. `npm run build`: exit 0.
- `npx vitest run --exclude tests/hands/reading.test.mjs`: 195 files passed of 195; 2121 tests passed, 1 expected fail, 2 skipped, of 2124; 1502.53 s.
- `npm run determinism`: PASS, 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order.
- `npm run perform -- --take whole`: the take above, the same bytes as the take the pictures were drawn from.
- `tests/hands/reading.test.mjs` was left out of the run of the tests, as the lead asked; it was NOT run alone this time.
- Head 60866e36 is b9d4e8f2 with main merged (kit files only). The heads between (175b0714, 374a15dd) were not run alone by the four; my two test files passed on 175b0714's tree (2 files, 65 tests).

## Note n2610: the heart's first sight, the journal, the look that stays, the look from the boat (Dec 4, 2026)

The lead's note n2610 of Dec 4, 2026, 6:51 PM MT. MEASURED where a number stands; STATED where a word of a note is given; UNKNOWN is said so.

### Point 1: the heart's first sight (commit 1f8c709f)

- At a stop whose words send his look up ("Look up at the tree"), where `world/layout.json` has a picture's camera for the stop's own area, he now looks first at where that picture looks at what the words name: the point of the camera's line of sight (from `p` through `look_at`) as far from the camera over the ground as the named solid stands. In the heart that is [-0.10, 0.15, -47.70]: the foot of the tree and the idol, as S12 frames them. `src/perform/whole.ts`, `firstSightOf` and `standOut`.
- It is held for a longest look (`performer.build.lookSeconds`, 2.4 s) once the head has come to it, and as long as the lantern is up; then the hand is down and his head goes up to the crown for the stop's seconds. No key was added.
- MEASURED on the take below: his look rests at pitch -4.5 degrees from tick 30,273 to 30,460 (3.1 s), the lantern at his left (the hand at x -0.61, y +0.15 of the frame, 0.55 m from his eyes; the lantern's top at y -0.08, its middle at y -0.75; the edges are at 1); from tick 30,490 his head is at +42 degrees, no hand in the frame. He is by the stop 14.9 s and his head is up 5.3 s of them.
- My own test changed with it, as asked (`src/perform/whole.test.ts`): 'looks up at what the words of a stop name ...' is now 'looks first at what the picture of the place frames, then up at what the words of a stop name (the lead's note n2610, point 1) ...'. It reads the camera from the layout on its own and holds both: the first sight in the middle half of his view for no less than a longest look before his head goes up, and the head up for no less than the stop's seconds.
- Its broken copy, 'a broken copy fails (a copy of the take's record, not a second performance) ...', is a copy of the record of the kept take with the ticks of the first sight taken away, and one with the head up a tick short. It is NOT a second performance by a broken performer: one played to tick 30,000 costs about 60 s of the test file, and the lead ruled the saved state "not now". Both copies are named.

### Point 2: the side room, and the look that stays (commit 1f8c709f)

- STATED, n2610: "his look goes down at the journal, as S11 shows it; the lantern out of the frame's middle, 0.6 m or more from his eyes."
- MEASURED before: the frame of tick 27,492 was cut while he looked about him (yaw 131, pitch -10). His look was on the journal only for the first 1.6 s of the raise, and the journal lay under the frame's lower edge even then: he stands on the slab 0.70 m from it, his head tilts 42 degrees down at the most, and the journal lies 67 degrees down.
- Mended, two rules in `src/perform/whole.ts` (`stay`, `standOut`, `lanternDown`): while the lantern is up his look stays on what he raised it for; and at the first look of a stay he bends to a thing that lies low, as he does to reach it (`bendFor`, the numbers `performer.build.bendBelowM` and `duckM` as before).
- MEASURED on the take below, tick 27,596: his head 1.02 m over the slab, his look 42 degrees down; the journal's middle at x +0.06, y -0.59 of the frame (by code from the layout: the stand-in journal is as grey as its slab and cannot be told in the picture); the lantern's hand at x -0.60, y +0.15, 0.66 m from his eyes, its top at 0.69 m, its foot at x -0.45, y -0.63, 0.89 m. The look stays there from tick 27,486 to 27,690.
- The rule holds at every raise: in the hall of roots his look-about waits for the hand to come down as well. Where he steps aside under the webs his look turns with his way round them; that is left as it was.
- My lantern test now also holds 'while it is fully up and his feet stand his look stays on what he raised it for', and its broken copy, a performer who also looks 90 degrees aside a second after the lantern is fully up, is named for it (a second performance, to the first raise).
- NOT as S11 shows it: S11 is seen from the top of the steps (its camera 1.47 m from the journal), the skeleton and the bedroll in view. He reads from 0.70 m, bent over the slab. A look from the top of the steps as the picture has it is not built; a ruling is asked.

### Point 5: walk_builder's five places

- Place 3 (the landing's boat against S01's camera): its half in `src/walk/` is walk_builder's (his place on the deck). My half, the look along the camera's line where the boat comes to rest, is built under note n2620, point 3 (below). A first try of it at 7:44 PM MT moved the ticks and turned my pool test red by 3 ticks; it was taken back, and the cause is mended below.
- Places 1, 2, 4 and 5: NOT DONE.

### Point 4: ring 1

- STATED: the faults of ring 1 were ruled in note n2440 (`out/work/perform/NOTE-1024.md`) and closed by note n2450 (`NOTE-1146.md`: "Ring 1 as you mailed it stands.").
- The commit: 52246dea, "The performer: with his head under the water he looks into the pool, and not long" (faults 1, 2, 4 and 5 of n2440). Fault 3 was ruled "the outline is not changed", fault 6 "no fault", fault 7 "not yours".
- The tests, in `src/perform/whole.test.ts`: 'looks into the pool with his head under the water, and not long (the lead's note n2440, point 2, faults 1, 2, 4 and 5) ...' and its broken copy 'a broken copy fails: a performer who, once his eyes are under, no longer knows of the water he stands in ...'. Both passed in the run of the four below.

### The take (MEASURED)

- `npm run perform -- --take whole` on 35f219c7 (1f8c709f with main laid in, kit files only): 39,776 ticks, 77 of the 77 acts.
- sha256 of `out/work/takes/whole.take.json`: b55d12014030f8730fc2364b61eb452e3931100de7df9aafb9beae238e063b30; of `whole.inputs.json`: 71c9845850018c24267d57feea04c770324da666e5224595697e9651da66583f. The pictures were drawn from this take.

### The pictures (copies in `out/work/perform/send/mail-n2610/`, git-ignored; each built frame beside its approved picture, unmarked)

1. pair-heart-first-look-tick-30340-take-b55d1201-beside-approved-S12.png
   - Seen: his look straight at the stand-in trunk; the idol's block on the altar at the frame's middle, the root flare under it, the chamber's walls round it; the lantern whole and lit in the lower left, the fist over it, the forearm from the left edge; the tool's tip at the lower right.
   - Gaps: (1) the lantern and the fist fill the lower left third of the frame, where the picture has the carved fallen slab and the ferns, and no hand; (2) his eyes stand 1.8 m nearer the tree and 0.42 m higher than the picture's camera and his view is wider (43 degrees high, the picture's 34.6), so the altar and the idol stand smaller and more of the floor shows; (3) the chamber is grey stand-ins on black: no roots round the idol, no shafts of light, no carved rings.
   - Next: on the lead's word only, the lantern lower or not raised at this first sight.
2. pair-heart-crown-tick-30560-take-b55d1201-beside-approved-S12.png
   - Seen: the stand-in trunk running up the frame's middle to the grey round of the crown; no hand and no lantern in the frame.
   - Gaps: (1) this is the second look, 42 degrees up, and the picture has no such view to set beside it; (2) the crown is a flat grey round on black; (3) nothing of the chamber's walls shows at this tilt.
   - Next: nothing from the performer; the tree is the builders'.
3. pair-sideroom-read-tick-27596-take-b55d1201-beside-approved-S11.png
   - Seen: his look 42 degrees down on the grey slab, bent over it; the lantern whole and lit at the left, held by its top, the forearm from the lower left; the tool and the right hand large at the right; the jamb's stand-in wall at the upper left.
   - Gaps: (1) the journal cannot be told: its stand-in is as grey as its slab (by code its middle stands at x +0.06, y -0.59 of the frame); (2) the picture is seen from the top of the steps, 1.47 m from the journal, with the skeleton, the bedroll and the lying lantern in view, and he reads from 0.70 m and sees only the slab; (3) the tool in his right hand stands large at the right, where the picture has no hand.
   - Next: on the lead's word, one look from the top of the steps as the picture has it, before he steps in; the right hand lower while he reads.

### Not done, or open

- NOT DONE: walk_builder's places 1, 2, 4 and 5 (n2610, point 5). Not reached: notes n2620 and n2630 came first.
- MEASURED for place 5, not mended: the crossing's first stop ("Climb down off the broken end (4 s)") is not stood, but he is within 1 m of its point for 3.7 s while he climbs down. Whether 4 s more are to be stood at the foot: a ruling is asked.
- NOT DONE: n2550's list (n2610, point 7). The time of `src/perform/whole.test.ts` grew by the two new copies: 505.5 s for its 52 tests in the run of the four below.
- OPEN: the tool in his right hand stands large at the right of the frame while he reads (his look 42 degrees down, the hand at its rest). Not asked; not changed.

### The four, alone (MEASURED)

Gate33 on head 35f219c7, 7:52:04 to 8:21:43 PM MT, Dec 4, 2026; log `out/work/perform/gates/gate33-35f219c7.log`, git-ignored.

- `npx tsc --noEmit`: clean. `npm run build`: exit 0.
- `npx vitest run --exclude tests/hands/reading.test.mjs`: 195 files passed of 195; 2122 tests passed, 1 expected fail, 2 skipped, of 2125; 1628.13 s.
- `npm run determinism`: PASS, 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order.
- `npm run perform -- --take whole`: the take above, the same bytes.
- `tests/hands/reading.test.mjs` was left out of the run of the tests, as the lead asked; it was NOT run alone.

## Notes n2620 and n2630: the fight at any tick, the frozen head, the first look on the boat (Dec 4, 2026)

The lead's notes n2620 (7:54 PM MT) and n2630 (8:10 PM MT) of Dec 4, 2026. MEASURED where a number stands; STATED where a word of a note or of another builder is given; UNKNOWN is said so.

### The head, and what it carries

- `agent/perform` now carries `agent/walk` at 8fd6d429 (n2630, point 1), laid in by a merge (b2f38273): the walker's place on the boat's deck at the start, 1.61 m further back.
- NOT laid in: `agent/walk` has moved on since (5bde8c4f, with ef972d03, "a walker held at a wall is set to his place, not added up again"). No note names that head to me; the lead is asked.
- The commits: ed7b5e72 (the fight, the pool's look, the frozen head), 6cafe150 (the first look on the boat), adc9cdd3 (the tests of both), be891e6a (main laid in, kit files only).

### n2620, point 2: the fight plays its acts whatever tick he comes to it at (commit ed7b5e72)

- MEASURED on b2f38273, before any mend: the take ran 39,892 ticks (39,776 before walk's head), all 77 acts; the fight had the lantern's act (`roots.rears:light:spider`) once, and for about 1,200 ticks no hit counted.
- STATED by walk_builder: "he plays from the state he is in, so a later arrival meets the fight in another phase." MEASURED, the two causes behind it, both in `src/perform/whole.ts`:
  1. The lantern at its rest hangs 1.17 to 1.20 m over his feet, and the spider counts its light from 1.2 m (`lightHeightM`): the act fell or did not by a hand's sway. He never raised the lantern at the spider on purpose.
  2. `hit` worked out where to step in at the tick the spider's strike threw its body 0.4 m forward: he then stood 2.90 m from it, not 2.50 m, and the blade did not reach.
- Mended: at each rear he raises the lantern at it (`lightAtIt`: the raise of a look, at the same place in his view; `lightHeld`: held until the spider flinches, or let go where the rear is nearly over), then steps back as before; once a hit has counted he raises it again for the rear that follows. `lanternTick` does not lower a raise of the fight while a creature is after him. `hit` waits out the strike before it works out the step in.
- MEASURED after, on the take below: the lantern's act 4 times, 4 hits of 4, the spider fallen, no set-back; in the second performance, begun 80 ticks later, the same: 4 times, 4 hits of 4, fallen, no set-back. All 77 acts of the route come past.
- The test, `src/perform/whole.test.ts`: 'plays the fight's acts whatever tick he comes to it at (the lead's note n2620, point 2) ...': the kept take, and a second performance that waits 80 ticks more before its first step and is played to the fight's end; each must have the lantern's act 3 times or more, every hit counted once, the spider fallen and no set-back. Its broken copy, a performer whose hand with the lantern never leaves its rest, is named for the lantern's act (a second performance, to the fight's end).
- A change of a test of mine, named as asked: my lantern test ('raises the lantern into the lower left of his view where he stops to look ...') no longer counts the raises in the fight's own states (the rears, the opening) as looks of a stay; they are held as long as the spider rears, not for 2 to 4 s.
- "The logs the same way if they slip": NOT examined beyond this: all 77 acts of the route come past on the take below, the log run's among them. Whether an act of the logs falls by chance of the tick was not tried with a late start.

### The pool's pull: the same illness (commit ed7b5e72)

- MEASURED: with any shift of the ticks my own pool test went red by 3 to 7 ticks ("through the pull ... outside the middle third"). His look under the water rested on where the ring lay; at the tick it gives, the scene has it 0.2 m nearer to him, 0.34 of the half frame below the middle (the third ends at 0.333), until his head had followed.
- Mended: until the thing gives, his look rests between where it lies and where his hand will draw it. MEASURED on a trial: through the pull the place where it lay stands at +0.06 to +0.14 of the half frame and the ring at -0.26 to -0.19. The test is unchanged.
- A change of a test of mine, named: the broken copy of the pool's test (a performer who no longer knows of the water) was named for five faults; the third, "the furthest thing never in the middle", held only by the tick he went under at (the furthest thing is read at that tick, and he chanced on it once the ticks moved). That one fault is now shown on a copy of the kept take's record with the ticks of the furthest thing in the middle third taken away, not on the second performance; the other four stay on the second performance.

### n2630, point 2: red 12, the head frozen at tick 7,027 (commit ed7b5e72)

- STATED by walk_builder (8:21 PM MT): `src/perform/whole.test.ts`, 'moves without a fault of the motion watch at any tick of the whole take ...', "tick 7027: the head is frozen"; he stands still in `crossing.shallows`, his look 42 degrees down, at the turning point of a slow sway, where two ticks give the same head to the last grain.
- Mended in `src/perform/performer.ts`: where the head's input (its height, its yaw and its tilt, rounded as the inputs are) equals the last tick's, its yaw is carried one grain (1 part in `roundTo`) on the way it was going. It is the least mend. A fuller one would keep the tilt's own drift alive inside the neck's limit, where the tilt is pinned at 42 degrees; not done.
- The test is unchanged and passes: 0 faults of the motion watch in 40,126 ticks.

### n2620, point 3: his first look on the boat (commit 6cafe150)

- STATED, n2620: "Give him S01's look for the first seconds, then the look he has now."
- Built, in `src/perform/route.ts` (`landingClip`, `ridesIn`): his look goes the way the first area's camera looks (`world/layout.json`: from its `p` to its `look_at`, 9.0 degrees down), carried from his own eyes. It stands twice: in the first seconds of the take, as the boat begins to carry him in, and again as his first look where the boat has come to rest; there his eyes stand where the picture's camera stands (walk's mend). After each, the look he had before: the eyes on what stands on the post. No key was added: the look is held for `aimEaseSeconds` + `headSettleSeconds` + the longest of `lookSeconds`.
- Why twice: "the first seconds" reads as the take's first seconds, and the numbers the note gives (pitch +2.3, 16 degrees further left, the post mid-frame) are those of the boat's rest. The lead is asked whether both stay.
- MEASURED on the take below: as the boat carries him in, the camera's line stands in the middle quarter of his view for 3.2 s from tick 16 (his head at -8.7 degrees by tick 60; the camera's line is at -9.0); the boat lies still at tick 601; there the line stands in the middle quarter for 4.3 s, first at tick 621; then his eyes go to the post (pitch +1.7) and he steps off at tick 933. The pair of the rest, tick 720, is in `out/work/perform/send/mail-n2620/` (git-ignored).
- The test: 'looks first, on the boat, the way the picture of the landing looks (the lead's note n2620, point 3) ...'. It reads the camera from the layout on its own. Its broken copy is a performer of the landing take whose look is held aside until his first step (a second performance, short), and two copies of the kept take's record whose look comes a tick late (not second performances).

### n2620, point 5: whether the whole take moves (MEASURED)

- It moves at every tick, from tick 1: his place on the deck at the start is walk's mend, and his first look is new.
- 39,776 ticks on 35f219c7 (the head of the four of 8:21 PM MT); 39,892 with walk's head alone (+116); 40,126 on this head (+350 on 35f219c7, +234 on walk's head alone). sha256 of `out/work/takes/whole.take.json`: 1d9da15c356383b9c1986f45d89fae6e3797a62d234e2355f296e8bf17a5c53d; of `whole.inputs.json`: 114b45ba7729b068ab175c0f5757d587f88f2315936309c9a79f7928f5a758ad.

### n2620, point 6: the hands on the stone disc

- NOT laid. hands_builder's mail of 8:12 PM MT has the two grips (x +0.191 and -0.191, z +0.06, under the rim, 0.38 m apart) and the tip (22 degrees, drawn on its side). Its head was "not yet pushed, four not run" then, and no word of a green head has reached me since. The take does not move by it.

### Slips

- The message of commit adc9cdd3 says "a second performance to the fight's end, and a third that starts 80 ticks later". That is wrong: the test holds the kept take and ONE second performance, begun 80 ticks later. The test's own name says it rightly.
- 7:32 PM MT: I pushed 1f8c709f before main's f150df65 (kit files only) was laid in; mended at once (b72b6fe9).
- The first writing of the boat's test asked for the camera's line within three quarters of the half frame and called it the middle quarter; found before it was committed, and mended.

### Not done, or open

- NOT DONE: walk_builder's places 1, 2, 4 and 5; n2550's list; the hands on the disc (above).
- OPEN, asked of the lead: the side room from the top of the steps as S11 frames it; the heart's first sight with the lantern lower or not raised; walk's ef972d03; the first look twice or once.

### The four, alone (MEASURED)

- The four did NOT run to an end on that head (67290958): my two test files passed on its tree, bar one broken copy that was mended after and passed alone; the run of the four, alone, was begun at 9:02 PM MT and stopped by me at 9:12 PM MT, with no result, when the lead's note n2650 named walk's newer head. The four of the head that carries it stand in the section below.
- Reds expected in it, another folder's each (n2630, point 3; walk_builder's check 75, reds 1 to 11): `src/scenes/landing/landing.test.ts` (1), `tests/core/world-run.test.ts` (1), `src/hands/messages.test.ts` (7), `tests/core/page.test.mjs` (1), and `tests/hands/reading.test.mjs` (1), which is left out of my runs as the lead asked.

## Notes n2650 and n2660: the look from the side room's steps, the reading hand, the lantern at the heart, the boat in his view (Dec 4, 2026)

The lead's notes n2650 (8:52 PM MT) and n2660 (9:00 PM MT) of Dec 4, 2026. MEASURED where a number stands; STATED where a word of a note or of another builder is given; UNKNOWN is said so.

### The head, and what it carries

- `agent/perform` now carries `agent/walk` at 5bde8c4f (n2650, point 4), laid in by a merge (66a123ea) in the place of 8fd6d429, and `main` at 042d2bd7.
- The commits since 67290958: 66a123ea (walk laid in), 31d0142d (`whole.ts`: n2650, points 2 and 3), eb3f55ab (their tests), 932c2e38 (his eyes at the height of the picture's camera at the top of the steps; its guard).
- The run of the four on 67290958 was stopped by me at 9:12 PM MT, with no result, when n2650 named walk's newer head.

### n2650, point 1: the printed ends of 35f219c7

- Mailed to tools_builder at 9:13 PM MT, once (the ends of gate33's log on 35f219c7, as a copy).

### n2650, point 4: red 12 on walk's 5bde8c4f

- The mend of the frozen head (commit ed7b5e72, `src/perform/performer.ts`) stands on 5bde8c4f. MEASURED: laying 5bde8c4f in moved no tick (the take stayed at 40,126 ticks); the motion watch names 0 faults on the take of this head.

### n2650, point 2: the side room (commits 31d0142d, 932c2e38)

- STATED, n2650: "At the top of the steps he stops and looks where S11's camera looks: the slab with the journal, the skeleton, the bedroll and the lying lantern in his view, as long as his other first looks. Then he steps in. The room's cues keep their order. While he reads, the right hand lower, out of the slab's way."
- Built, in `src/perform/whole.ts` (`viewFrom`, `viewFirst`): where a point of an area's way with no stop of its own lies within performer.build.passWithinM over the ground of the camera of the area's picture (world/layout.json), in an area none of whose stops sends his look up, he comes to that point, stops, and looks at the point where the camera's line of sight meets the area's floor, for the ease and the settling of his head and a longest look (performer.build.lookSeconds), once. Only the top of the side room's steps answers to that ([-4.7, -1.0, -36.7]; the camera stands 0.26 m from it over the ground). Then the act of the place is played from there: the cues keep their order.
- His eyes come down to the camera's height as he comes by the point (1.25 m over the landing, from the layout's camera; no key added), and stay there until the act bends him over the journal. Why: the passage's roof stands 1.5 m over the landing, and a standing head (walk.eyeHeightM) stands inside it. See the slip below.
- While he reads: the rest of the hand at his right is lowered by twice performer.build.glanceCarryLowerM (0.4 m) from the start of the act until his stay over the journal ends, eased over performer.build.lanternLook.easeSeconds (`lowTick`, `LOW_TIMES`). Once that key's 0.2 m left the hand over the slab, at [0.56, -0.77] of the frame; twice takes it under the lower edge. No key was added; the lead is asked whether it wants one.
- MEASURED on the take below: he stands by the point at 299 ticks from tick 27,311, his eyes 1.25 m over his feet and inside no solid; the five things stand in his frame at once at 235 of them (3.9 s; the longest look is 2.4 s); his pitch is -27.8 degrees there (the camera's is -25.7; he stands 0.26 m behind it). The hand at his right stands under the frame's lower edge through that look (at [0.45, -2.0] of the frame, the lower edge at -1) and at each of the 583 ticks he reads (9.7 s from tick 27,603; at its lowest at -1.41). The blade it holds still reaches up into the frame while he reads: see the pair in the mail.
- The tests: 'looks from where the picture of the place was taken before he steps in ...' and 'has the hand at his right lower while he reads, out of the way ...', each with a broken copy made on a copy of the take's record.

### n2650, point 3: the lantern at rest at the heart (commit 31d0142d)

- STATED, n2650: "From the heart's doorway until his look up at the crown is done, the lantern is at rest ... move no stop for it yet."
- Built: `standOut` raises no lantern at a stop whose first look is the picture's. No stop was moved.
- MEASURED: his look up at the heart's first stop is done at tick 31,178; the lantern is raised at 0 ticks of the area up to it. The lantern is in no hand there at all: it hangs at his side from the flooded hall on, and he takes it in his hand again in `heart.freed`, where the raise of that area stands (5 raises in the take, one in each area performer.build.lanternLook names at the least).
- The test: 'keeps the lantern at rest from the doorway until his look up is done ...', with a broken copy (a copy of the take's record, the lantern up one tick before the look up is done).

### Whether the whole take moves (MEASURED)

- 40,112 ticks, 77 of the 77 acts, ended in `escape.away`. sha256 of `out/work/takes/whole.take.json`: 31a22d371e84c322b7babdc47a5a0c84758acb9388f86d90ca9bb5d8d9670166; of `whole.inputs.json`: 1bcce3662151c20ba715f032a67aa15f4f00ea2b897465ce982883eb9dfc0ff0.
- Against 35f219c7 (39,776 ticks, the head of batch 33): it differs from tick 1; 336 ticks more.
- Against 67290958 (40,126 ticks, the head of my mail of 8:34 PM MT): the first differing tick is 27,097, where he comes into `sideroom.cell`; 14 ticks fewer (the look from the steps is new; the raise at the heart's first stop is gone).
- `tools/kept-take.json` is not written by me.

### n2660: what of the boat lies in his view (MEASURED by code; nothing was moved for it)

- The boat's stand-in is one box (world/layout.json, "Flat boat": 1.2 wide, 0.45 high, 4.5 long; its top at y -0.9; its bow at z 64.95 at rest). It has no thwart and no rope. The boat lies still from tick 600; his first step is at tick 933.
- Ticks 0 to 660: some of the boat's top stands in his frame at 196 of the 660 ticks the take has there (tick 1 is its first): ticks 31 to 199 and 634 to 660 (on to tick 867), the two spans of his look along S01's line (commit 6cafe150), his pitch -6.9 to -8.9. At the most 4.5 percent of the boat's top: the bow's last 0.20 m, at the lower edge. At ticks 1 to 30 and 200 to 633 (his pitch -6.7 to +6.4) nothing of it.
- S01's own camera, as the layout places it (1.39 m over the deck, 9.0 degrees down, 39.72 degrees high), has 4.3 percent of the same box in its frame: the bow's last 0.20 m. So by the layout's numbers his look has what the camera has. The approved picture shows more: the layout's own note on the boat says "only the front 1.5 m is pictured".
- The pitch that brings in the front 1.5 m, from his head at rest (tick 720), his yaw as S01's: -30 degrees. By steps: -9: 0.20 m; -12: 0.50 m; -15: 0.70 m; -18: 0.90 m; -21: 1.10 m; -24: 1.25 m; -27: 1.40 m; -30: 1.55 m.
- What it costs the two messages at the start ("Take the machete.", "Take the lantern.", both showing from tick 1): at -9 they stand at [0.03, 0.48] and [-0.10, 0.09] of the frame (the upper edge at 1). To -18 both stay in (0.93 and 0.51). From -21 the machete's line is out at the top (1.08); from -30 the lantern's too (1.10); the post's top is out from -27. So the front 1.5 m of the boat and the two lines do not stand in one frame of his: 0.90 m of the deck is the most with both lines in.
- The pair beside S01 is in the mail (tick 720 of the take, a copy).

### Changes to my own tests (named as asked)

- `src/perform/whole.test.ts`: the record of a stop gains `upLast`, the last tick his head is up at what the stop's words name. New: the three tests named above with a broken copy each (six). The watch of the look from the picture's place also holds that his eyes stand inside no solid of the place; its broken copy stands him there at his full height and is named with "Side passage roof".

### Slips

- The first form of the look from the steps (commit 31d0142d, pushed in e8d23933 at 9:21 PM MT and in db8ed61d at 9:35 PM MT) left him at his full height: his eyes stood inside the passage's roof, and the still of tick 27,440 showed one grey face. My test passed on it, because it asked only where the things lie along his look. The pair found it, not the test. Mended in 932c2e38; the test now holds it.

### Not done, or open

- NOT DONE: on his way back out of the side room, and for the last step up before he lowers his head, his standing head still passes through the passage's roof (the roof stands 1.5 m over the landing; world/layout.json). He lowers it only for the look and the walk in. Next to mend.
- NOT DONE: the hands on the disc (n2620, point 6: no word of hands_builder's green head has reached me); the logs with a late start; walk_builder's places 1, 2, 4 and 5; n2550's list. No stop was moved at the heart (as ruled).
- SEEN, not mine alone: as he reads he stands on the raised slab's edge (his feet at y -0.845, the slab's top), 0.15 m over the floor.
- OPEN, asked of the lead: S01's look at the take's start and at the boat's rest, both or the rest only; a key of its own for the lowering of the reading hand.

### The four, alone (MEASURED)

- The four ran alone on 53a5bb07, from 9:56:41 to 10:24:25 PM MT, Dec 4, 2026 (nothing beside them on the machine; the log copied aside before any later run). This commit changes this report alone.
- `tsc`: no fault. `build`: ended with 0.
- `vitest` (with `tests/hands/reading.test.mjs` left out, as the lead asked; it was not run alone either): 198 files, 194 passed, 4 failed; 2,154 tests, 2,141 passed, 10 failed, 1 expected fail, 2 skipped.
- The 10 reds are another folder's each, the reds 1 to 9 and 11 of n2630, point 3 (they hold the old start place; I changed none of them). None stands beside them, and none is under `src/perform/`:
  - `src/scenes/landing/landing.test.ts`: "stands the walker in the boat at the height the layout gives, and holds him from the boat to the first run".
  - `tests/core/world-run.test.ts`: "says a preset is built where the walker stands on a floor that moves in the state it makes, with no floor of the ground under it".
  - `src/hands/messages.test.ts`, 7 tests: "grow no larger in the view past the reading place ..."; "are placed when he comes within messages.readDistanceM of the solid that shuts it ..."; "name each thing the walker lacks ..."; "stand one over the other in every pair ..."; "nearer than messages.readDistanceM keep their size in his view ..."; "go to a place that moved at hands.build.wordsMoveMps and no faster ..."; "are brought before a solid ...".
  - `tests/core/page.test.mjs`: "an emulator run: the greys of the stand-ins in a session are the flat view's, within one step of 255 ...".
- Determinism: PASS, 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order.
- The performer's whole take: ended in `escape.away` after 40,112 ticks (11.14 min), 0 set-backs, 77 of the 77 acts, 0 refused; sha256 of `whole.take.json` 31a22d371e84c322b7babdc47a5a0c84758acb9388f86d90ca9bb5d8d9670166, of `whole.inputs.json` 1bcce3662151c20ba715f032a67aa15f4f00ea2b897465ce982883eb9dfc0ff0.

## The side passage's roof (after note n2710; my own next mend, named in the mail of 10:26 PM MT)

### What stood (MEASURED on the take 31a22d37)

- On his way back out of the side room his standing head went through the stone of "Side passage roof" (world/layout.json: 2.55 by 0.4 by 2.0 m, its underside 1.5 m over the landing): his eyes stood inside it at 99 ticks, 29,802 to 29,900. At no other tick of the whole take did his eyes stand inside a still box of the layout (counted by code over every tick, outside the tests).
- Why: the walk holds no head by a roof (its ground carries no ceiling), and he lowered his head only for the look from the steps. He reads from a place 5 mm before that roof's face, 0.155 m over the landing, so his first step back took his eyes into it.

### The mend (`src/perform/whole.ts`, `roofTick`; `src/perform/performer.ts`)

- Each tick he asks the still boxes of world/layout.json (neither water nor a void) what stands over his standing eyes, and within half his body's width over them (walk.bodyWidthM, the room of a head's top): over his feet, over his head, half his body's width before him, and at three places along the way his feet go in the time the lowering takes. Where a lower head is free of it, he lowers his head by that much (engine.desktopLoweredHeadM the lowest); where no lowering frees the place it is a wall, and nothing is lowered.
- His feet wait for his head: where his eyes, as high as they are at that tick, would go into the roof half his body's width on, he does not walk on until they are under it (`Performer.holdBack`).
- What another act asks of his head stands under it (the look from the steps, the bend to the journal): he takes the lower of the two, and goes back to the other's past the roof.
- `src/perform/performer.ts` gains `holdBack` and the name `DUCK_SETTLE_TIMES` for the 1.6 it had. No key was added and none is read anew: walk.bodyWidthM, walk.eyeHeightM, engine.desktopLoweredHeadM and performer.build.headSettleSeconds are in `src/perform/config-paths.ts` already.

### MEASURED on the new take (33f27a4fc7259d89c49450eabc76fe8d72ef8f5bf270f83de0a24392f79d3772, 40,086 ticks, 77 of the 77 acts, ended in `escape.away`)

- His eyes stand inside a still box of the layout at 0 ticks of the whole take (by code over every tick).
- In the side room his head stands under a roof at 3,013 ticks (27,096 to 30,108), his eyes 1.02 m over his feet at the least, inside a solid at 0 of them (the test's own line).
- On his way out his head goes down from tick 29,799; his feet stand at the place he read from until tick 29,815, when his eyes are under the roof's underside; he walks on with his eyes 1.10 m over his feet and has raised them again by tick 29,988, on the steps down to the hall, where the roof stands higher over him.
- The look from the steps and the reading stand as they were: by the point of the steps he stands at 299 ticks from tick 27,311, his eyes 1.25 m over his feet, with every thing of the picture in his frame at 235 of them (3.9 s); he reads at 583 ticks (9.7 s) from tick 27,603, the hand at his right in his frame at 0 of them.
- The take moves: against 31a22d37 (my head of 10:26 PM MT) the first differing tick is 27,542, where he comes under the roof at the top of the steps; old length 40,112, new 40,086 (-26).

### Tests (changed and new; `src/perform/whole.test.ts`)

- The watch of a picture's place gains `under`: every tick of the area at which his head stands, on the plan, under a box of it that begins over his feet.
- New: 'lowers his head under a roof that stands lower than it, on his way in and on his way out ...': at every such tick his eyes stand inside no solid of the area.
- New, its broken copy (a copy of the take's record): his eyes put back at walk.eyeHeightM over his feet; named with "Side passage roof" (374 of the 3,013 ticks).
- The guard is held for the areas that have a picture's place (the side room); the count over the whole take above is by code, not by a test.
- My two test files: 78 of 78 passed on this tree (76 before, and the two new).

### Seen in the still, and not done

- Still (a copy with the mail): `built-sideroom-way-out-tick-29880-take-33f27a4f.png`: the passage's two walls left and right, the hall's floor and far wall between them, no grey face before his eyes. His right hand and the blade stand high in the lower right of the frame: with his head lowered his hands stand higher in his view.
- NOT DONE: the hand at his right lowered with his head under the roof on the way out (as it is at the look from the steps); the blade over the slab's right end while he reads; the left hand's fingers at the look from the steps; the hands on the disc; the logs with a late start; walk_builder's places 1, 2, 4 and 5; n2550's list.

### The four, alone (MEASURED)

- The four ran alone on bef6aac7 (the head with this section and main at 1272265b laid in), 10:55:59 to 11:22:53 PM MT, Dec 4, 2026; nothing else on the machine; log `out/work/perform/gates/gate33-bef6aac7.log` (git-ignored). `tests/hands/reading.test.mjs` was left out of the run, as the lead asked.
- `npx tsc --noEmit`: no error. `npm run build`: exit 0.
- `npx vitest run`: 4 files failed, 194 passed (198); 10 tests failed, 2,143 passed, 1 expected fail, 2 skipped (2,156). Two tests more than on 53a5bb07 (2,154): the two new ones of this section, both passed.
- The 10 reds are the same 10 as on 53a5bb07, each another folder's (n2630, point 3, reds 1 to 9 and 11); none is under `src/perform/`, none stands beside them:
  - `src/scenes/landing/landing.test.ts` (the scenes): "stands the walker in the boat at the height the layout gives, and holds him from the boat to the first run".
  - `tests/core/world-run.test.ts` (the core): "says a preset is built where the walker stands on a floor that moves in the state it makes, with no floor of the ground under it".
  - `src/hands/messages.test.ts` (the hands), 7 tests: "grow no larger in the view past the reading place ...", "are placed when he comes within messages.readDistanceM ...", "name each thing the walker lacks ...", "stand one over the other in every pair ...", "nearer than messages.readDistanceM keep their size ...", "go to a place that moved at hands.build.wordsMoveMps ...", "are brought before a solid ...".
  - `tests/core/page.test.mjs` (the core): "an emulator run: the greys of the stand-ins in a session are the flat view's, within one step of 255 ...".
- `npm run determinism`: PASS, 9 draws in 4 fresh browser processes, every frame the same bytes.
- `npm run perform`: ended in `escape.away` after 40,086 ticks; sha256 of `whole.take.json` 33f27a4fc7259d89c49450eabc76fe8d72ef8f5bf270f83de0a24392f79d3772, of `whole.inputs.json` 0b079d09735ad062d39529f21138095e004ccd437c5fdf75f7500649872ca585: the same as before the run.
- The looks of this take lie under `out/look/` on this branch from this commit on (the lead's note n2750, ruling e), each under 1 MB, the built stills alone: `perform-*.png`, the subject, the tick and the take in each name.

## The lead's rulings of note n2750 (b, c, e) and note n2770

Written Dec 4, 2026, late evening MT. MEASURED where a number stands.

### c. A key of its own for the reading hand's lowering (commit 5fa59595)

- New key, in the performer's own part of the config: `performer.build.readCarryLowerM`, 0.4 (metres), with its note. It is what the code gave before it: 2 x `glanceCarryLowerM` (0.2). `src/perform/numbers.ts` reads it; `src/perform/whole.ts` lowers the hand at his right by it while he reads; the constant in code (`LOW_TIMES`) is gone.
- No tick moves by it: the whole take played on that commit's tree has the same bytes as before it (40,086 ticks, `whole.take.json` 33f27a4f, `whole.inputs.json` 0b079d09).
- My test changed with it: the broken copy of the reading ('a performer whose right hand is at the height it has without the lowering is named') reads the new key in the place of 2 x `glanceCarryLowerM`.

### b. The picture's look at the boat's rest only (commit 32399ea2)

- "The rest only. S01's look is owed at the boat's rest; the take's start keeps its look ahead along the boat's way." `landingClip` (`src/perform/route.ts`) no longer takes the look of the first area's picture in the first seconds of the take; it stays his first look where the boat lies still.
- The take moves at every tick: first differing tick 1; 40,086 ticks before, 40,324 now (+238); 77 of the 77 acts, ended in `escape.away`, 0 set-backs. sha256 of `whole.take.json` 82ebfdeb31b1daa27e7f57d81bbae7f42bd312f155b729a1c701505cb4dd6ee5, of `whole.inputs.json` 3a5b828d7af6ea4bb3afc57cc6f1f530cecd1e3eba51eb8cbf0fd46963df9064.
- On the new take: the boat's way stands in the middle quarter of his view for 68 ticks (1.13 s) from tick 1; as the boat carries him in the picture's line stands there at 0 ticks; the boat lies still at tick 601; there the picture's line stands in the middle quarter for 5.5 s before his first step, first at tick 621.
- The rest of the take, on the new ticks: the look from the steps 299 ticks from tick 27,542 (eyes 1.25 m over his feet, all five things in his frame at 236 ticks, 3.9 s); he reads at 583 ticks (9.7 s) from tick 27,833, the hand at his right in his frame at 0 of them; his head under a roof of the side room at 2,989 ticks (27,329 to 30,317), eyes 1.02 m over his feet at the least, inside a solid at 0; the heart's look up done at tick 31,376 with the lantern raised at 0 ticks before it; the fight: the lantern's act 4 times, 4 hits of 4, fallen, 0 set-backs, and the same begun 80 ticks later.
- My test changed with it, and named here: 'looks first, on the boat, the way the picture of the landing looks ...' is now 'looks ahead along the boat's way at the take's start, and the way the picture of the landing looks where the boat lies still ...'. The boat's way is read from the walk alone (the way his feet are carried from one tick to the next), with no rise or fall, from his own eyes. It holds: that way in the middle quarter of his view within the ease and the settling of his head after the start (`aimEaseSeconds` + `headSettleSeconds`) and for no less than that long; the picture's line there, as the boat carries him, for no look of its own (less than the shortest of `lookSeconds`); and at the rest what it held before.
- Its broken copies: a performer who looks to his side at every tick (a second performance of the landing take) is named at the start (the boat's way in his view for 6 ticks, 0.10 s) and at the rest; copies of the kept take's record are named for the picture's look held for a longest look as the boat carries him in (what stood before the ruling), for the look ahead a tick late, and for the look at the rest a tick late.
- My two test files: 78 of 78 on this tree.

### e. The looks on this branch

- `out/look/perform-*.png`: the built stills alone, each under 1 MB, the newest of each thing only (the older file of a thing is removed as its newer one is laid in), the subject, the tick and the take in each name. Pairs beside an approved picture go with my mails only: they hold a copy of an approved picture and are larger than 1 MB.

### n2770: the reds' owners

- Mailed once each, as the lead ruled: scenes_near_builder (`src/scenes/landing/landing.test.ts`, 1 test), engine_builder (`tests/core/world-run.test.ts` and `tests/core/page.test.mjs`, 1 test each), hands_builder (`src/hands/messages.test.ts`, 7 tests).
- STATED by each in its answer (not checked by me): the mends stand on their own branches already (agent/scenes-near-logrun 7b587ed8; agent/core-state 2c4b93e4; agent/hands 33f348cc), none on main yet. Until they lie with this branch the 10 stay red here.

### The four, alone (MEASURED)

- The four ran alone on e116c710 (the head with this section and main at 82013dcd laid in), 11:48:07 PM MT, Dec 4, to 12:15:55 AM MT, Dec 5, 2026; nothing else on the machine; 9,720 MB free on the disk before it, 9,682 MB after; log `out/work/perform/gates/gate33-e116c710.log` (git-ignored). `tests/hands/reading.test.mjs` was left out of the run, as the lead asked.
- `npx tsc --noEmit`: no error. `npm run build`: exit 0.
- `npx vitest run`: 4 files failed, 194 passed (198); 10 tests failed, 2,143 passed, 1 expected fail, 2 skipped (2,156): the counts of bef6aac7.
- The 10 reds are the same 10 as on bef6aac7, named above, each another folder's: `src/scenes/landing/landing.test.ts` 1 (the scenes), `tests/core/world-run.test.ts` 1 and `tests/core/page.test.mjs` 1 (the core), `src/hands/messages.test.ts` 7 (the hands). None is under `src/perform/`, none stands beside them. None came of a full disk, an ended browser or a signal: each failed on what it holds, as on the head before.
- `npm run determinism`: PASS, 9 draws in 4 fresh browser processes, every frame the same bytes.
- `npm run perform -- --take whole`: ended in `escape.away` after 40,324 ticks; sha256 of `whole.take.json` 82ebfdeb31b1daa27e7f57d81bbae7f42bd312f155b729a1c701505cb4dd6ee5, of `whole.inputs.json` 3a5b828d7af6ea4bb3afc57cc6f1f530cecd1e3eba51eb8cbf0fd46963df9064: the bytes of the take measured above.
- STATED by scenes_near_builder at 12:07 AM MT, Dec 5 (not checked by me): with agent/walk 5bde8c4f laid over its head, `npx vitest run src/scenes/landing/` passes 23 of 23, the one red of that file among them; its green heads are 7b587ed8 and ca6a6fd4.

## The weakest look beside its picture (note n2810, point 1; note n2850, point 4): the reading in the side room beside S11

- Which: of this folder's looks beside their pictures the reading in the side room was the weakest. On take 82ebfdeb (tick 28,310) the blade lay over the right end of the slab he reads at, and the raised lantern with the forearm filled the left third, where S11 has the lying lantern and the bedroll.

### What changed (commit 2f37fc21, `src/perform/whole.ts`)

- While the hand at his right is asked down (`lowTick`: at the look from the steps and while he reads) what it carries hangs with it (`hangTo`): straight under the hand where the hand is higher over his feet than the blade is long; where it is not, as far down as the floor lets it, the blade's width over the floor, to his right; where a solid stands there, behind that; behind him at the last, where he came from. A side is taken where the blade's middle and its tip are clear of every solid. As the hand comes up the blade turns as the arm does again.
- No key is added (the lead's note n2850, point 3). The blade's and the grip's lengths are `hands.build.macheteBladeM` and `hands.build.macheteGripM`, read by code; the turn takes `performer.build.handSettleSeconds`, so that it keeps pace with the hand's way down.

### MEASURED by code on the whole take (the scene's own places, the frame drawn from his head)

- The take: 40,324 ticks, 77 of the 77 acts, ended in `escape.away`, 0 set-backs. EACH MOVE OF THE TAKE (n2650): against 82ebfdeb the first differing tick is 27,382 and the last 30,038; the length stays 40,324. sha256 of `whole.take.json` b6557987cddbb66d2c7a7286ac66aad226eb7eff01d19578b6fff46fe313f2a9, of `whole.inputs.json` 8728e0dabf90f296d05bab298a296f967e67e736c017822cf942a35a55058f3e.
- In the side room (2,989 ticks, 27,329 to 30,317) the blade stood in his frame at 1,999 ticks before and stands there at 400 now: ticks 27,329 to 27,382 as he comes in, before the hand goes down, and ticks 29,972 to 30,317 on his way out.
- At the 1,218 ticks his head is bent down as far as it goes with his feet still: the blade in his frame at 1,218 before, at 0 now. At the 583 ticks the test takes for the reading (from tick 27,833): at 0. At the 299 ticks of the look from the steps (from tick 27,542): at 202 before, at 0 now.
- The blade's tip is at no tick of the side room lower than his feet (0.002 m over them at the least). A first form, with the blade straight down at every height of the hand, took the tip 0.08 m under his feet as he bent to the slab; that form is not in the commit.
- While he reads the blade points behind him (the hand's turn a half turn from his look): the two sides asked before it, to his right and behind that, are not clear by `hangTo`'s own check. Which solid stands there is UNKNOWN: it was not measured.

### The test (`src/perform/whole.test.ts`), changed and named here

- 'has the hand at his right lower while he reads ...' now also holds the blade: at the ticks he reads it stands in his frame at no more than a tenth of them (where it leaves the grip, its middle and its tip are asked), and its tip is at none lower than his feet. The fault lines of the hand and of the blade are given side by side, no longer the first alone.
- A new broken copy, of the take's record: a blade that points where he looks is named ("so it lies over what he reads", 583 of 583 ticks), and a blade that hangs straight down from the lowered hand is named ("it hangs in the floor").
- My two test files: 79 of 79 on the tree of 2f37fc21.

### The looks (take b6557987; stills under `out/look/`, pairs with my mail)

- The reading at tick 28,000 beside S11. Seen: the slab wide in the middle and right, the low blocks at the left, the walls above; no hand, no blade, no lantern of his. Gaps: (1) the end of the blade's grip stands at the lower edge right of the middle (the hand is just under the edge, and the grip's end points forward as the blade points back); (2) his look goes down more steeply and from nearer than S11's camera: the block that stands for the skeleton is cut by the upper edge (0.95 of the frame's half height); (3) grey stand-ins: the journal, the lying lantern, the bedroll and the skeleton cannot be told.
- The reading at tick 28,310 beside S11 (the tick of the pair before). Seen: the lantern raised at the left in his left hand, as the lead's note n2610, point 2, has it (out of the frame's middle, 0.66 m from his eyes); the blade gone. Gaps: (1) the raised lantern and the forearm fill the left third from about tick 28,193 to tick 28,412 of the reading, over the place of the lying lantern (-0.65, -0.5 of the frame); (2) the grip's end at the lower edge; (3) grey stand-ins.
- The look from the steps at tick 27,671 beside S11. Seen: the room from the top of the steps; the blade's tip gone. Gaps: (1) the fingers of his left hand at the lower left; (2) grey stand-ins; (3) no light of the lantern.
- Next: the raised lantern while he reads (a place of its own nearer the left edge, or the hand at his left lowered as the right is: the lead's word, since n2610 rules the lantern there and a place needs numbers no key holds); the left hand's fingers at the look from the steps; the grip's end.
- The stills of the boat's rest (tick 720), the way out (tick 30,136) and the heart (tick 31,094) under `out/look/` stay those of take 82ebfdeb: the two takes have the same inputs at every tick before 27,382 and after 30,038.

### The four, alone (MEASURED)

- The four ran alone on 4ed80354 (the head with this section and main at 4a2f261f), from 12:39:47 AM to 1:07:28 AM MT, Dec 5; 9,504 MB free on the disk before it, 9,466 MB after. `tests/hands/reading.test.mjs` was left out of the run, as the lead asked.
- `npx tsc --noEmit`: no error. `npm run build`: exit 0.
- `npx vitest run`: 4 files failed, 194 passed (198); 10 tests failed, 2,144 passed, 1 expected fail, 2 skipped (2,157). The 10 reds are the same 10 as on e116c710, each another folder's, none under `src/perform/`: `src/scenes/landing/landing.test.ts` (1), `tests/core/world-run.test.ts` (1), `tests/core/page.test.mjs` (1), `src/hands/messages.test.ts` (7). None came of a full disk, an ended browser or a signal.
- `npm run determinism`: PASS, 9 draws in 4 fresh browser processes, every frame the same bytes.
- `npm run perform -- --take whole`: ended in `escape.away` after 40,324 ticks; sha256 of `whole.take.json` b6557987cddbb66d2c7a7286ac66aad226eb7eff01d19578b6fff46fe313f2a9, of `whole.inputs.json` 8728e0dabf90f296d05bab298a296f967e67e736c017822cf942a35a55058f3e: the sums measured before the run.

## The next gap of that look: the hand at his left at the look from the steps (note n2850, point 4)

- Which: the first gap named at the look from the top of the side room's steps beside S11: the fingers of his left hand stood in the lower left of the frame.

### What changed (commit 4b5b48e7, `src/perform/whole.ts`)

- While the hand at his right is asked down (`lowTick`) the hand at his left goes down with it for as long as it holds nothing. Its share is eased over `performer.build.lanternLook.easeSeconds`, as the hand's own way down is, so that the hand makes no leap as the lantern comes into it. With the lantern in it the hand keeps its place: the lantern's place while he reads is the lead's (note n2610, point 2).
- No key is added (note n2850, point 3): the way down is `performer.build.readCarryLowerM`, the one the right hand has.

### MEASURED by code on the whole take (the scene's own places, the frame drawn from his head)

- EACH MOVE OF THE TAKE (n2650): against take b6557987 the first differing tick is 27,386 and every tick after it differs; the old length is 40,324 ticks, the new length 40,316 (8 ticks shorter: he comes to the reading 11 ticks sooner, at tick 27,897, and leaves the side room 7 ticks sooner, at tick 30,310). 77 of the 77 acts, ended in `escape.away`. sha256 of `whole.take.json` 4e9b88c5663bd68d0cc387486fb446f71cead72a8a29c9509305c048ea8a8696, of `whole.inputs.json` 36120c5eb4b9d675faca953383287f32dcabe4856eab65cdc0b766d3520ee864.
- Why the take is shorter is UNKNOWN: it was not measured which wait ends sooner with the hand lower.
- The middle of the hand at his left in his frame, in the side room: at 1,130 ticks before, at 865 now. Those left are the ticks with the lantern in it (from tick 28,178 on), which this change does not touch.
- At the look from the steps (the ticks he stands still by the picture's point before his head is bent down as far as it goes; 224 ticks by the test's count): the hand, its middle or the ends of its fingers, in his frame at 1 tick now. Before the change its middle stood in the frame from tick 27,580 to tick 27,739.
- As he then bends down by the same point (64 still ticks by the test's count, ticks 27,831 to 27,896 by mine): the hand's middle is below the frame (1.05 to 1.27 of its half height); the point taken for the ends of its fingers stands within the frame's lowest 0.14 of the half height. Before the change the middle itself stood well inside (ticks 27,811 to 27,897). In the still of tick 27,860 no hand is seen. This is named as a gap, not mended: the hand is 0.17 to 0.34 m over his feet there and has no room further down.
- The blade is as before: in his frame at 400 ticks of the side room, at none of the reading.

### The test (`src/perform/whole.test.ts`), changed and named here

- New: 'keeps the hand at his left out of the look from where the picture of the place was taken, where it holds nothing ...': at the still ticks by the picture's point, before his head is bent down as far as it goes (`performer.build.headMaxPitchDeg`, within a degree), the hand's middle and the ends of its fingers (half of `hands.build.handSizeM`'s length on, along the hand) are in his frame at no more than a tenth of them. The ticks at which the head is bent down are printed and not held (the gap above).
- Its broken copy, of the take's record: a hand at the height it has without the way down is named (193 of the 224 ticks, "so it lies over the lower left of what the picture shows").
- The rows of the look from the picture's place now also keep his head's and his left hand's place and whether that hand holds a thing; no other test reads them differently.
- A first form of this test held every still tick by the point and was red on the 64 ticks of the bend; it was narrowed to the look and the bend is named above, not hidden.
- My two test files: 81 of 81 on the tree of 4b5b48e7.

### The looks (take 4e9b88c5; stills under `out/look/`, pairs with my mail)

- The stills of take b6557987 and the two of take 82ebfdeb past tick 27,386 are replaced by stills of this take, since every tick from 27,386 on moved. The still of the boat's rest (tick 720) stays that of take 82ebfdeb: the inputs before tick 27,386 are the same.
- The look from the steps at tick 27,670 beside S11. Seen: the room from the top of the steps; no hand, no blade. Gaps: (1) grey stand-ins: nothing of the picture can be told but the blocks' places; (2) no light of the lantern, no warm side as in S11; (3) his look stands higher and further left than S11's camera: the slab lies in the lower right, in S11 the journal is right of the middle.
- The bend down at tick 27,860 beside S11. Seen: the slab wide, the low blocks left; the end of the blade's grip at the lower edge right of the middle. Gaps: (1) the grip's end; (2) the look goes down more steeply and from nearer than S11's camera; (3) grey stand-ins.
- The reading at tick 27,992 beside S11: as at tick 28,000 of the take before; the grip's end with a little of the hand at the lower edge.
- The reading with the lantern up at tick 28,302 beside S11: as at tick 28,310 of the take before; the raised lantern and the forearm fill the left third (the ask to the lead).
- The way out at tick 30,128 and the heart's first look at tick 31,086: as on take 82ebfdeb 8 ticks later; the blade in the lower right of both.
- Next: the lantern while he reads, on the lead's word; the grip's end at the lower edge; the hand at his right under the roof on the way out.

### The four, alone (MEASURED)

- The four ran alone on c3c2f6cd (the head with this section and main at a3ffc093), from 1:31:32 AM to 1:58:49 AM MT, Dec 5; 9,355 MB free on the disk before it, 9,317 MB after. `tests/hands/reading.test.mjs` was left out of the run, as the lead asked.
- `npx tsc --noEmit`: no error. `npm run build`: exit 0.
- `npx vitest run`: 4 files failed, 194 passed (198); 10 tests failed, 2,146 passed, 1 expected fail, 2 skipped (2,159: two tests more than on 4ed80354, the left hand's and its broken copy). The 10 reds are the same 10 as on 4ed80354 and e116c710, each another folder's, none under `src/perform/`: `src/scenes/landing/landing.test.ts` (1), `tests/core/world-run.test.ts` (1), `tests/core/page.test.mjs` (1), `src/hands/messages.test.ts` (7). None came of a full disk, an ended browser or a signal.
- `npm run determinism`: PASS, 9 draws in 4 fresh browser processes, every frame the same bytes.
- `npm run perform -- --take whole`: ended in `escape.away` after 40,316 ticks; sha256 of `whole.take.json` 4e9b88c5663bd68d0cc387486fb446f71cead72a8a29c9509305c048ea8a8696, of `whole.inputs.json` 36120c5eb4b9d675faca953383287f32dcabe4856eab65cdc0b766d3520ee864: the sums measured before the run.

## Three measures on head b1d5939c (no code; notes n2620 and n2850)

Each was run by a script of mine under `out/work/perform/` (git-ignored), on the tree of b1d5939c. Nothing of the build changed.

### The logs with a later first step (note n2620, "the logs the same way if they slip"; NOT DONE until now)

- The whole take was performed four more times, each standing longer before its first step, as the fight's test does: 23, 80, 137 and 301 ticks.
- MEASURED: each of the four passes all 77 of the 77 acts, ends in `escape.away`, with 0 set-backs; the kept take the same.
- MEASURED at the log run: he comes to the sill at tick 14,374 on the kept take, at 14,447, 14,474, 14,575 and 14,712 on the four. He steps among the logs (`logrun.logs1`) at tick 15,530 on the kept take and with 23 and 80 ticks more, and at tick 15,710, one turn of the logs later (180 ticks), with 137 and 301 ticks more; he is past them 335 ticks later in every one. He waits for the logs' turn; in none of the five does an act of the logs fall.
- The length of the take, in ticks: 40,316 (kept), 40,448, 40,380, 40,546, 40,632.
- UNKNOWN still: every tick between. Five starts are five starts, not every one; no test holds this yet (a test of five whole performances would add about six minutes to my test file).

### What stands at his right while he reads (UNKNOWN in the section on the blade)

- MEASURED at tick 27,992: his hand is 0.275 m over his feet less the blade's width, so the tip is asked 0.441 m off on the plan. To his right the tip would stand 0.073 m inside the solid `Cans, mug and candle stub` of `world/layout.json`; behind that, to his right and back, 0.008 m inside `Side passage wall, south`; behind him both the tip and the middle are clear by 0.025 m. So the blade points behind him.

### Why the take is 8 ticks shorter with the left hand lower (UNKNOWN in the section before)

- MEASURED, takes b6557987 and 4e9b88c5 tick by tick in the side room: his feet and his head are the same at every tick up to 28,406. The table steps into `sideroom.read` 11 ticks sooner (tick 27,897 for 27,908). His head comes up from the reading 7 ticks sooner (from tick 28,407 for 28,414), and he walks on 7 ticks sooner (tick 30,038 for 30,045).
- Which one act of his hand comes sooner is not told apart further: the hand at his left starts 0.4 m lower and is sooner where the lantern lies.

### walk_builder's places 1, 2, 4 and 5 as they stand now (note n2610, point 5; NOT DONE, measured only)

The five places were measured by walk_builder on take af867e30 (38,788 ticks). MEASURED again here on take 4e9b88c5 (40,316 ticks), a stand being the feet still for 1 s or more, to say which are still open. None is mended by this.

- Place 1, the hall of roots, the near end: still open. He stands 41.4 s at [-0.44, 0, -13.45] (38.3 s before), where the layout has 6 s at [0, 0, -14.6]. The table steps to `roots.murals` at tick 16,576 with his look 47 degrees to the left and 27 down, as before.
- Place 2, the causeway and the gate with the disc: still open. Causeway: 4.6 s at z 19.96, 26.5 s at z 17.50, then 3.8 s at z 18.95 with his back to the temple. Gate: 4.6 s at z 3.69, 14.8 s at z 1.35, 4.1 s at [0.13, 0, 2.75] turned about, 15.0 s at [0.14, 0, 0.54]. The walk back and the turned back are there as before.
- Place 3, the boat against S01's camera: done before this section (his feet at rest at [3.1, -1.1, 67.61], the look along the picture's line; the sections above).
- Place 4, the webs at the hall's far end: still open. He cuts from [2.19, 0, -26.20], 2.27 m from the layout's stop at [0, 0, -25.6], his head at its limit (42 degrees up, 70 to the left), for 3.9 s.
- Place 5, the crossing: still open, in part. By the take's own count (`told.stops`, the ticks within reach of a stop) the stop at the foot of the broken end, [0, -2.2, 39.4], is held 13.9 s where the layout has 4 s; by a stand of the feet it is not held at all: he stands 8.0 s above it at [0, -0.7, 40.6] and next at [0.6, -2.2, 28]. In the shallows he stands 2.5 s at [0.94, -2.2, 25.74] and 3.8 s at [1.23, -2.2, 23.56] looking down; his head is never nearer than 1.14 m to S04's camera in plan (every sixth tick asked).
- All 22 stops of the way are held for their seconds or longer by the take's own count; the least to spare is 0.02 s (the boardwalk's end, 8 s).

### Place 4, the webs: why he stands by the right wall, and two lines that read against each other (read only; no code)

- MEASURED on take 4e9b88c5: he comes to the webs at [0.44, 0, -26.20] (tick 20,700) and then steps sideways, his look held up, to [2.19, 0, -26.20] (tick 21,110). The body that waits over the webs, as the creatures hand it in, is a ball of 0.85 m about [0, 4.5, -27.0]: 2.85 m over his eyes and 0.8 m beyond him on the plan.
- STATED from the code (`standToSee` in `src/perform/whole.ts`): he stands "where he sees what waits over the thing (the lead's ruling of Dec 3, 2026, 6:38 AM MT)": along the thing's near side, as far to the side of the body as brings the whole ball into his view with his head raised as far as it goes, and no further than the thing is wide less his own width. The shape the scene hands in for the webs is 5.4 m wide, so the room to the side is 2.3 m, and that is where he ends. The side step is that ruling, not a fault of the walk to the cut.
- TWO LINES, named and not settled by me (rule 8): (a) the lead's ruling of Dec 3, 6:38 AM MT, as the code cites it: he stands where he sees the whole of what waits over the webs; (b) walk_builder's mend for place 4 (data, note n2590 point 5): "stand on the path's line to cut; the webs reach from wall to wall". From the path's line the ball's middle is 74 degrees over his look's plane (2.85 m up, 0.8 m off) and his head goes 42 up: it would not be in his view as he cuts.
- What a mend would need, if (b) is to hold in part: a ruling by name. One way that keeps both: he looks from the side as now, then steps back to the path's line and cuts there. It adds a walk of about 2.2 m and moves every tick after 21,110.

### Place 1, the hall's near end: why his look is to the left as the murals are uncovered (read only; no code)

- MEASURED on take 4e9b88c5, what the scenes hand in to reach as he comes (tick 16,300 to 16,570): two things of the same verb and the same name, `cut` and `roots`: `roots.hanging-roots-thick-near-left` (about [-1.7, 2.75, -15.25]) first and `roots.hanging-roots-thick-right-over-the-murals` (about [2.05, 2.75, -16.1]) second. At tick 16,580, the table in `roots.murals`, both are gone from the list.
- STATED from the code (`cutThrough` in `src/perform/whole.ts`): he takes the first reach that has the act's verb and thing, so he walks to the roots at the left and swings there; the one act clears both. The layout's stop reads "Cut the hanging roots on the right", and the table's next row is the murals on the right wall.
- What a mend needs (mine, in `src/perform/`; not made: no run of the four fits before the limit): where the scenes hand in more than one reach of the act's verb and thing, he takes the one nearest to what the next act of the way is done to (here the murals), and no key is needed for it. It moves every tick from about 16,300 on, and the looks of the stay after it (41.4 s there now) start from another place.

### Place 2, the disc at the causeway and the gate: the ticks, and what a mend needs (read only; no code)

- MEASURED on take 4e9b88c5, the ticks at which the table's place and the tools' states change (`messages.dropSeconds` is 3 s):
  - Causeway: the table steps into `causeway.vines` at tick 7,770, his feet at z 20.0; the disc is down at tick 7,945 (z 19.96); the blade in his hand at 8,038; the vines cut, `causeway.open`, at tick 8,520, his feet at z 17.50: 9.6 s after the disc was set down, 2.46 m from it. The blade rides again at tick 9,886 (the looks of the stay between); the disc in his hands at 10,192, his feet at z 18.95.
  - Gate: `gate.vines` at tick 11,293 (z 3.99); the disc down at 11,468 (z 3.69); the blade in hand at 11,581; `gate.socket` at tick 12,064, his feet at z 1.35: 9.9 s after the disc was set down, 2.34 m from it. The blade rides at 12,714; the disc in his hands at 12,997 at [0.13, 0, 2.75]; fitted at tick 13,562.
- STATED from the code (`src/perform/whole.ts`): the disc is set down where he stands as the act comes, at the first point of the vines' state; he walks to his stand before the vines only in the act that cuts them.
- What a mend needs (mine, in `src/perform/`; not made: no run of the four fits before the limit): where the act after setting a thing down is a cut of a scene's shape, he walks to his stand before that shape first and sets the thing down there, to his side. Then no walk back and no turned back are left, and the time from the disc down to the cut falls by the walk of about 2.4 m. Whether it falls under `messages.dropSeconds` (3 s) is UNKNOWN until it is built: taking the blade into his hand and the swings come between as well. It moves every tick from about 7,770 on.

### Place 2: a mend tried beside the branch, measured, and not ready (not on the branch)

- What was tried, in a second working copy of the head that git ignores (no file of the branch changed): where the first act of the way after setting a thing down is a cut of a scene's shape, he walks to his stand before that shape first and sets the thing down there. About 28 lines in `src/perform/whole.ts`; no key.
- MEASURED on the take it gives (77 of 77 acts, ended in `escape.away`, 39,598 ticks where the kept take has 40,316; the table steps into `escape.away` at tick 38,939 for 39,658):
  - Causeway: the disc down at tick 8,191, his feet at z 17.50; the vines cut at tick 8,529, 5.6 s after (9.6 s before); the disc in his hands again at tick 10,025, his feet still at z 17.50: no walk back, no turned back.
  - Gate: the disc down at tick 11,418 at z 1.35; the vines cut at tick 11,793, 6.3 s after (9.9 s before); the disc in his hands at tick 12,594, at z 1.35; fitted at tick 12,964.
  - Both are still longer than `messages.dropSeconds` (3 s): the words over the disc would still show before the cut ends, for a shorter time.
- NOT READY, MEASURED: of my 81 tests 79 pass with it and 2 fail, both the test of the look at the thing he carries (note n2410, points 1 and 2) and its broken copy: "the look at the thing he carries from tick 10988 has the middle of his view on its face for 0.07 s only". Why, MEASURED and read since: on the kept take he lifts the disc at tick 10,192 and his one look at it begins at tick 10,521, his feet at z 16.6; with the change he lifts it at tick 10,025 and the look begins only at tick 10,988, his feet at z 4.27, and the act of setting it down before the gate's vines begins at tick 11,037 and ends the look. STATED from the code (`onHeld` and `begin` in `src/perform/whole.ts`): the look at the thing he carries comes only in its turn among the looks of the way, and not before he has carried it for `performer.build.lookSeconds[1]` and `performer.build.wayLookGapSeconds[1]`; with the change that turn comes round too soon the first time and next comes just before the gate. MEASURED with the change: between his lifting it and the gate the looks of the way are begun at ticks 10,237 (too soon for it), 10,768 and 10,988 only, 8.8 s between the first two; which of the conditions in `look` holds the looks back between them (his gaze held by another act, a leg of the way too short, a carved head kept for) is UNKNOWN. So the kept take passes that test by how its turns happen to fall; a mend of the look itself (the turn waits for it, or it is due once the time is up) belongs with this change.
- A second try beside the branch, MEASURED: with the look at the carried thing put first among the looks of the way while he carries (so that it comes once it is due), my 81 tests are again 79 passed and 2 failed, the same test and its broken copy at another line: no look of the kind `head` or `trunk` is then left in a span in which he carries the disc, which the test asks for. So that is not the mend either; the look at the carried thing needs its own place in time, beside the looks at what stands tall. Kept as `out/work/perform/patches/place2-disc-at-the-stand-v2.diff`, git-ignored.
- So it is not on the branch. It has no test of its own, no look was made of it, and the four did not run on it. The change is kept as a file git ignores (`out/work/perform/patches/place2-disc-at-the-stand.diff`) and goes to the lead as a copy with the mail of the limit.

### The reading (the lead's note n2930, point 3 (1) and (2)): the left hand stays down, the tool is out of the frame (written 3:57 AM MT, Dec 5, 2026)

- What changed, in `src/perform/whole.ts`: at his stay over a thing that lies low and that his hands take without a tool (the journal on its slab) the lantern is no longer raised (`stay`, the new `reads`); the hand at his left goes down with the hand at his right as it did (`lowTick`), and the lantern stays where he carries it. At his other stays and stops the raise holds as it was.
- The key, by the lead's ruling (2) of note n2930, which names it and me: `performer.build.readCarryLowerM` in `config/showcase.json`, old value 0.4, new value 0.51 (metres). That value alone is changed there; no other line of the config.
- TWO LINES, named (rule 8): rule 5 of every brief, "Never change a file under ... `config/`", and ruling (2) of n2930, "a new value of `performer.build.readCarryLowerM`". I read them as note n2850, point 3, has it ("No further key without a ruling by name"): the ruling names the key, so its value is set and nothing else. One thing follows that I did not touch: the key's own note in the config, `readCarryLowerMNote`, still says it is "set to what the code gave before it, twice glanceCarryLowerM, so that no tick moves"; that sentence no longer holds. It is the lead's to change or to give me by name.
- How the value was found, MEASURED by code (a measure beside the branch, `out/work/perform/toolrun.mjs`: the take performed with the value set in memory; at every tick of the side room the tool in the hand at his right, the grip's box and the blade's box of `hands.build.macheteGripM` and `macheteBladeM`, their four long edges at nine places each, asked against the frame drawn from his head):
  - 0.4 (old): in the frame in 6 runs of ticks between tick 27,826 and 29,578, up to 16 of its 72 points.
  - 0.45: in 8 runs, up to 7 points. 0.5: in 4 runs (ticks 28,094 to 29,186), 1 or 2 points at 0.99 of the frame's half height below its middle.
  - 0.51, 0.52, 0.53, 0.54, 0.55, 0.6: in the frame at no tick from 27,383 (he comes down the steps) to 29,726 (he walks out). So 0.51 is the smallest, in steps of 0.01 m.
  - Before 27,383 and after 29,726 the hand is at its rest as he walks and the tool is in the frame as on all his way; that is outside the reading.
  - Not the tool, named: a box of the hand's own size (`hands.build.handSizeM`) about the hand's point still has 1 to 6 of its 36 edge points inside the frame, at its lower edge, by code at 0.51 (1 or 2 at 0.55; not measured at 0.6). In the six stills of the take no hand, no tool and no rim of his lantern is seen (below).
- The take, MEASURED: `whole.take.json` sha256 3a9e9cd3f994fc9e21f4da3ef574d10b9ec93a445c3e8f88359f288b04f902b5, `whole.inputs.json` 681b512cc37ffb99516df436093fdfec3eaf531ea8bf53fbc70ddfffbb346c3b; 39,980 ticks (11.1 min), 77 of 77 acts, ended in `escape.away`. The take before it (4e9b88c5) had 40,316 ticks; the first input that differs is at tick 27,382 (the hands go lower by the new value at the look from the steps, too: the same key lowers them there); 336 ticks shorter, the raise and its way back at the reading being gone.
- A second pair of lines, named (rule 8): `performer.build.lanternLook.units` in the config names `sideroom` among the areas where he raises the lantern at a stop to look, and my test of note n2500, point 1, asked a raise in each of them; ruling (1) of n2930 has the hand at his left down while he reads, and the reading is his one stop to look in the side room (at the look from the steps the lantern is at rest by note n2650, point 3). The newer ruling holds: no raise in the side room. The config's list is not mine to change.
- My tests, changed and new (`src/perform/whole.test.ts`):
  - New: 'takes the whole tool he carries out of his frame while he reads, and keeps the hand at his left down': at every tick from the start of his bend (the first tick his feet stand by the thing) to the end of the reading (the last tick his head is bent down as far as it goes before his feet leave that stand) no point of the tool is in his frame, and the hand at his left is at none more than a hand's length over the hand at his right.
  - New, its broken copies, shown: a right hand a tenth of the lowering higher, and one at the height it has without the lowering, are named ("it is not out of the frame"); a left hand two hands' lengths over the right is named ("it does not stay down while he reads").
  - Changed: the test of the lantern's raises (n2500, point 1) asks no raise in an area where his stop to look is a reading, and holds that without that exception exactly those areas are named ("at no stop to look"): so a raise that came back in the side room fails it too.
  - Changed, words only (rule 7): the word the rule leaves out stood in four lines of this test file and in one comment of `src/perform/view.ts`; it reads "the flat", "flat", "straight ahead" and "the height" now. No test's judgment changed by it.
- Looks, take 3a9e9cd3 (`out/look/perform-sideroom-*-take-3a9e9cd3.png`, each beside approved S11 as a pair in the mail): the look from the steps (tick 27,670), the bend (27,860), the reading (27,992), the hands low (28,140), his second and third look at the journal (28,440, 28,650). What is seen: the grey stand-ins of the side room, the slab ahead and below; no hand, no tool and no lantern of his own in any of the six. The three largest gaps beside S11: the room is stand-ins only (no skeleton, book, lying lantern or bedroll drawn yet: the scenes'); at the reading the slab fills the frame's lower middle where S11 has the book at the lower right with the skeleton beyond it; his later looks at the journal stand upright and so look down on the slab's far edge, less near than the first. What I mend next: the webs (ruling 3), then the crossing's first stop (ruling 4).

- The four, run whole and alone on `e3e48b58` (3:58:48 to 4:26:19 AM MT, Dec 5; `tests/hands/reading.test.mjs` left out, as the lead has it; MEASURED): `npx tsc --noEmit` clean; `npm run build` exit 0; `npx vitest run`: Test Files 4 failed | 194 passed (198), Tests 10 failed | 2,148 passed | 1 expected fail | 2 skipped (2,161); `npm run determinism` PASS (9 draws in 4 fresh browser processes, the same bytes); `npm run perform -- --take whole` exit 0, take sha256 3a9e9cd3f994fc9e21f4da3ef574d10b9ec93a445c3e8f88359f288b04f902b5, 39,980 ticks. The ten reds are the ten of the run on `c3c2f6cd`, none in `src/perform/`: `src/scenes/landing/landing.test.ts` (1, the scenes'), `tests/core/world-run.test.ts` (1) and `tests/core/page.test.mjs` (1, the engine's), `src/hands/messages.test.ts` (7, the hands'). Every test of `src/perform/` passed. Free disk: 7,881 MB before, 7,843 MB after.

### The webs and the crossing's foot (the lead's note n2930, point 3 (3) and (4)): the cut on the line of the way, the stand of 4 s at the foot (written 4:56 AM MT, Dec 5, 2026)

- (3) The webs. He comes to the webs, looks at what waits over them from the side as before (he steps aside until its body is whole in his frame, 2.26 m from the line of the way at the most, the lantern up), then steps back to the line of the way, to its place nearest where he came to the webs, without turning from them, and cuts there: at the tick the webs strain his feet stand 0.00 m from the line (MEASURED; before: 2.19 m aside). `src/perform/whole.ts`: `onTheWay` (the place on the way's line nearest a point) and the step back in `withTool`.
- TWO LINES, named (rule 8): addendum 008, rule 10, has the spider up in the webs "in plain sight", and my test of it asked its body inside his frame at every tick it waits up in the strained webs; ruling (3) of n2930 has him cut on the path's line, "so both lines hold". MEASURED on the take: on the line, where the blade reaches the webs, the body's middle is 2.85 m over his eyes and 0.8 m before them, 74 degrees up; a head tilts 42 (`performer.build.headMaxPitchDeg`). So of the 135 ticks it waits up in the strained webs its body is in his frame at 63 and stands straight over the frame's upper edge, his head raised as far as it goes, at 72 (ticks 21,470 to 21,541, 1.2 s), until he has backed off along the line. It is in his frame from the side before the cut (498 ticks aside of the line in its area) and again from tick 21,542 through its drop (in the frame at the tick the drop starts, and at every tick of its fall). I took the newer ruling and changed my test to what the ruling leaves possible; it is the lead's to say whether those 1.2 s are right, or whether he should stand further back on the line (then the blade does not reach) or cut from the side after all.
- (4) The crossing's first stop, [0, -2.2, 39.4], "Climb down off the broken end (4 s)". Before, the stop's seconds were counted from the first tick his feet were by its point seen from above, so they were held while he still stood above, on the broken end, and he waded on as soon as he was down. Now, at the foot of a steep climb (further down than along; the crossing's is the one such stop of the way, the flooded room's stair is none), a tick counts only once his feet are at the foot's height, within `walk.stepLengthM`, and stand. He stands 4.0 s at the foot (ticks 5,029 to 5,267, MEASURED), his look down at the water before his feet, as far down as a head tilts, for 2.1 s, then across along the way he will wade, at the height of his eyes, for 1.6 s. `src/perform/whole.ts`: `counts` and `standOut`. The 8.0 s he stands above the foot, by its point, before the climb are as they were (no input before tick 4,965 differs); whether those are still wanted is the lead's.
- The take moves. First differing input: tick 4,965. Old length 39,980 ticks (take 3a9e9cd3), new 40,296 (11.19 min; `walk.minPlayMinutes` is 10); 77 of 77 acts, ended in `escape.away`, no set-back. `whole.take.json` sha256 d1ea68d7ad90d56f60a3ec42f5fb98a4492cb41347c61c34fb5956fa22c2cfe3; `whole.inputs.json` d79708b66e051f94bc1c05b3c5a7a0aa51791339f10f5a568675c2c32d0fb8fe. The first tick of each place of the table, old to new (MEASURED): `crossing.climb` 4,965 to 4,965; `crossing.water` 5,096 to 5,346; `crossing.shallows` 6,788 to 7,028; `causeway.flight` 7,556 to 7,800; `causeway.vines` 7,770 to 8,015; `causeway.open` 8,520 to 8,763; `gate.vines` 11,293 to 11,560; `gate.socket` 12,064 to 12,332; `gate.fitted` 13,562 to 13,828; `gate.open` 13,927 to 14,193; `logrun.sill` 14,374 to 14,640; `logrun.cut1` 14,726 to 14,992; `logrun.logs1` 15,530 to 15,710; `logrun.past` 15,865 to 16,045; `roots.curtains` 16,347 to 16,543; `roots.murals` 16,576 to 16,773; `roots.thin` 19,615 to 19,812; `roots.webs` 19,958 to 20,154; `roots.cutWebs` 21,114 to 21,470; `roots.rears` (first) 21,694 to 22,042; `roots.fallen` 22,804 to 23,184; `roots.far` 23,420 to 23,793; `flooded.foot` 23,815 to 24,180; `flooded.open` 26,471 to 26,832; `sideroom.cell` 27,329 to 27,668; `sideroom.read` 27,896 to 28,239; `heart.chamber` 30,383 to 30,733; `heart.freed` 31,307 to 31,655; `escape.altar` 33,087 to 33,441; `escape.stairTop` 34,891 to 35,209; `escape.forecourt` 37,494 to 37,812; `escape.boat` 38,741 to 39,056; `escape.away` 39,322 to 39,637. At the webs: he is aside, its body in his frame, until tick 21,094, back on the line by tick 21,350, the webs strain at 21,470 (old 21,114), the spider's drop starts at 21,605.
- My tests, changed and new (`src/perform/whole.test.ts`, `src/perform/view.ts`):
  - New: 'looks at what waits over the webs from the side, then steps back to the line of the way and cuts there'. Its broken copy, shown: a performer who cuts from where he looked ("so he does not cut on the line") and one who never stands aside with its body in his frame ("so he does not look at it from the side") are named.
  - New: 'stands at the foot of a climb down for the stop's seconds, his look down at the water and then across'. Its broken copy, shown: one who stands the stop out a step above the foot ("0.0 s with his feet at its height: not 4 s"), one whose head stays straight ahead and one who never looks across are named.
  - Changed: 'has the spider in view while it waits over him' asks, at every tick it waits up in the strained webs, its body in his frame or, where he stands under it on the line, straight over the frame's upper edge with his head raised as far as it goes (within `performer.build.idleHeadDeg` of `headMaxPitchDeg`), and its body in his frame as that wait ends (`waitSight`, `waitFaults` in `view.ts`). New, its broken copy, shown: a head that stays straight ahead through the wait is named at 135 of 135 ticks, and "in his frame at no tick".
- `performer.build.readCarryLowerM`, again (ruling (2) of n2930: "the smallest that takes the whole carried tool out of the frame from the bend's start to the reading's end, 0.6 m at most, checked by code on those frames"): the frames moved with the take, and on the new ones 0.51 no longer does it: the tool is in his frame at 18 of the 1,776 ticks from the bend's start (28,142) to the reading's end (29,917), first at tick 28,676 (my own test of the reading named it). Asked again by code on the new take: 0.52 leaves it in the frame at 7 ticks (28,680 to 28,686, one point); 0.53 and 0.54 at none. So the value is 0.53 now (old 0.4, then 0.51; that value alone in the config), and the test holds it: 0 of 1,776 ticks. NAMED: the smallest value is the smallest for one take's frames; each move of the take can move it by a hundredth or two (one point of the blade at the frame's lower edge). Whether a value with room over the smallest (0.6 m is the ruling's most) is wanted is the lead's.
- Looks (`out/look/perform-crossing-foot-*` and `perform-webs-*`, each beside its approved picture, S03 or S08, as a pair in the mail). They were drawn from the list of take d92b8605, made before the value above was set to 0.53; the head's take d1ea68d7 has the same inputs as that one up to tick 27,720 (MEASURED), so these six frames, all before it, are its frames too. What is seen: at the foot his look down (tick 5,120) shows dark water with both his hands, the lantern and the blade large in the lower half; his look across (5,240) shows the open water, the posts, the causeway's steps and the temple's stand-ins far off in the light rays, the blade's tip at the lower edge; at the webs the look from the side (21,070) has the spider's stand-in whole in the upper middle over the veils, the hand with the lantern at the lower left; the step back (21,250) shows the strands where the webs meet the side wall, the blade at the lower right; the cut on the line (21,440) shows the veils and the blocks straight overhead in haze, the spider over the frame's upper edge; after the strain (21,600) the spider's stand-in is whole in the upper middle of his frame as he backs along the line.
- The three largest gaps: (1) on the line, as he cuts, the spider is over his frame for 1.2 s after the webs strain (the two lines named above); (2) on his step back to the line his look lies on the webs' edge by the side wall, where he stood, not on their middle, for about 4 s; (3) at his look down at the foot the lantern and both hands fill the lower half of the frame, so little of the water is seen. What I mend next: (2), his look on the middle of the webs as he steps back; then (5), the disc at the stand.
- The four on `a6b06dbb` (this section's code, with main at `74d5a801`), run alone from 4:57:11 to 5:24:32 AM MT, Dec 5, 2026, `tests/hands/reading.test.mjs` left out as the lead has it (written 5:24 AM MT; MEASURED): `tsc` clean; the build ends 0; vitest 4 files failed | 194 passed (198), 10 failed | 2,153 passed | 1 expected fail | 2 skipped (2,166); determinism PASS (9 draws in 4 fresh browser processes); `npm run perform -- --take whole` ends 0: 40,296 ticks (11.19 min), 77 of 77 acts, ended in `escape.away`, `whole.take.json` sha256 d1ea68d7ad90d56f60a3ec42f5fb98a4492cb41347c61c34fb5956fa22c2cfe3. The 10 reds are other folders', the same ten by name as on `3a2677ad` before this section's code: `src/scenes/landing/landing.test.ts` 1, `tests/core/world-run.test.ts` 1, `tests/core/page.test.mjs` 1, `src/hands/messages.test.ts` 7; none of mine. Free disk after the run: 7,607 MB. Ruling (5), the disc at the stand, is not done.

### The disc at his stand, the look at the carried thing in its own time, the config's two lines (the lead's notes n2930, point 3 (5), and n2940, points 3 to 6; written 6:32 AM MT, Dec 5, 2026)

- The config's two lines, by note n2940, point 4, and nothing else of `config/showcase.json`: `performer.build.readCarryLowerMNote` rewritten (it said the key was "set to what the code gave before it ... so that no tick moves"; it now says how the value is found: the smallest that takes the whole carried tool out of his frame over the reading, 0.6 m at most, measured by code on the take's own frames, no room added, measured again when the take moves); `sideroom` taken out of `performer.build.lanternLook.units` (now `roots`, `heart`). MEASURED: the second changes no tick (he raised no lantern in the side room since ruling (1)); the raises are the four as before, two in `roots.murals`, one in `roots.webs`, one in `heart.freed`.
- `performer.build.readCarryLowerM` stays 0.53, measured again on this section's take (the reading is ticks 27,639 to 29,414, 1,776 ticks): at 0.53 the tool is in his frame at 0 of them (my test), at 0.52 at 13 (ticks 28,176 to 28,188, one point), at 0.51 at 23, at 0.50 at 46. So 0.53 is this take's own smallest too.
- (5) Place 2, the disc. Where the first act of the way after setting a thing down is a cut of a scene's shape, he walks to his stand before that shape first and sets the thing down there (`toCutStand` in `src/perform/whole.ts`; no key). It lies at his feet while he cuts; he takes it up where he stands and goes on: no walk on from it to the stand, no walk back for it, no turned back. MEASURED, old (take d1ea68d7) to new:
  - Causeway: the disc out of his hands at tick 8,188, his feet at z 19.96, the vines cut (`causeway.open`) at tick 8,763 at z 17.50, 9.6 s after and 2.46 m from it, the disc in his hands again at tick 10,428 at z 18.95. Now: down at tick 8,437 at z 17.50; cut at tick 8,775, 5.6 s after, his feet where they stood; in his hands again at tick 10,272 at z 17.50. Between the two ticks his feet go 0.00 m and the disc lies 0.43 m from his feet at the most.
  - Gate: down at tick 11,736 at z 3.68, `gate.socket` at tick 12,332 at z 1.35 (9.9 s, 2.33 m), in his hands at tick 13,264 at [0.18, 0, 2.73], fitted at 13,828. Now: down at tick 11,687 at z 1.35; `gate.socket` at tick 12,062, 6.3 s after; in his hands at tick 12,863 at z 1.35; fitted at tick 13,233. His feet go 0.00 m, the disc lies 0.43 m from them at the most.
  - STILL OPEN, MEASURED: both times from the disc down to the cut (5.6 s, 6.3 s) are longer than `messages.dropSeconds` (3 s): taking the blade into his hand and the strokes come between. Whether the words over a thing set down show in that time is the hands' and the walk's to say; UNKNOWN to me.
- The look at the carried thing, set right. Before, it came only in its turn among the looks of the way (in the turn of the look at the water), so where the turns fell otherwise it came at the brink of the setting down and was cut after 0.07 s (measured beside the branch, the section "Place 2: a mend tried beside the branch"). Now it has its own time (`heldDue`, `beginHeld` in `looksOnTheWay`): it is due once he has carried the thing for the longest look of a stop and the longest gap between two looks (2.4 s and 2.4 s: 4.8 s); once due it begins at the next tick a look may begin on the leg he walks, before the looks in turn, and only where the leg is long enough for the whole of it (the stand before a shape counted off); the turn of the looks at what stands tall is left as it was, and while he carries, his looks in turn go to what stands tall alone. MEASURED: one look at the disc, ticks 10,791 to 10,840 (0.82 s), in `causeway.open`, begun 8.65 s after both hands took it up, the middle of his view on its face at 33 of its 49 ticks, let go 14.1 s before his hands let the disc go; after it a look at a carved head (10,841 to 10,981) and at a trunk (11,088 to 11,167) in the same span. UNKNOWN: why it begins 3.85 s after it is due and not at once (no look of his record begins in between; a look may begin only where he walks a leg of some length with his gaze free; which of those held it is not measured).
- The take moves. First differing input against take d1ea68d7 (the head 0cfbae29, which batch 40 takes): tick 8,029; against the kept take of batch 39 (4e9b88c5): tick 4,965. Old length 40,296 ticks, new 39,788 (11.05 min; `walk.minPlayMinutes` is 10); 77 of 77 acts, ended in `escape.away`, no set-back. `whole.take.json` sha256 4ec5407e6636a11990f1044965bceb0aaeb0f081b2d1c0f39e61022679bbeeac; `whole.inputs.json` 8a56ec5d6a289f07bae3e8fcc01a6d33acbeff57a91d326bafb34a5352276665. The first tick of each place, old to new (MEASURED; old from the take before the value 0.53 was set, so its rows from the side room on can lie a few ticks off): `causeway.vines` 8,015 to 8,015; `causeway.open` 8,763 to 8,775; `gate.vines` 11,560 to 11,273; `gate.socket` 12,332 to 12,062; `gate.fitted` 13,828 to 13,233; `gate.open` 14,193 to 13,597; `logrun.sill` 14,640 to 14,043; `logrun.logs1` 15,710 to 15,170; `roots.curtains` 16,543 to 16,001; `roots.murals` 16,773 to 16,231; `roots.webs` 20,154 to 19,615; `roots.cutWebs` 21,470 to 20,927; first `roots.rears` 22,042 to 21,499; `roots.fallen` 23,184 to 22,641; `flooded.foot` 24,180 to 23,658; `flooded.open` 26,832 to 26,313; `sideroom.cell` 27,668 to 27,167; `sideroom.read` 28,239 to 27,736; `heart.chamber` 30,733 to 30,224; `heart.freed` 31,655 to 31,149; `escape.altar` 33,441 to 32,935; `escape.boat` 39,056 to 38,548; `escape.away` 39,637 to 39,129. At the webs: the strain at tick 20,927; the spider waits up 135 ticks, in his frame at 63, over the frame's upper edge with his head raised as far as it goes at 72 (ticks 20,927 to 20,998); its drop starts at tick 21,062, in his frame at all 54 ticks of its fall; its strikes at ticks 21,632, 21,931, 22,209, 22,487.
- My tests (`src/perform/whole.test.ts`, `src/perform/view.ts`): 92 of 92 passed on this take before the four ran (88 before this section).
  - New: "sets the thing both of his hands carry down at his stand before what he cuts, and takes it up there again" (`downFaults`; the watch of the carried thing now also keeps each time he lets it go: `Carry.downs`): from the tick it is out of his hands to the tick both hold it again, with a step of the table between, his feet go no further than `walk.stepLengthM` from where they stood and it lies no further from his feet than that step and `performer.build.armReachM`. Broken copy, shown (a copy of the take's record): one who walks on by `performer.build.curtainStandBackM` after setting it down is named for his feet (0.90 m, over 0.7 m) and for where it lies (1.33 m, over 1.32 m), at both places; a record with no setting down is named.
  - New: "looks at the thing he carries in its own time" (`heldTimeFaults`): the look begins no sooner than it is due, no look in turn at what stands tall is begun between the tick it is due and the tick it begins, and it is let go no later than the shortest look beside the way before his hands let the thing go. Broken copy, shown (a copy of his record): a look moved to the last ticks before the setting down is named three times (it waited for a turn; let go 0.00 s before his hands let go; its face in the middle of his view for 0.00 s); one begun as he takes it up is named too soon.
  - Changed, named: the broken copy of "looks down at nothing beside or below him while both of his hands carry one thing" asked a look down at the water and one at his footing both named; it now asks a look down named at the water or at his footing, and the missing look at the thing named as before. Why: the performer of that copy does not know he carries; with the look at the carried thing out of the turns, his turns on that stretch now bring two looks at his footing (ticks 10,472 and 11,241) and none at the water. The test itself is as it was and passes.
- The spider's first sight at the webs, for the lead's ruling (note n2940, point 3). The cut list's own line (`cut/CUES.md`, moment 6, shot m6.4, picture `S08`): "The picture's state, after the action. The giant spider drops out of the webs and lands. Backs up the hall to its near end, by the murals, as the spider comes after him; there it rears, and the head goes up with it."; the hit of the moment, "the spider lands", lies on bar line 49 in that shot. The shot before it, m6.3 (`S07`): "The action. Walks to the far end and cuts into the webs with one stroke." names no spider. The sound cue list's line for the same place (`sound/cues.json`, C10): "Webs strain overhead", "Just before the spider drops."; C11: "Spider lands", "A heavy body and eight legs hitting stone." What my frame shows, MEASURED by code on this take: at the tick the webs strain (20,927) the spider's body is straight over the frame's upper edge, his head raised as far as it goes, and stays so for 72 ticks (1.2 s); from tick 20,999 it is in his frame; at the tick its drop starts (21,062) its body stands in his frame at x 0.01, y 0.29 (0 the middle, 1 the edge), and in his frame at all 54 ticks of its fall, so the drop and the landing of m6.4 are in his frame whole. Before the cut he has it in his frame from the side for 8.3 s in all (497 ticks, the last at tick 20,549).
- Looks (film stills from the list of take 4ec5407e, this section's take; plain copies under `out/look/`, names `perform-<subject>-tick-<n>-take-4ec5407e.png`; pairs beside the approved pictures S04, S05 and S08 go with the mail, unmarked). Most of what these frames show is stand-in faces (the list names 85 built models and 247 stand-in pieces), so they say where his look lies, not how it will look.
  - What is seen. Causeway, the disc just set down at his stand (tick 8,470): his look as far down as a head tilts; the flat brown stand-in face before him fills the upper two thirds, the grey-green floor below, a pale wedge low and right of the middle. The cut (8,700): the brown face, his hand and the blade at the right edge; the disc lies under his frame (0.43 m before his feet, his look 25 degrees down). The taking up (10,300): his look as far down as it goes onto the pale steps beyond the cut vines, leaf shadows across them; no disc and no hand in his frame. The look at the carried disc (10,815): its grey-green round stand-in fills the lower three quarters of his frame, the causeway's sides and far end above it. Gate, set down (11,720) and taken up (12,890): his look as far down as it goes, brown and grey-green stand-in faces; which of them is the disc cannot be told from the picture (UNKNOWN; not measured by code whether the disc's own box is in his frame at those ticks). The webs: at the strain (20,927) his head is raised as far as it goes: pale haze and veils across the blocks overhead, two brown leaves falling, no spider in his frame. As its drop starts (21,062): the spider's stand-in, a dark body and eight legs, whole in the upper middle of his frame over the dust, the hall's blocks at both sides, strands at the edges. As it lands (21,116): its stand-in on the floor in the middle of the lower half, before the pale opening in the veils, leaves in the air, his blade at the lower right.
  - The three largest gaps: (1) from the disc down to the cut 5.6 s and 6.3 s, over `messages.dropSeconds` (3 s), named above; (2) at the stands his look is down, but the pictures do not show the disc as the thing he looks at: at the taking up on the causeway neither it nor his hands are in his frame, and whether its box is in his frame at the four ticks of down and up is UNKNOWN; (3) the look at the carried disc comes 3.85 s after it is due, lasts 0.82 s, and the disc fills three quarters of the frame in it, so it reads as one flat face. Beside these, as before: the spider over his frame for 1.2 s at the strain (left as built, the lead rules from the pair).
  - What I mend next: (2), by code first (the disc's box against his frame at down and up, his look brought onto it), then what holds the look at the carried thing back after it is due.
- The four on this section's head, `05964541` (written 7:07 AM MT, Dec 5, 2026): ran alone, 6:32:55 to 7:07:26 AM MT. `tsc` clean; build exit 0; vitest (without `tests/hands/reading.test.mjs`, as ordered) 4 files failed, 194 passed (198); 10 tests failed, 2,157 passed, 1 expected fail, 2 skipped (2,170); the ten reds are other folders', the same as on the head before: `src/hands/messages.test.ts` 7, `tests/core/page.test.mjs` 1, `tests/core/world-run.test.ts` 1, `src/scenes/landing/landing.test.ts` 1; determinism PASS (9 draws in 4 fresh browser processes); the whole take 39,788 ticks, ended in `escape.away`, `whole.take.json` sha256 4ec5407e6636a11990f1044965bceb0aaeb0f081b2d1c0f39e61022679bbeeac. Free disk 7,489 MB before and after. Measured after the looks were written: at the two ticks the disc is taken up again at his stand its grip stands in his frame at y -0.98 (tick 10,272) and y -0.97 (tick 12,863), 1 being the edge; on the take before, where he walked back for it, it stood at y -0.66 at both. It lies 0.43 m before his feet, further down than a head tilts. That is the next mend.

### The disc set down well inside his frame, the look at the carried thing sooner (the mend named in the mail of 7:08 AM; written 7:33 AM MT, Dec 5, 2026)

- The mend, gap (2) of the section above. A thing of two hands is set down as far before his feet as he stops from a thing to reach it (`performer.build.standOffM`, 0.56 m; it was 0.42 m), and his look goes down onto that place (`setDown` in `src/perform/whole.ts`; no key). MEASURED on this section's take: the disc down at tick 8,440 and in both hands again at 10,285 (causeway, feet [0, 0, 17.5]); down 11,709, up 12,897 (gate, z 1.35); fitted 13,272. His feet go 0.00 m between; the disc lies 0.56 m from them. At the tick both hands take it up its grip stands in his frame at x -0.02, y -0.65 (10,285) and x 0.00, y -0.66 (12,897), 1 being the edge; on the take before it was y -0.98 and -0.97, on the first taking up (tick 7,590) -0.66.
- The look at the carried thing, sooner. What held it back after it was due, MEASURED: the line that keeps his look for a carved head coming beside him stood before it in `looksOnTheWay`. Now the look at the carried thing begins before that keeping wherever the whole of it and the least gap after it are over before that head comes beside him; else after it, as before. One look at the disc: ticks 10,626 to 10,675 (0.82 s), in `causeway.open`, begun 5.68 s after both hands took it up (due at 4.80 s; it was 8.65 s), the middle of his view on its face at 33 of its ticks, let go 17.22 s before his hands let it go. UNKNOWN: why 0.88 s still pass after it is due (not followed further in this round).
- `performer.build.readCarryLowerM` 0.53 -> 0.57, the value alone (the note beside it says it is measured again when the take moves; ruling (2) of n2930, note n2940, point 4). The take moved about 17 ticks at the side room, and the smallest moved with it. MEASURED, each value run as its own whole take (the reading is ticks 27,622 to 29,394 at 0.57, 1,773 ticks): the tool is in his frame at 89 ticks at 0.53, at 52 at 0.54 (ticks 28,156 to 28,188 and 28,663 to 28,681), at 23 at 0.55, at 12 at 0.56 (28,160 to 28,171), at 0 at 0.57, 0.58 and 0.6. NAMED for the lead: the smallest moved four hundredths with a move of the take of 17 ticks; 0.6 is the ruling's most, three hundredths away.
- The take moves. First differing input against take 4ec5407e (head `18af6041`): tick 8,276; against take d1ea68d7 (head `0cfbae29`, which batch 40 takes): tick 8,029. Old length 39,788 ticks, new 39,766 (11.05 min; `walk.minPlayMinutes` is 10). `whole.take.json` sha256 0fa3bc1d75058aea4e5239c314a399c560238c67e366fffbc493d27d11db3451; `whole.inputs.json` 89efa3664d750223a87798c36e25dcb936b18a429ad3341ba9573d5c1373329b. The first tick of each place that moved, old -> new: `causeway.open` 8,775 -> 8,783; `gate.vines` 11,273 -> 11,293; `gate.socket` 12,062 -> 12,092; `gate.fitted` 13,233 -> 13,272; `gate.open` 13,597 -> 13,636; `logrun.sill` 14,043 -> 14,082; `logrun.cut1` 14,395 -> 14,435; `logrun.logs1` 15,170 and `logrun.past` 15,506 as they were; `roots.curtains` 16,001 -> 16,009; `roots.murals` 16,231 -> 16,238; `roots.webs` 19,615 -> 19,612; `roots.cutWebs` 20,927 as it was; `roots.fallen` 22,641 -> 22,604; `flooded.foot` 23,658 -> 23,641; `sideroom.cell` 27,167 -> 27,150; `sideroom.read` 27,736 -> 27,718; `heart.chamber` 30,224 -> 30,201; `heart.freed` 31,149 -> 31,122; `escape.altar` 32,935 -> 32,908; `escape.boat` 38,548 -> 38,526; `escape.away` 39,129 -> 39,107. Nothing before tick 8,276 differs.
- My tests (`src/perform/whole.test.ts`, `src/perform/view.ts`): 94 of 94 passed on this take before the four ran (92 before this section).
  - New: "has the thing he set down at his stand well inside his frame as he takes it up again" (`retakeFaults`): at each tick both hands take up again a thing he set down, its grip stands in his frame no nearer the edge than a quarter. Its broken copy, shown: a record with the grip at y -0.98 is named at both places ("nearer the edge than a quarter, or outside"); a record with no setting down is named.
  - No other test of mine is changed. No test of another folder is changed. `tests/hands/reading.test.mjs` is left out of my runs, as the lead has it.
- Looks (four film stills, plain copies under `out/look/`, names `perform-<subject>-tick-<n>-take-07346a4d.png`; pairs beside the approved pictures S04 and S05 go with the mail, unmarked). They were drawn from the list of take 07346a4d, made before the value above was set to 0.57; the head's take 0fa3bc1d has the same inputs up to tick 27,204 (MEASURED), so these four frames are its frames too. Most of what they show is stand-in faces (85 built models, 247 stand-in pieces).
  - What is seen. Causeway, as his hands set the disc down (tick 8,436): the disc's round grey-green stand-in whole in the lower middle of the frame, its far rim in sun, the brown stand-in face of the vines above it. As his hands take it up (10,280): his look down onto the pale steps, the words "Pick up ..." partly behind a pale stand-in face, one hand at the lower middle. The look at the carried disc (10,650): its grey-green stand-in fills the lower three quarters of the frame, the causeway's side blocks and the rust-brown leaf litter above at both sides. Gate, as his hands take it up (12,892): the words "... pick up the stone disc." across the middle, the tips of both hands at the lower middle, grey-green and brown stand-in faces.
  - The three largest gaps: (1) from the disc down to the cut 5.7 s (8,440 to 8,783) and 6.4 s (11,709 to 12,092), over `messages.dropSeconds` (3 s), as before; (2) at both takings up the words lie across the place the disc and his hands are, and at the causeway a pale stand-in face stands before part of them: whose that is (the words' place, the stand-in) is UNKNOWN to me; (3) in the look at the carried disc it fills three quarters of the frame and reads as one flat face.
  - What I mend next: (3), the look at the carried thing from further off its face (the head less far down, so that its far rim and the way beyond stand in the frame); then the 0.88 s after it is due.
- The four on this section's head, `f18211a6` (written 8:02 AM MT, Dec 5, 2026): ran alone, 7:33:54 to 8:02:20 AM MT. `tsc` clean; build exit 0; vitest (without `tests/hands/reading.test.mjs`, as ordered) 4 files failed, 194 passed (198); 10 tests failed, 2,159 passed, 1 expected fail, 2 skipped (2,172); determinism PASS (9 draws in 4 fresh browser processes); `npm run perform -- --take whole` exit 0, `whole.take.json` sha256 0fa3bc1d75058aea4e5239c314a399c560238c67e366fffbc493d27d11db3451, 39,766 ticks. The 10 reds are the same ten as on `05964541`, all of other folders: `src/hands/messages.test.ts` 7, `tests/core/page.test.mjs` 1, `tests/core/world-run.test.ts` 1, `src/scenes/landing/landing.test.ts` 1. Free disk 7,301 MB before, 7,263 MB after (MEASURED).

### The look at the carried thing at the tick it is due (written 8:18 AM MT, Dec 5, 2026)

- What held the look at the carried disc 0.88 s after it was due, MEASURED (a line printed at every tick from 10,560 to 10,630, taken out again): nothing but the gap. At a tick before it was due a look in turn had been tried, found nothing tall beside the way, and drew the gap to the next look (to tick 10,626); no look ran, he walked, the leg had 13 m left, the carved head was 3 m off.
- The mend (`looksOnTheWay` in `src/perform/whole.ts`; no key): where no look in turn was begun while he carries a thing of two hands that he has not looked at yet, the gap ends at the tick that thing is due. No look was begun there, so the least gap since his last look is over already. MEASURED on this section's take: one look at the disc, ticks 10,573 to 10,622 (0.82 s), begun 4.80 s after both hands took it up (due at 4.80 s; before 5.68 s), the middle of his view on its face at 34 of its ticks, let go 18.10 s before his hands let it go. His looks while both hands carry it from tick 10,285 to 11,708: the disc 10,573 to 10,622, a carved head 10,821 to 10,961, what stands tall 11,068 to 11,147, as before.
- The take moves. First differing input against take 0fa3bc1d (head `0ba6713a`): tick 10,573; against take 4ec5407e (head `18af6041`): tick 8,276. Length 39,766 ticks, as before. `whole.take.json` sha256 58409155c873b1a025ec1940a13fd5d1cb53ac413ca6ec83482ca60ec141fd9c; `whole.inputs.json` 13b33dd0723422d33ee86d1b5de5a9d13d525fe7cd3a66b29055b130f427cd2e. The first tick of every place is as on take 0fa3bc1d, save `gate.vines` 11,293 -> 11,294. The inputs differ at 18,835 ticks, the last at 39,147: his looks beside the way fall otherwise from there on, the places do not move.
- My tests: 94 of 94 on this take before the four ran; none new, none changed. The test "looks at the thing he carries in its own time" and its broken copy guard this look as before (begun no sooner than due, no look in turn between due and begun).
- `performer.build.readCarryLowerM` stays 0.57, measured again on this take: the reading is ticks 27,622 to 29,394 as before; at 0.57 the tool is in his frame at 0 of them (my test), at 0.56 at 12 (ticks 28,160 to 28,171), as on the take before.
- No new look drawn for this section: the frames up to tick 10,572 are those of take 07346a4d; the look at the disc is the same look 53 ticks sooner (not drawn again, STATED).
- The four on this section's head, `f34fd4eb` (written 8:47 AM MT, Dec 5, 2026): ran alone, 8:18:51 to 8:47:08 AM MT. `tsc` clean; build exit 0; vitest (without `tests/hands/reading.test.mjs`, as ordered) 4 files failed, 194 passed (198); 10 tests failed, 2,159 passed, 1 expected fail, 2 skipped (2,172); determinism PASS; `npm run perform -- --take whole` exit 0, `whole.take.json` sha256 58409155c873b1a025ec1940a13fd5d1cb53ac413ca6ec83482ca60ec141fd9c. The 10 reds are the same ten as on `f18211a6`, all of other folders: `src/hands/messages.test.ts` 7, `tests/core/page.test.mjs` 1, `tests/core/world-run.test.ts` 1, `src/scenes/landing/landing.test.ts` 1. Free disk 7,217 MB before, 7179 MB after (MEASURED).

### The four on batch 42 with this head, the disc down to the cut measured, four looks at the pictures' cameras (written 10:27 AM MT, Dec 5, 2026)

- No code, no config, no test changed in this section. The four did not run again on this section's head; they ran on the scratch tree named next.
- The four on batch 42 with `55226a1e` (the lead's note n3010, point 3). Scratch tree, never pushed: `c1f8ed36` (`agent/tools-batch42`) with `55226a1e` merged, a clean merge. `tsc` clean; build exit 0; vitest (without `tests/hands/reading.test.mjs`, as ordered) 226 of 226 files, 2,413 passed, 1 expected fail, 2 skipped, 0 failed (alone, two workers, 9:46:36 to 10:17:01 AM MT); determinism PASS; `npm run perform -- --take whole` exit 0. No red. MEASURED.
  - A first run's vitest is void: the kernel ended a browser for want of memory with vitest's own count of workers (exit 143). On this machine (4 cores, 7,957 MB) batch 42's tests run with `--maxWorkers=2`.
  - The ten reds `55226a1e` has on its own tree are green there.
- The take. On this branch unmoved: 39,766 ticks, `whole.take.json` sha256 58409155..., first differing input against take 0fa3bc1d: tick 10,573. On batch 42 with this head: 39,828 ticks, sha256 6f8a73a6..., first differing input against 58409155: tick 1,902 (other folders' work; no line of `src/perform` differs). `performer.build.readCarryLowerM` (0.57) is not measured again on that take: UNKNOWN.
- The disc down to the cut, MEASURED on take 58409155 with the walk's `messagesShowing`. Causeway: down 8,440; machete in the hand 8,537; the disc's dropped words count as showing 8,621 to 8,783 (2.70 s, while he swings) and 8,963 to 10,285 (22.03 s, after the cut). Gate: down 11,709; machete 11,829; words 11,890 to 12,092 (3.37 s) and 12,272 to 12,897 (10.42 s).
  - Before the cut: drawing takes 1.6 s and 2.0 s, the four swings the scene asks (`units.causeway.build.cut.swings`, `units.gate.build.cut.swings`) 4.1 s and 4.4 s: over `messages.dropSeconds` by motion alone.
  - Two lines that read against each other, named to the lead: `kit/02-SUBJECT.md` line 332 ("its dropped words wait: the count of `messages.dropSeconds` starts when the cutting ends") and `src/walk/step.ts` lines 192 and 302 (the count runs from the set-down and is set to 0 when the cut is done). Not mine; nothing changed.
  - After the cut the time is mine: the stay (`performer.build.stays`, 9 looks and 4 looks) stands before he sheathes and takes the disc up. Not mended: asked as a ruling (sheathe and take up at once, the stay after it with level looks; or the stay before the set-down; or as built).
- Looks (four film stills on take 58409155, plain copies under `out/look/`; pairs beside S01, S11, S12 and S04 go with the mail, unmarked). Ticks chosen by code: the span his head holds still nearest the picture's camera of `world/layout.json`.
  - Landing 820 (S01): dock, machete on its post, lantern, both words; the boat's bow is not in his frame; the dock runs up the middle where the picture has it crossing from the right.
  - Side room 27,500 (S11): grey stand-ins alone on this branch's tree; he looks down 28 degrees from 1.25 m where the picture looks nearly level from 0.25 m.
  - Heart 30,550 (S12): round wall, trunk and seat block in the middle; the machete's blade stands in the lower right corner; he looks from standing height, the picture from 0.2 m.
  - Causeway 8,700 (S04): the vines' stand-in across his whole frame, the machete in his hand, no words in his frame at this tick although they count as showing.
  - What I mend next: the blade out of his frame at the heart's first look; the landing's look lower so the bow shows.
- Free disk: 6,942 MB before the first run, 3,919 MB after the third, 6,130 MB after the scratch tree's test builds were taken away.
- `performer.build.readCarryLowerM` on batch 42 with this head (the 39,828-tick take; measured 10:31 AM MT with the value set in memory, no file changed): the side room is ticks 27,179 to 29,834 there. At 0.57 the tool stands in his frame at 315 of them, all on the way in (27,179 to 27,242) and on the way out (29,580 to 29,834), none between; at 0.56 at 323, eight of them between (28,191 to 28,198). So 0.57 is still the smallest of the hundredths that keeps the tool out of his frame while he reads. MEASURED; the reading's own first and last tick on that take were not read out by themselves (on this branch's take: 27,622 to 29,394).
- Three looks on batch 42 with this head (the scratch tree, take 6f8a73a6, 39,828 ticks; written 10:40 AM MT; copies under `out/look/` as JPEG, quality 90, names `perform-<subject>-on-batch-42-tick-<n>-take-6f8a73a6.jpg`; the still tool names 301 built models and 29 stand-in pieces there). Ticks chosen as above: side room 27,520 (his head holds 27,460 to 27,580), heart 30,570 (30,500 to 30,640), landing 820.
  - Side room beside S11: the seated bones at the upper left with the skull near the top edge, the hat before them, the journal open on the slab in the lower middle, the lamp on its side at the left under a web, tins at the lower right, the back wall lit from above. He looks down on it at 28 degrees from 1.25 m; the picture looks nearly level from 0.25 m with the bones in the middle.
  - Heart beside S12: the tree with its roots left of his middle, the idol small behind the root bars, the seat block, the round wall in haze, ferns and leaves on the paving; the machete's blade stands in the lower middle right; he looks from standing height, the picture from 0.2 m with the tree right of the middle.
  - Landing beside S01: the dock up his middle with its posts, the machete and the lantern with their words, bark trunks, haze and sun from the right; the picture has the dock crossing from the right and the boat's bow as its near third.
- The disc's words on batch 42 with this head (take 6f8a73a6; written 10:48 AM MT): every tick three sooner than on this branch's take, the spans the same (causeway down 8,437, words 8,618 to 8,780 and 8,960 to 10,282; gate down 11,706, words 11,887 to 12,089 and 12,269 to 12,894). Two stills at ticks inside those spans (8,700 while he swings; 9,600 in the stay after the cut; JPEG copies under `out/look/`): in neither are the words in his frame. The spans are the walk's count of the words as showing; at how many of their ticks the words stand in his frame is UNKNOWN (not measured).
- The machete on that take: in his hand from tick 14,166 (the log run's first cut) to 32,812 (before he takes the idol), 310.8 s, not sheathed between. Its blade stands in the lower part of his frame at the heart's first look (tick 30,570). Asked of the lead whether that is a fault there; nothing changed.

### The disc after the cut, hands low at a picture's look, the heart's look from the camera's height (the lead's note n3030, points 1, 3 and 4; written 1:03 PM MT, Dec 5, 2026)

- Code: `src/perform/whole.ts` and its tests in `src/perform/whole.test.ts` alone (commits `382e7b40`, `280fa6c7`). No config, no file of another folder.
- The disc after the cut (point 1: "With empty hands he looks at the way he opened, a breath, then takes the disc up and walks at once"). After a cut for which a thing of two hands lies set down (`opensFor`) the stay of `performer.build.stays` (`causeway.vines`, 9 looks; `gate.vines`, 4 looks) is not made: he puts the tool away, looks level along the way he opened with empty hands for `performer.build.breathSeconds` (`breathAtTheWay`), takes the thing up and walks. The config is unchanged; its two rows are no longer played. No row of `cut/CUES.md` stands against it.
  - MEASURED on take 2501b699. Causeway: disc down 8,440; machete in hand 8,537; cut ends 8,783; machete away 8,879 (1.60 s); the way in the middle of his frame, feet still, hands empty 4.10 s; disc up 9,299 (8.60 s after the cut's end; the stay before was 22.8 s); feet a step away 9,486 (3.12 s). Gate: down 10,723; cut ends 11,106; away 11,204 (1.63 s); look 4.12 s; up 11,599 (8.22 s); a step away 11,804 (3.42 s).
  - Not mended, and seen in a still (tick 11,450, on this branch's tree): at the gate the breath's look is a flat brown field. He stands at the cut's place close before the round door and looks level at the next point of his way, behind the door (read from the code, not measured); on this tree the door is a stand-in without its socket.
  - The words `disc.dropped` still count as showing on this tree at 8,621 to 8,783 and 8,963 to 9,299 (causeway), 10,904 to 11,106 and 11,286 to 11,599 (gate): the walk's count (`src/walk/step.ts`), not this folder's. walk_builder names a mend on `agent/walk-rooms` (`wordsWait`; STATED).
- Hands low at a picture's look (point 3: "hands and what they carry rest low; at most a tip shows at the frame's lower edge"). At every look from a picture's place (`viewFirst`) and at a stop's picture look (`lookFirst`) the hand at his right goes down with the blade hanging; the look waits for the hand's ease (`lowLeft`). MEASURED: side room look 224 ticks (26,102 to 26,393), heart look 232 ticks (29,219 to 29,450): no point of a hand or of the tool in his frame, save 2 ticks at the heart (29,219 and 29,220).
- The heart's look (point 4). His eyes stood 1.87 m from S12's camera (0.42 m over it) at the stop at the top of the steps. He now halts on his climb where his eyes pass the camera's height (`firstEyeOf`, `Route.firstEyes`, `go`), on the fourth step, makes the picture's look there and walks on to the stop: 0.74 m from the camera, 0.02 m over it, pitch -0.5 to -1.3, 1.9 degrees between the lines of sight; 0.25 m right of the camera and 0.69 m in front of it.
  - His eyes to the first camera of each area (MEASURED by code from `world/layout.json`, at the nearest still tick at which what the camera looks at stands in the middle half of his frame): crossing 2.85 m, roots 2.18 m, boardwalk 2.10 m, flooded 0.90 m, logrun 0.88 m, heart 0.74 m, landing 0.53 m, sideroom 0.26 m; causeway, gate and escape have no such tick.
- Tests, each shown once to fail on a broken copy: `lowFaults` (the hand raised by `readCarryLowerM` in the side room; the tool held as on the walk up at the heart), `afterCutFaults` (tool away within a breath, the look with empty hands at least `lookSeconds[1]`, feet a step away within a breath of the taking up), `eyeFaults` (eyes at the heart's look less than half as far from the camera's height as at the stop).
- The take: 38,642 ticks (644.03 s), `whole.take.json` sha256 2501b699..., inputs 052f1eff...; first differing input against 58409155 (39,766 ticks): tick 8,828.
- The four on `280fa6c7`, alone on the machine, 12:32:27 to 1:02:01 PM MT: `tsc` clean; build exit 0; vitest (without `tests/hands/reading.test.mjs`, as ordered) 194 of 198 files, 2,165 passed, 10 failed, 1 expected fail, 2 skipped; determinism PASS; `npm run perform -- --take whole` exit 0. The ten reds are the ten of `55226a1e` on this tree, name for name, all other folders' (`src/hands/messages.test.ts` 7, `tests/core/page.test.mjs` 1, `tests/core/world-run.test.ts` 1, `src/scenes/landing/landing.test.ts` 1), all green on batch 42 with `55226a1e`. No test of `src/perform` is red. The four on batch 42 with this head's `src/perform` (a scratch tree, never pushed) was started at 1:02 PM MT.
- Looks (three film stills on take 2501b699, plain copies under `out/look/`): heart 29,420 beside S12, causeway 9,150 beside S04, gate 11,450 beside S05. On this tree the still tool names 85 built models and about 250 stand-in pieces: they show where he looks, not the surfaces.
- `performer.build.readCarryLowerM` (0.57) is not measured again on take 2501b699: UNKNOWN there.
- Free disk: 7,194 MB before the run, 7,188 MB after its test builds were taken away.

## The reading's lowering held at 0.6 m; the step back from the door before the breath (note n3043, Asks A and B)

Written 3:45 PM MT, Dec 5, 2026, from the clock. MEASURED where a number stands.

- Ask A, ruled (b): "`performer.build.readCarryLowerM` is held at the ruled most, 0.6 m; your test names a tool in the frame and a hand that is not lowered at all." The value alone is changed in `config/showcase.json` (0.52 -> 0.6). The broken copy of `carriedFaults` no longer raises the hand by a tenth of the lowering; it raises it by the whole lowering, and that is named. On this take the reading is ticks 26,957 to 28,845 (1,889 ticks): the tool is in his frame at none, the hand at his right at none of the 436 ticks he reads.
- TWO LINES, named (rule 8): the note beside the key, `performer.build.readCarryLowerMNote`, still says "Its value is the smallest that takes the whole carried tool out of his frame ... with no room added ... it is measured again when the take moves". The ruling of n3043 holds the value at the most instead. The ruling names the value alone, so the note is left as it stands and is named to the lead.
- Ask B, ruled (b): "The line of n2930, point 3 (5) ... holds for the cut alone. For the breath after it he steps back with empty hands, sees the door whole, breathes, walks back to the disc, takes it up and walks at once."
  - `doorOnOf`, `backFromDoor`, `breathAtTheWay` (`whole.ts`): where the way he opened goes on through a door of the place (`doors` of the area in `world/layout.json`: from this unit to another, with a height) he steps back from it, his eyes on its middle, until its whole opening stands in his frame with half `walk.bodyWidthM` of room about it, and no further than the bounds of the place. At the gate that is the bound: his eyes stand 4.00 m from the door's middle (the opening is 3.0 m high: 95 percent of the frame's height). The causeway's vines have no door: nothing changes there.
  - The watch (`carryWatch`, `view.ts`) now keeps the cut's end (`cut`: the first tick the table stands in another state while the thing lies) and measures `wentM` and `layM` up to there; `takenM` is how far the thing lies from his feet as he takes it up. `downFaults` names feet further than a step up to the cut's end, the thing further than a step and an arm's reach in that time, and a thing taken up from further than that ("he did not walk back to it").
  - Tests in `whole.test.ts`, each shown to fail on a broken copy: `doorFaults` (the door's four ends in his frame, feet still, hands empty, for a longest look at least; no tick after the cut at which his feet move with a thing in a hand), `downFaults` as above.
  - MEASURED on this tree's take: at the gate the disc lies from tick 10,916, the cut ends at 11,299, the whole opening stands in his frame for 4.32 s, both hands hold the disc again at 12,246; up to the cut's end his feet go 0.00 m, the disc lies 0.56 m from his feet then and as he takes it up.
- The take on this tree: 39,204 ticks (653.40 s, 10.89 min), `whole.take.json` sha256 0f9c40ff..., inputs 65bc8541...; first differing input against 18db63dd (38,832 ticks): index 7,200 (the lowering at the look up the flight is deeper with 0.6).
- Ran here: `tsc` clean; `npx vitest run src/perform`, 2 of 2 files, 104 passed (3:35 to 3:43 PM MT). The four have not run on this tree.
- The four on batch 42 (c1f8ed36, with 55226a1e) + `src/perform` of `a7dcaba9` + that one value of config, in a scratch tree, never pushed, alone on the machine, 3:46:00 to 4:20:39 PM MT: `tsc` clean; build exit 0; vitest (without `tests/hands/reading.test.mjs`, as ordered) 226 of 226 files, 2,423 passed, 1 expected fail, 2 skipped; determinism PASS; `npm run perform` exit 0: 0 set-backs, 491 cues, 77 of the 77 acts. The take there: 39,238 ticks, `whole.take.json` sha256 6f685aa0..., inputs 924f8c76...; first differing input against 0684d45d (38,802 ticks): 7,197.
- Looks (film stills on take 6f685aa0, plain copies under `out/look/`): the gate's breath after the step back, tick 11,820; the walk back to the disc, tick 12,040; the reading in the side room with the lowering at 0.6, tick 27,184; the causeway's deck as he walks toward the gate with the disc, tick 9,946, where S05's camera stands.
- Seen in that last look, written 4:44 PM MT, and not mended: the disc in both hands rides before his chest (his hands 1.36 m over his feet), and from the deck it covers the lower half of his frame, under the temple's front. TRIED in the scratch tree alone, not on this branch (a literal, no key): both hands 0.45 m lower while they carry it. The take ran whole (77 of 77 acts, 0 set-backs, 489 cues, 39,180 ticks, sha256 c3171a6a..., first differing input 7,820) and the disc is out of his frame on the deck (the look named TRIED under `out/look/`). It needs a key by name and is asked of the lead.

## The disc carried low behind a key of its own; the reading's note reworded (note n3044, Asks A and B; written 5:30 PM MT, Dec 5, 2026)

- Ask A, as ruled ("yes, reword the stale note"): `performer.build.readCarryLowerMNote` in `config/showcase.json` now says what note n3043 ruled: the value is held at the ruled most, 0.6 m; the test names a tool in the frame and a hand that is not lowered at all. The note's words alone; no value, no code.
- Ask B, as ruled ("yes, the disc carried low behind a new key, on your branch; it enters a batch after the lead's addendum on the disc"): the key is `performer.build.carryLowerM`, the name my ask gave; the lead's note says "a new key" and names none (STATED so in the mail). While both hands carry one thing together their rest lies that much lower; it comes onto the hands and off them within `performer.build.handSettleSeconds`; where a hand is lowered for a glance too (`glanceCarryLowerM`) the greater of the two holds; for the one look at the thing he carries (`beginHeld`) he lifts it before his chest again and lowers it as the look ends (`Performer.carryHigh`).
- The rule my test names (`carriedLowFaults`, `src/perform/view.ts`): at every tick both hands carry it and his look is no lower than his look on the way (`walkLookDownDeg` and `idleHeadDeg` below the flat: 8.3 degrees), no point of the thing AS THE HANDS DRAW IT stands in his frame: the pose of its part in the hands' own drawing (`src/hands/draw.ts`), the rim of both faces of the round disc by the size of `world/layout.json`. Where he looks lower he looks at it: as he takes it up, sets it down, fits it, and at his one look at it. The broken copy (a copy of the take's record): the thing drawn where his hands had it before the key, that much higher, is named for each span; a take with no such tick is named.
- The value, MEASURED on batch 42 (the tree whose hands draw the disc lifted and tipped, `hands.build.discCarry`): 0.26 m is the smallest, by steps of 0.01 m, at which no rim point stands in his frame at the ticks judged (1,505 ticks; at 0.26 the drawn disc could rise 0.01 m before a point entered, at tick 8,473, the tick his head begins to go down to where he sets it; at 0.45 it could rise 0.20 m). On this branch's own tree, where the hands draw the disc flat at the place the state keeps, the same 0.26 leaves 0.055 m (by steps of `idleHandM`). It is measured again when the lead's addendum on the disc's size is in.
- A slip of mine, mended here: my mail of 4:47 PM MT said the disc "as it is drawn is far larger" than the layout's size. That was not measured and is wrong. MEASURED now: the file `models/hands/disc.glb` on batch 42 has the box 0.40 x 0.10 x 0.40 m, the layout's size. It stood in his frame because it was carried before his chest (hands 1.36 m over his feet) and is drawn lifted over the hands and tipped 22 degrees toward his eyes.
- The take, own tree (MEASURED): 39,230 ticks (was 39,204), take sha 4f6b08e9, inputs b897aff2; first differing input 7,823 (the first carry of the disc); 77 of 77 acts, 0 set-backs, 490 cues, 202 steps of the table. `npx vitest run src/perform`: 2 files, 106 tests passed (two new). The whole four on this tree has NOT run; the four on batch 42 with this head is named in the mail.

## The look he owes to the picture of the gate, made walking on the causeway's deck (note n3044: the worst place of my own area; written 6:22 PM MT, Dec 5, 2026)

- What was worst, MEASURED on `60d9f0c1` (the test's own line): at the stop of the causeway beside which the picture of the gate was taken (camera [-0.08, 1.07, 12.5]) "one thing lies in both of his hands as he comes to it: no look". Nobody stands still holding a heavy stone (note n3030, point 1), so he had no look at the temple's front from the deck at all: he walked past the camera's place with his eyes 7 degrees down, on the deck before his feet, and the round door stood at the top edge of his frame.
- The mend (note n3044: "take the worst place of your own area beside its approved picture and mend that"; note n3040, point 3): the look where the picture of a next place looks is owed until he has made it standing at its stop (`lookAhead`). Where he has not, he makes it walking, as he passes the place that picture was taken from with one thing in both hands, carried low (`performer.build.carryLowerM`): his eyes go along the picture's own line of sight, to what its camera looks at until he is by the camera's place, then to the point of that line as far before him as that lay before the camera; for a longest look of a stop (`lookSeconds`), slower as at a look aside; it begins so that his head has come to it as he is by the place, and waits for no turn and no gap, as the look at a carved head he passes. Not where the leg is too short for the whole of it, nor through a solid. `src/perform/whole.ts`: `aheadFromOf`, `Route.aheadFroms`, `looksOnTheWay` (`picture`, the kind `picture` in his record); `src/perform/performer.ts`: `owedViews`. No key added; every number is one of `performer.build` or `walk` that stood.
- The test (`src/perform/whole.test.ts`, `aheadWalkSee`, `aheadWalkFaults`), read from `world/layout.json` on its own: at the ticks he walks with one thing in both hands no further from such a camera's place than he walks in a longest look, the picture's line of sight stands in the middle tenth of his frame for a shortest look beside the way (`wayLookSeconds`) on end at the least. At his look on the way, 7 degrees down, that line stands above the middle tenth (computed: about 4 degrees over his look's middle, 0.19 of the half frame's height against 0.10; the half frame is 21.5 degrees high). A broken copy of the record (his eyes elsewhere; no walk past such a place) is named. `asideSpanFaults` (`src/perform/view.ts`) leaves the kind `picture` out as it leaves his footing and the carried thing: it is no look aside.
- MEASURED on my own tree: the look follows the look at the carried disc (the disc is out of his frame from tick 9,829, feet z 13.29); his head is at 2.5 degrees down at tick 9,900, feet z 12.52 (the camera stood at z 12.5), and stays within 2.0 to 2.7 degrees down from tick 9,876 to 9,972 (feet z 12.78 to 11.72); no point of the drawn disc's rim in his frame at any tick of it; the least room 0.08 m (tick 10,099). The take: 39,200 ticks (was 39,230), take sha 71d9d99e, inputs 1ab59b38; first differing input index 9,818; 77 of 77 acts, 0 set-backs, 489 cues, 201 steps of the table.
- What ran: `npx tsc --noEmit` clean; `npx vitest run src/perform` 2 of 2 files, 108 passed, twice (6:13 to 6:21 PM and 6:21 to 6:29 PM MT), but with a too wide form of the new test both times: first "the middle half of his frame", which his look on the way fills too, then `inFrame(..., 1 / 10)`, which keeps a tenth free at each edge and is the middle nine tenths; both seen in the test's own printed line. At commit `c8486c75` it is `9 / 10` (the middle tenth); the run with that form was under way as that commit was made. The four has NOT run on this head, neither on my own tree nor on a batch.
- That run's end (6:30:21 to 6:39:07 PM MT), RED: 1 of 2 files, 107 of 108 passed, the new test failed, and rightly by its own letter: "as he walks past the place the picture of `logrun` was taken from with `disc` in both hands, what that picture looks at stands in the middle tenth of his frame for 0 ticks on end". That camera stands 1.15 m BEHIND the round door (z -1.15); he is within a longest look's walk of it, over the ground, as he carries the disc to the socket (176 ticks, 10,701 to 12,403), and the door is shut at every one of them. The two too wide forms had hidden it. So commit `c8486c75` stood on my branch with a red test of my own for about 20 minutes; a slip, said in the report on `agent/perform-report`.
- The mend, in the test alone (the performer was right: his look is made only where nothing solid stands before it, `clearTo`): `aheadWalkSee` reads at each such tick whether a solid stands between his eyes and what the picture looks at, as `aheadSee` reads it at the stop, and `aheadWalkFaults` asks the look only at the ticks where none does. Printed by the test now: "the place the picture of `logrun` was taken from: at 176 of the 176 ticks he walks by it with one thing in both hands a solid stands between his eyes and what that picture looks at; those ask no look of him"; and for the gate: 450 ticks by the place (9,686 to 10,135), the picture's line of sight in the middle tenth of his frame at 131 of them (ticks 9,850 to 9,980, his feet from z 13.06 to z 11.58, his head between 4.5 and 1.9 degrees down). The broken copy still names the gate. No move of the take: `src/perform/whole.ts` and `performer.ts` are as at `c8486c75`.
- What ran with the mended test: `npx tsc --noEmit` clean; the two tests alone, 6:40 to 6:41:35 PM MT: 2 passed; `npx vitest run src/perform`, alone on the machine, 6:41:50 to 6:49:51 PM MT: 2 of 2 files, 108 passed. The four has NOT run on this head.
- The same look TRIED on batch 42 (`c1f8ed36`, with the built models), in the scratch tree that is never pushed, uncommitted there: `npm run perform` exit 0, 39,186 ticks (39,180 with `60d9f0c1` there), take sha 041044ad, 77 of 77 acts, 0 set-backs, 489 cues, 201 steps of the table; his head 2.6 degrees down at tick 9,896, feet z 12.52; no point of the drawn disc's rim in his frame from tick 9,839 to 10,300 (before it, ticks 9,749 to 9,838, stands the one look at the carried disc, for which he lifts it). The four has not run there with it. The look: `out/look/perform-causeway-deck-walking-look-where-S05-looks-disc-low-tried-on-batch-42-tick-9896-take-041044ad.jpg`. Seen in it, beside the approved picture of the gate: the deck up the middle, a carved head with pale roots at each side of the foreground, the temple's front in the upper middle with the round door, dark, hung with vines, pale root arms across it; no disc and no hand. Still wrong: the door stands small and dark in the upper third where the picture has it fill the frame in warm light (his eyes are 0.58 m over that camera, and the frame is 70 degrees wide); the roots pale and smooth; no warm light, no mist.
- A wrong name of mine, mended (found 6:52 PM MT): the look of tick 10,270 on batch 42 (take d49767d4) lay under `out/look/` as "look at a carved head". It is not: by the test's own line the look at a carved head of that take ran from tick 9,977 for 149 ticks; tick 10,270 is a later look aside and up, at trunks. The file is named so now (`...look-aside-and-up-at-trunks...-tick-10270-take-d49767d4.jpg`). The true look at a carved head, on batch 42 with the walking look tried there (take 041044ad; the look from tick 10,034 for 103 ticks, to his right, the middle of his view on the head at 68 of them): `out/look/perform-causeway-deck-look-at-a-carved-head-disc-low-tried-on-batch-42-tick-10090-take-041044ad.jpg`. Seen in it: the far right carved head upright in the middle of his frame, its face toward him, a root over it, trunks and dark plates of canopy behind it, the fallen head pale at the lower right, the deck at the left; no disc and no hand. Still wrong: the canopy reads as flat dark plates; the fallen head is paler than all else in the frame.

## The four on the tools' batch 50 with the walking look (written 7:50 PM MT, Dec 5, 2026)

- What ran: the tools' batch 50 (`f2f4902f`) with `src/perform` of `3ee6d59e` (the code of `861d1801`) and its four lines of `performer.build`, in the scratch tree that is never pushed (`05b8845f`), 6:56:42 to 7:37:08 PM MT: `npx tsc --noEmit` clean; `npm run build` exit 0; `npm run determinism` PASS (9 draws in 4 fresh browser processes); `npm run perform` exit 0: 39,186 ticks, take sha `041044ad`, inputs `e8e32c23`, 77 of 77 acts, 0 set-backs, 489 cues, 197 steps of the table. `npx vitest run` without `tests/hands/reading.test.mjs` as ordered, two workers, 6:57:45 to 7:35:29 PM MT: 230 of 232 files, 2,495 passed, 1 expected fail, 2 skipped, **2 FAILED**.
- The two reds, both time-outs, neither in my folders, nothing of them changed by me (note n2630): `tests/core/page.test.mjs`, "on the site as it ships, a look is of the part it is given" ("Test timed out in 364000ms"), and `tests/tools/seq.test.mjs`, "reads a take file of the walk's format, has the page play it in the world" ("Test timed out in 120000ms"). In that run my machine answered no command from a little after 7:02 PM until 7:14 PM MT; at 7:14:12 PM its load stood at 56 over the minute before, with 4 cores; why: UNKNOWN (nothing of mine ran beside the four). The two files run alone on the same tree, 7:37:15 to 7:50:05 PM MT: 2 of 2 files, 101 passed. I call this four neither green nor red (note n2770 names such reds for a full disk, an ended browser and a signal; a machine that stood still is of their kind, but the note does not name it, so both readings are said). A four that ends green is still owed before this head is offered to a batch. Free disk at the lowest I read: 4,699 MB.
- The take against the tools' own batch 50 (their report `parts/reports/batch-50.md`: 39,238 ticks, 491 cues, 199 steps of the table): 39,186 ticks, 489 cues, 197 steps: the same two cues and steps fewer as on batch 42 (the cue F17 "free:hand through:water", twice less in the flooded hall). The take's bytes are the same on batch 42 and on batch 50 (`041044ad`).


## His look where the picture of the hall of roots looks, standing on the stop it was taken beside (notes n3040, point 3, n3044 and n3045, point 1: the worst place of my own area; written 8:44 PM MT, Dec 5, 2026)

- What was wrong, MEASURED on the tools' batch 50 with my head before (take `041044ad`): of the looks of his that stand for an approved picture's view, the hall of roots stood furthest off: 31.1 degrees between his line of sight and the camera's of picture 07 (his pitch 6.3 degrees down, the camera's 14.3 up), his eyes 2.19 m from that camera. Seen beside the picture, unmarked (tick 15,320): the dark floor fills the lower half of his frame, the vault and the high light of the picture are cut off, the blade's tip stands at the lower edge.
- Why: the camera of that picture looks UP and stands 0.49 m from the first stop of the area's own way; a look from a picture's place (`viewFrom`) serves a camera that looks down, and he never came to stand on that stop: he cuts the roots and lights the murals 1.2 m before it.
- The mend (`ownSightOf`, `standOut`, `lookAhead`, `clearStill` in `whole.ts`): where the first camera of an area stands within the area's own bounds and looks level or up, the stop of the area's own way nearest it has that picture's look. As he goes on from the stop, the work of his hands there done, his eyes leave that work, he comes to stand on the stop, the hand at his right going down as he comes, and looks for a longest look of a stop (performer.build.lookSeconds) where the camera's line of sight ends in its own area: the last point of that line, read at every width of his body from the camera on, that is clear of every solid of the still world by half a width and lies within the area's bounds. Owed only where his look on the way (performer.build.walkLookDownDeg under the flat) does not hold that end in the middle half of his frame's height: so at the hall of roots, and not at the log run, whose camera looks 4.5 degrees up at what his look on the way holds already. What he is still to cut on his way (the thin roots, the webs) does not shut the look: those are things of that picture. No number is new; no key is new.
- A choice of mine, said (n3045, point 2: the choice nearest the approved picture): he looks at the END of the camera's line of sight, not at the camera's `look_at`. That point lies 5 m before the camera on the curtain of thin roots; from his eyes, 1.37 m over the camera, a look at it would be 1.6 degrees down and show the floor again. At the line's end the far wall stands in the middle of his frame as in the picture. He stands; he does not crouch to the camera's 0.275 m.
- MEASURED, my own tree, head `20971c70`: `npx tsc --noEmit` clean; `npx vitest run src/perform`, alone on the machine, 8:26:02 to 8:33:53 PM MT: 2 of 2 files, 108 passed. The take: 39,466 ticks (before 39,200), sha256 `01e44254`, inputs `d4e2bf2f`; first differing input index 17,931; 77 of 77 acts, 0 set-backs, 491 cues, 203 steps of the table. The look, by the test's own line: feet still on the stop [0, 0, -14.6], the line's end in the middle half of his frame for 2.95 s (ticks 18,064 to 18,240), his eyes 1.46 m from the camera, pitch 8.2 to 8.5 degrees up; "the highest point of a hand or of what it carries in his frame stands at y none". The test fails on a broken copy, shown once: one who never comes to stand on the stop, and one who stands on it with his eyes elsewhere.
- TRIED on the tools' batch 50 (the scratch tree, never pushed): `npm run perform` exit 0, 39,388 ticks (before 39,186 there), take sha `1f637747`, inputs `a849b2b1`, 77 of 77 acts, 0 set-backs, 491 cues, 199 steps. The four has NOT run on this head, neither on my own tree nor on a batch.
- Seen beside picture 07, unmarked (batch 50, tick 18,160; `out/look/`): the hall runs back up the middle of his frame, stone courses left and right, hanging roots at the left and across the middle distance, the vault's dark beams overhead, the pale far end under the middle; no hand, no blade. Still wrong: the shaft of light is a flat pale slab over the lower right quarter (the world's, not mine); of mine: his eyes stand 1.37 m over the picture's camera, so the floor with its patch of sun is a thin strip at the lower edge where the picture has a fifth of the frame.
- The next worst place, seen beside its picture (batch 50, tick 4,836, beside picture 02): at the boardwalk's end his look goes 23.4 degrees down at the break, 30.3 degrees off the camera's line; the blade and his right hand stand large in the lower right, and the temple's front across the water, the picture's middle, is not in his frame.

## His look as the picture of the broken boardwalk looks, from the place of the way beside its camera (notes n3040, point 3, and n3045, point 1: the next worst place of my own area; written 10:03 PM MT, Dec 5, 2026)

- What was wrong, MEASURED on the tools' batch 50 before (take `041044ad`, tick 4,836): at the boardwalk's end his look went 23.4 degrees down at the break, 30.3 degrees off the line of picture 02's camera; the blade and his right hand stood large in the lower right, and what the picture has across the water was not in his frame.
- Why: that camera ([0.508, 0.55, 42.6], 13.1 degrees down) stands on the deck 2 m before the broken end, where the way has no point: the way passes 0.51 m from it between the stop at the vines and the stop at the end. A look from a picture's place (`viewFrom`) asks a point of the way within `performer.build.passWithinM` of the camera.
- The mend (`passOf`, `passLook` in `whole.ts`; called in `go` before its last walk): where the first camera of an area stands within the area's own bounds, looks down, no point of the way lies at it, the nearest place of the way lies between two of its points within one step of the camera (`walk.stepLengthM`), and the camera stood no higher than his standing eyes there, a going along that stretch has him walk to that place of the way, his head going down to the camera's height (as at `viewFirst`) and his right hand going low, stop, and look along the camera's own line laid over where he stands, for a longest look; then he stands up and goes on. Once; not while a creature is after him, not aboard, not with one thing in both hands. No key added, no number written in. By the layout the boardwalk alone has such a place (MEASURED by a reading of mine over all areas: the crossing's camera stood 1.72 m over his eyes, the heart's 0.58 m; the side room has a point of the way at its camera).
- The test (`whole.test.ts`: `passPlaces`, `passSee`, `passLookFaults`), read from `world/layout.json` on its own: he stands on that place with what the picture looks at from there in the middle half of his frame for no less than a longest look, his eyes nearer the camera's height than half of what they are at his full height; the ticks of the look go into the test of the low hands (`lowSee`). Three broken copies fail, shown once: one who walks past, one whose eyes are elsewhere, one who stands at his full height.
- MEASURED, my own tree, code `4bd5b4f8` (head `b5b3eb07` with main in): `npx tsc --noEmit` clean; `npx vitest run src/perform`, alone on the machine, 9:54:54 to 10:02:52 PM MT: 2 of 2 files, 110 passed (`gates/vitest-pass.log`). The test's own lines: "his feet stand there at 190 ticks from tick 4278; what the picture looks at from there, [0.03, -0.58, 37.73], in the middle half of his frame at 190 of them (3.2 s, ticks 4278 to 4467); his eyes 1.25 m over his feet, the camera 1.25 m over the place"; at those ticks no hand and no point of the blade in his frame.
- The take, own tree: 39,644 ticks (before 39,466), sha256 `670b2306`, inputs `593026c4`; first differing input index 4,069; the first input that moves his feet is index 1,006, as before (the lists are the same up to index 4,069); 77 of 77 acts, 0 set-backs, 490 cues, 202 steps of the table (before 491 and 203: the free cue F17 "free:hand through:water" once less; no cue of the route differs, MEASURED by the two lists of events side by side).
- TRIED on the tools' batch 52 (`40e96f70`; the scratch tree, never pushed), with the lowered head at the hall of roots still in (below): `npm run perform` exit 0, 39,610 ticks, take `193c9d87`, 77 of 77 acts, 0 set-backs, 491 cues, 199 steps.
- Seen beside picture 02, unmarked (batch 52, tick 4,380; `out/look/`): the water runs back from the lower edge to a hazy line of stone heads and posts in the upper third; loose planks stand on end in the lower middle, a root lies across the lower left, two trunks stand at the right; no hand, no blade. Still wrong beside the picture: its middle, the temple's front with the stair and the round door, is small and lost in the haze (the layout's own note on that camera: the picture draws the far things about 2.8 times larger than they stand from the deck), and the picture's flat deck across the lower third is here a few planks on end and a strip at the lower edge. Neither is mine to mend.
- Ask D of my report of 8:52 PM MT, decided by my own eye (n3045, point 2): at the hall of roots he STANDS for the look (the form of `20971c70`). The other form, his head lowered toward the camera's height (eyes 0.60 m over the floor, pitch 12 degrees up), was tried on batch 52 (tick 18,340; `out/look/`, named "tried and not kept"): the floor line lies where the picture has it, but the shaft of light fills a third of the frame as a flat pale slab and the vault's beams leave it, and he squats in the open hall for three seconds. Taken out again; no line of it is in the code.
- The four on the tools' batch 52 with `dd546689` (the head before this look), alone, 8:45:25 to 9:22:57 PM MT (`gates/batch8-dd546689.kept.log`): `npx tsc` clean, build exit 0; `npx vitest run` (`tests/hands/reading.test.mjs` left out, as ruled): 231 of 232 files passed, 2,497 tests passed, 1 failed, 1 expected fail, 2 skipped; `npm run determinism` exit 0; `npm run perform` exit 0 (take `1f637747`, inputs `a849b2b1`). The one red is no file of mine and nothing of it was changed by me (note n2630): `tests/core/page.test.mjs`, "on the site as it ships, a look is of the part it is given" ("boardwalk.loose-plank-standing-on-end-at-the-break, built: its own pixels in the look, over the whole view's 1910: expected 0 to be greater than 1910", after 325,854 ms). It fell in the minutes the machine answered no command (about 8:56 to 9:00 PM MT; load 49 at 9:01 PM; 6,085 MB of disk free). That file alone, on the same tree, 9:38:55 to 9:50:58 PM MT: 1 file passed, 69 tests passed. By note n2770 I call that four neither green nor red. The four has NOT run on this head.

## His look as the picture of the crossing looks, from the boardwalk's broken end before he climbs down (notes n3040, point 3, and n3045, point 1: the next worst place of my own area; written 10:57 PM MT, Dec 5, 2026)

- What was wrong, MEASURED on batch 50: his nearest look to picture 03 was made as he climbed down into the water, 6.2 degrees off the camera's line, his eyes 2.85 m from the camera and 1.53 m under it: the water filled the lower half of his frame, the blade's tip stood at its lower edge, and the stair and the stone heads were a flat far band. The camera of picture 03 stands in the crossing's own area 2.4 m over the water he wades through (`water_level_y`); no place of the crossing's way brings his eyes up to it.
- The rule, read from `world/layout.json` alone, no new number and no new key (`overSightOf` in `src/perform/whole.ts`): where the first camera of the NEXT area stands within that area's own bounds and higher than his standing eyes (`walk.eyeHeightM`) are at the nearest place of that area's way, and the LAST stop of this area's way stands behind that camera on its line of sight, no further from the line over the ground than a step (`walk.stepLengthM`), with his standing eyes there less than half as far from the camera's height, that stop has the picture's look: what the camera looks at, moved as far as his standing eyes lie from the camera (the camera's own line laid through his eyes). Of the ten pairs of areas only boardwalk to crossing fits: the boardwalk's end [0, -0.7, 40.6] lies 3.60 m behind the camera and 0.01 m beside its line; his eyes stand 0.22 m under it there, 1.72 m under it in the water.
- When (ask E of my report of 10:49 PM MT; my own recommendation, n3045, point 2): LAST at the stop, its 8 seconds stood out, before he climbs down. The alligator's pass fills those seconds and he watches it; the picture has still water and no alligator. The hand at his right goes low for it and comes up after, as at every look that stands for a picture (n3030, point 3). To take it back: this one commit.
- MEASURED by the test's own line (`npx vitest run src/perform`, alone on the machine, 10:49:16 to 10:57:15 PM MT: 2 of 2 files, 112 passed): "at the stop [0, -0.7, 40.6] of `boardwalk`, the last stop before `crossing`, whose picture was taken at [-0.006, 1.171, 37], 0.22 m over his standing eyes here: his feet stand there at 949 ticks from tick 4623; the camera's line of sight through his eyes, at [0, 0.54, 35.62], in the middle half of his frame at 224 of them, the last at tick 5332, his eyes there at [-0.00, 0.95, 40.60]". His head read every 20 ticks: pitch 5.0 degrees down and yaw within 1 degree of the camera's from tick 5,160 to 5,320 (the camera: 4.7 degrees down); before, 21 to 23 degrees down and 31 to 35 degrees aside there.
- The test (`src/perform/whole.test.ts`) reads such stops from the layout on its own and asks for the camera's line, laid through his eyes, in the middle half of his frame for a longest look ON END (`performer.build.lookSeconds`, 144 ticks) while his feet stand at the stop; his hands and what they carry are held to the rule of the low hand at those ticks. Three broken copies fail, each shown once: one who climbs down without the look ("0 ticks on end"), one whose eyes cross the line only in passing ("71 ticks on end"), one who never stands at the stop.
- The take, my own tree: 39,808 ticks (663.47 s; before 39,644), sha256 `384bf800`, inputs `8c4e9b7b`; first differing input index 5,101; the first input that moves: index 1,006, as before; 77 of 77 acts, 0 set-backs, 490 cues, 202 steps of the table. On the tools' batch 54 (`db9dd018`) with it, in the scratch tree: 39,780 ticks, take `afadc0cc`, inputs `179b21a4`.
- Seen beside picture 03, unmarked (batch 54, tick 5,240; `out/look/`): the water from above with a plank and pale roots lying in it, posts left and middle, the fallen stone head at the left, the temple's wall, stair and two standing heads across the upper middle, trunks left and right; no hand, no blade. Nearer the picture than the look as he climbs down; kept. Still wrong beside the picture: the stair and the heads are small, grey and in haze where the picture has them large and sunlit, and a trunk stands before the right head: the world's, not mine. Of mine: his eyes stand 3.6 m behind the picture's camera, which stands over the water.
- The four on the tools' batch 54 with `2a11ffe8` (the head before this look), alone, 10:04:36 to 10:40:22 PM MT (`gates/batch8-2a11ffe8.kept.log`): `npx tsc` clean, build exit 0; `npx vitest run` (`tests/hands/reading.test.mjs` left out, as ruled): 232 of 232 files passed, 2,502 tests passed, 1 expected fail, 2 skipped, exit 0; `npm run determinism` exit 0; `npm run perform` exit 0 (39,610 ticks, take `5d28c659`, inputs `bdeb93ef`). GREEN. At 10:17:50 PM MT in that run the machine's load stood at 23.1 with 80 MB of 7,957 MB of memory free to use, one browser process of the tests holding 37.0 % of it: the standstills of the earlier fours are memory run out under the browsers of the two test workers (not mine to mend, note n2630; named).
- The four on the tools' batch 55 (`fd82dae4`) with this look (`9e956aac`), in the scratch tree, alone, 10:58:45 to 11:33:29 PM MT (`gates/batch8-9e956aac.kept.log`): `npm ci` exit 0, `npx tsc` clean, build exit 0; `npx vitest run` (`tests/hands/reading.test.mjs` left out, as ruled; two workers): 232 of 232 files passed, 2,504 tests passed, 1 expected fail, 2 skipped, exit 0; `npm run determinism` exit 0; `npm run perform` exit 0 (39,780 ticks, take `afadc0cc`, inputs `179b21a4`: the same bytes as on batch 54). GREEN.

## His look as the picture of the flooded hall looks, from the stair down into it (notes n3040, point 3, and n3045, point 1: the next worst place of my own area; written 12:29 AM MT, Dec 6, 2026)

- How it was chosen: a fresh round of stills on the tools' batch 55 with `9e956aac` (take `afadc0cc`), each held beside its approved picture, unmarked: the heart (tick 30,379), the side room (27,349), the landing (709), the first look at the logs (13,830), the look along the opened causeway (9,650) and the flooded hall (23,650). The flooded hall stood furthest from its picture: his one standing look there, at the stair's foot (ticks 23,623 to 23,699, 1.3 s), held the blade a quarter up the lower middle of his frame, his eyes 0.62 m under the camera of picture 09; no look there stood for the picture's view in my test.
- Why: that camera ([0.028, 0.066, -32.861], 4.5 degrees down) stands 0.24 m over the ground from the stop at the kerb, so a way point with a stop lies at it and neither the look from a picture's place (`viewFrom`) nor the look in passing (`passOf`) serves it; and it stands 0.62 m over his standing eyes where he wades.
- The rule, read from `world/layout.json` and the ground alone, no new number and no new key (`comeDownOf` in `src/perform/whole.ts`; the look itself is `passLook`, now also called in `go` before a walk to a stop): where the first camera of an area stands within the area's own bounds, looks down and stands higher than his standing eyes (`walk.eyeHeightM`) are at the nearest place of the area's way, where the words of no stop of the area send his look up, and where on one stretch of the way his standing eyes come DOWN past the camera's height at a place behind the camera on its line of sight, no further from that line than a step (`walk.stepLengthM`): he stops on the ground of that stretch where his eyes are nearest the camera's height (on a stair: the middle of that tread), the hand at his right low, and looks along the camera's own line laid through his eyes for a longest look (`performer.build.lookSeconds`), then goes on down. By the layout only the flooded hall fits (MEASURED by a script over every area: the side room's camera stands under his eyes, the crossing's has no stretch that comes down past it).
- MEASURED by the test's own line (`npx vitest run src/perform`, alone on the machine, 12:20:46 to 12:29:02 AM MT: 2 of 2 files, 114 passed; `gates/vitest-down.log`): "the look where the way comes down past the height the picture of `flooded` was taken at, [0, -1.58, -31.12]: his feet stand within a step of it at 190 ticks from tick 23503; the way the picture looks, [-0.06, -0.4, -4.98], in the middle half of his frame at 190 of them (3.2 s, ticks 23503 to 23692); his eyes then 0.020 m from the camera's height at the most (0.62 m under it where he walks on)"; and of the low hands: "the highest point of a hand or of what it carries in his frame stands at y none in the frame". His feet stand at [0, -1.6, -30.85], the tread 0.3 m deep, 2.0 m behind the camera on its line; his pitch 4.4 to 4.5 degrees down, his yaw within 1 degree (read every 20 ticks).
- The test (`src/perform/whole.test.ts`: `downPlaces`, `downSee`, `downLookFaults`) reads such places from the layout on its own and asks: he stands still within a step of the place, within the area's bounds, with the camera's line laid through his eyes in the middle half of his frame for a longest look ON END, his eyes less than half as far from the camera's height as where he walks on; the ticks of the look go into the test of the low hands (`lowSee`). Three broken copies fail, each shown once: one who comes down without standing ("for 0.0 s on end"), one who stands with his eyes elsewhere, one whose eyes stand as far under the camera as where he wades ("at his look his eyes stand 0.62 m from the height the picture's camera stood at").
- The take, my own tree: 40,006 ticks (666.77 s; before 39,808), sha256 `03d7c700`, inputs `dc9941fd`; first differing input index 23,228; the first input that moves: index 1,006, as before (the lists are the same up to index 23,228); 77 of 77 acts, 0 set-backs, 490 cues, 202 steps of the table. On the tools' batch 55 (`fd82dae4`) with it, in the scratch tree that is never pushed: 40,026 ticks (before 39,780 there), take `c9db3099`.
- Seen beside picture 09, unmarked (batch 55, tick 23,600; `out/look/`): the hall runs back from the stair, the shaft of light slants down from the roof's hole across the middle onto the water, three pale plates with rings stand on the back wall with their mirror in the water, a head stands dark on the right wall, courses of stone left and right, a sunlit patch of stone at the lower right; no hand, no blade. Nearer the picture than the look with the blade; kept. Still wrong beside the picture: the three heads of the back wall are flat pale plates where the picture has carved faces, the left wall's doorway is lost in the dark, and the shaft of light is a flat opaque band (the world's, not mine); of mine: his eyes stand 2.0 m behind the picture's camera, so the hall stands longer and narrower in his frame than in the picture.
- To take it back: this one commit.
- The four on the tools' batch 57 (`4907b849`) with this look (`8496366a`), in the scratch tree that is never pushed, alone, 12:30:06 to 1:04:58 AM MT, Dec 6 (`gates/batch8-8496366a.kept.log`): `npm ci` exit 0, `npx tsc` clean, build exit 0; `npx vitest run` (`tests/hands/reading.test.mjs` left out, as ruled; two workers): 232 of 232 files passed, 2,520 tests passed, 1 expected fail, 2 skipped, exit 0; `npm run determinism` exit 0; `npm run perform` exit 0 (40,026 ticks, take `c9db3099`, inputs `bca148a8`). GREEN by those lines.

## Under the water his right hand rests low and the blade hangs (notes n3040, point 3, and n3045, point 1: the next worst place of my own area; written 2:11 AM MT, Dec 6, 2026)

- What was wrong, seen beside picture 10 (the tools' batch 57 with `8496366a`, tick 24,015): the blade stood upright a quarter up the lower middle of his frame for as long as his head was under the water at the kerb of the flooded hall. MEASURED, my own tree, ticks 23,990 to 24,900: a hand of his or a point of what the right hand carries stood in his frame above its lowest tenth at 860 of the 911 ticks, at its highest at y +0.14 (0 is the middle of the frame).
- What is built (`src/perform/whole.ts`, `underTick`, called first in `lowTick`): from the tick his head is asked under the surface of the water he stands in (`surfaceAt` at his feet; the eye's height less his duck) until his eyes are over it again, the hand at his right rests low and what it carries hangs out to his right near the ground (`lowTick`, `hangTo`: the lowering of a look that stands for a picture's view, as at the stair). With his head down his hand hangs near the ground already, so the lowering stops a blade's width over the ground he stands on. Another step's word that the hand may come up does not raise it while his head is under; a hand on its way up from another look comes up first (no leap). No new number, no new key.
- MEASURED after, my own tree, the same ticks: above the lowest tenth at 343 of 911; nothing of his in the frame from 24,060 to 24,445. What is left is the left hand's reach for the ring (from about 24,440: a hand at its work) and the ticks before he goes under and after he is up.
- The test (`src/perform/whole.test.ts`: `underLowWatch`, `UNDER_WHERE`): the ticks his eyes are under the water he stands in on the way in, until the table's next step, are rows of the test of the low hands (`lowFaults`: above the lowest tenth at no more than a tenth of them). Its own line: 453 ticks (24,032 to 24,484), the right hand holds a thing, above the lowest tenth at 21 of them. A broken copy fails, shown once (a copy of the take's record): one who holds the tool under the water as he held it on his way up to it, at the tick it stood highest in his frame since he stepped into the water, is named at 453 of the 453 ticks.
- The take, my own tree: 40,006 ticks (666.77 s), as before; sha256 `8b1de366`, inputs `59def07b`; first differing input index 24,015; the first input that moves: index 1,006, as before; 77 of 77 acts, 0 set-backs, 496 cues, 208 steps of the table. On the tools' batch 57 (`4907b849`) with it, in the scratch tree that is never pushed: 40,026 ticks, take `97d2b607`.
- Ran, my own tree: `npx tsc --noEmit` clean; `npx vitest run src/perform`, alone, 2:02:57 to 2:11:17 AM MT: 2 of 2 files, 115 passed. (A run before it, 1:49 to 2:02 AM, was red by a slip of the new test itself: it counted the rows of his way up among the rows under the water; mended, run again.)
- Seen beside picture 10, unmarked (batch 57, ticks 24,015 and 24,060; `out/look/`): the pool's floor and far side, the slant of light from the surface, the ring on the sunken head before him, pale roots at the left; no hand, no blade. Nearer the picture than the look with the blade; kept. Still wrong beside the picture: the ring fills the middle of his frame from 0.7 m, where the picture has it at the right edge on a great carved head (the stop at the kerb stands 0.7 m to the right of the picture's camera: the layout's), his look goes 20 to 40 degrees down at the sunken things where the camera's goes 8.8 down, and the fallen heads are smooth blocks, with no fish and no rays (the world's, not mine).
- To take it back: the commit of the code (`676b7c50`) and this one.
- The four on the tools' batch 58 (`72f24da3`) with the mend under the water (`d823ead0`), in the scratch tree that is never pushed, alone, 2:12:01 to 2:48 AM MT, Dec 6 (`gates/batch8-d823ead0.kept.log`): `npm ci` exit 0, `npx tsc` clean, build exit 0; `npx vitest run` exit 1: 1 file failed, 230 passed, of 232; tests 1 failed, 2,426 passed, 1 expected fail, 2 skipped, of 2,531; `npm run determinism` exit 0; `npm run perform` exit 0 (40,026 ticks, take `97d2b607`). The lines: `tests/core/page.test.mjs`, "is stepped by the test: the same tick one at a time or in groups, and a reload starts at the start": "Test timed out in 728000ms" (1,193 ms in the green run on batch 57; the core's, not changed); and "Worker exited unexpectedly": the file that never reported is `src/perform/whole.test.ts`, its 101 tests did not run. Why the worker ended: UNKNOWN (no line of a memory kill by the kernel in that half hour, none of the heap; free disk 4,264 MB at the end). NO GREEN, and by the lead's note n2770 no red (a run ended by the machine).
- That file alone on the same scratch tree (batch 58 with `d823ead0`), 2:51:03 to 2:56:25 AM MT (`gates/wt58-whole-alone.log`): 1 of 1 file, 101 passed, exit 0; its worker's most memory 751 MB. The four runs again, alone, since 2:56:55 AM MT.
- The four again on batch 58 (`41629f6f`) with `d823ead0`, alone, started 2:56:57 AM MT, Dec 6 (`gates/batch8-d823ead0-b.kept.log`): NO GREEN and, by n2770, no red. MEASURED from the kernel's own log: at about 3:23 AM MT it killed the tests' browser for memory (3,023 MB of the machine's 7,957 MB), and the machine stood from about 3:00 AM to 10:08 PM MT, Dec 6. The run was still alive after it, 19 hours old; I stopped it at 10:09 PM MT.
- The four on the tools' batch 77 (`b41d283a`, with addendum 016 on the stone disc) with `0dc26d47`, two workers, alone, started 10:10:52 PM MT, Dec 6 (`gates/batch8-0dc26d47.kept.log`): NO GREEN and no red (n2770): the kernel killed the tests' browser for memory at 10:25:12 PM MT (2,984 MB; 123 MB of the machine's memory were left free fifteen seconds before, MEASURED by a watch beside the run), and `tests/core/page.test.mjs` then failed 1 of its 76 after 1,104 s. Stopped by me at 10:33 PM MT, 46 files in. The take made before the tests there: `97d2b607`, the same as on batch 57.
- The four again on batch 77 with `0dc26d47` and ONE worker in place of two (my own run's choice; no file of the repo is changed for it), alone, started 10:35:19 PM MT, Dec 6 (`gates/batch8-0dc26d47-one.log`): running as this line is written (10:50 PM MT); its end is written below it. The four has not ended as this commit is made.
- Its end: GREEN. 10:35:19 to 11:40:51 PM MT, Dec 6 (`gates/batch8-0dc26d47-one.kept.log`; the tests themselves 10:36:23 to 11:39:07 PM MT, 3,763 s): `npm ci` exit 0, `npx tsc` clean, build exit 0; `npx vitest run` (one worker; `tests/hands/reading.test.mjs` left out, as always) exit 0: **244 of 244 files passed; 2,621 tests passed, 1 expected fail, 2 skipped, of 2,624**; `npm run determinism` exit 0; `npm run perform` exit 0: 40,026 ticks (11.12 min), take `97d2b607`, inputs `2d582f31`. `src/perform/whole.test.ts` 101 passed, `src/perform/perform.test.ts` 14 passed; `tests/core/page.test.mjs` 76 passed in 920 s. No kill by the kernel in this run (MEASURED from its log); the least memory left free was 1,761 MB of 7,957 MB (MEASURED by the watch, one reading each ten seconds). So on this machine a four with one worker spares the tests' browser where two workers do not; it takes 65 minutes in place of 35.
- Read from that run, my own test's line (`carriedLowFaults`): on batch 77, with the disc of addendum 016, both hands carry a thing at 2,505 ticks, and with `performer.build.carryLowerM` at 0.26 m the thing as it is drawn could rise 0.011 m (by steps of 0.011 m; tick 11,170) before a point of it entered his frame. Ask A's value (the smallest with 0.10 m of room) is measured and set next.

## He goes under the water where the picture of the pool was taken from, and looks as it looks (notes n3040, point 3, and n3045, point 1: the part furthest from its approved picture; written 12:36 AM MT, Dec 7, 2026)

- What was wrong, seen beside picture 10 (the tools' batch 78, `373fe48a`, with `8cc955f6`, tick 24,015): he put his head under at the kerb's point of the flooded hall, 0.81 m from the place the picture was taken from and 7.7 degrees off its line (MEASURED); the ring stood large and near at the lower left of his frame and the stone ledge ran through the middle of it, where the picture has the ring at the right and the pool open before it.
- What is built (`src/perform/whole.ts`: `underViewOf`, `offLookDeg`, the under branch of `headAct`, the sunken branch of `stay`, `stopSecondsHere`): where a camera of the unit stands under the surface of the water, within a step and a reach (`walk.stepLengthM` and `performer.build.armReachM`) of the point at the kerb and on the same floor, he wades to its place, turns his head to what it looks at, and puts his head under there. His first look under the water is the picture's own, the shortest look; then he wades the step to the kerb with his eyes on the furthest sunken thing, and at the kerb looks at the nearest ones, the ring last, as before. The picture's look and the wade take the place of as many looks as they last, and the count of looks is that of the stop at the kerb, so that he is under no longer.
- MEASURED, my own tree: his eyes are under from tick 24,099 to 24,759, 11.02 s (12 s at most; as long as before: 11.02 s on the tools' batch 77, ticks 23,998 to 24,658). They are within 0.3 m of the camera's place, with what the picture looks at in the middle third of his view, at 92 ticks in one run from tick 24,099 (1.53 s); nearest at tick 24,116, 0.00 m. From tick 24,130 to 24,175 his head is within 1.9 degrees of the picture's line and his eyes within 0.09 m of its camera.
- The test (`src/perform/whole.test.ts`: `poolViewRun`, `poolViewFaults`, the watch of the pool now also keeps how far his eyes are from the camera under the water and whether what it looks at stands in the middle third of his view): the run above lasts a shortest look at least and is his first look under the water. Two broken copies of the take's record fail, each by its own line: his eyes a step further from the place (0.00 s), and the look a shortest look later (0.42 s).
- The take, my own tree: 40,064 ticks (667.73 s; before 40,006); sha256 `1023a4fa`, inputs `f349dbfb`; first differing input index about 23,940; the first input that moves: index 1,006, as before; 0 set-backs. On the tools' batch 78 with it, in the scratch tree that is never pushed: 40,090 ticks, take `7d8d6ecc`.
- Ran, my own tree: `npx tsc --noEmit` clean; `npx vitest run src/perform`, 12:13 to 12:24 AM MT, Dec 7: 2 of 2 files, 116 passed (beside the stills of the scratch tree, so no deciding run). The four have NOT run on this head as this is written.
- Seen beside picture 10, unmarked (batch 78, tick 24,120; `out/look/perform-under-water-from-the-pictures-place-on-batch-78-tick-24120-take-7d8d6ecc.jpg`): the rippled surface over him, the slant of light in the middle, the far wall of the pool, the ring at the right of the middle, pale roots at the lower left. Nearer the picture than the look from the kerb; kept. Still wrong beside the picture: the ring sits on a plain yellow-green drum and not in the mouth of a great carved head; no fallen heads lie across the middle of the pool and no fish swim; the surface is drawn as flat white patches; the top of the ledge fills the lower edge of his frame; and his frame is 70 degrees high where the picture's is 42, so all of it stands smaller. The first four are the world's and the scenes'; the last is the capture's.
- To take it back: the commit of the code (`c4a8b91c`) and this one.

## In the escape he looks back into the hall of roots as it comes down, as the picture of the escape inside looks (notes n3040, point 3, and n3045, points 1 and 2: the part furthest from its approved picture; written 1:23 AM MT, Dec 7, 2026)

- What was wrong, seen beside picture 13 (the tools' batch 78 with `4d3d7b10`, tick 35,990): on his way out through the hall of roots his eyes stayed on the door ahead, a dark passage with the door small at its end. The picture is taken from beside his way and looks BACK, into the hall as the water breaks in and the stones fall: his frame never held its view at all.
- What is built (`src/perform/whole.ts`: `backShotsOf`, `backLookTick`; `src/perform/performer.ts`: `backward`): where the way of a unit (world/layout.json, the path of its areas) goes by the place a picture of that unit was taken from, no further aside than a step (`walk.stepLengthM`), against the picture's line (within `performer.build.headMaxYawDeg` of straight back) and never along it, he turns as he comes to that place, goes on backward at the same pace, holds the picture's own line of sight, laid through his eyes, for the shortest look (`performer.build.lookSeconds`) with the place in the middle of it, the hand at his right low, and turns to his way again. Once in a unit; not aboard, not while a creature is after him, not while both hands carry one thing, not where another look holds his head. By the layout that is the escape's one picture inside and no other: the picture of the escape outside stands 1.96 m aside of the way, and of every other picture the place lies further aside than a step, or the way goes by it along its line or across it (MEASURED from the layout).
- By my own recommendation (n3045, point 2: where I recommended nothing, the choice nearest the approved picture of my part): the lead's notes name no look back. He never stands still for it (n3030, point 1, is said of a heavy stone; I hold it here too: the water rises behind him).
- MEASURED, my own tree with `main` as of 1:06 AM MT (the tools' batch 78 in it): the picture's line stands in the middle third of his frame at 92 ticks on end, 35,926 to 36,017 (1.53 s; the shortest look is 1.1 s); his feet are 0.06 m from where it was taken at the nearest and go 0.67 m a second at the least in that run; both his hands stand far under his frame at every thirtieth tick from 35,870 to 36,050. On my own tree before the merge he was turned to his way again at tick 36,093 (z -13.83; the door stands at -13); not measured again on this take.
- The test (`src/perform/whole.test.ts`: `backWatch`, `backRuns`, `backFaults`, "looks back into the hall as it comes down…"): for each picture owed a look back, the longest run of ticks with its line in the middle third of his frame, in which his feet come within a step of its place, lasts a shortest look at least, and his feet never stand in it. Two broken copies of the take's record fail, each by its own line: his head left on his way ("not a shortest look"), and his feet stilled ("he stands still for his look back").
- A slip of mine, mended before this commit: the first run of that test was red, and rightly. `backShotsOf` named every picture of a unit that the way does not go by along its line, also those far from the way (the landing's, the causeway's, the gate's, the escape's outside); the take was right only because `backLookTick` asked again for nearness and direction as he walked. `backShotsOf` now asks both of the layout itself, and the test and the take read the same list.
- The take: 40,090 ticks (668.17 s), sha256 `55799477`, inputs `1253dba3`; 0 set-backs, 77 of 77 acts, 497 cues; the first input that moves: index 1,006. The length is that of the tools' batch 78, which came onto `main` at this merge (before, on my own tree without it: 40,064); the look back itself changes no length, he does not slow. One LOW line each to `walk_builder` and `hands_builder`, 1:09 AM MT: 40,090 ticks.
- Ran, my own tree: `npx tsc --noEmit` clean; `npm run perform -- --take whole` exit 0 (above); `npx vitest run src/perform`, alone, 1:17:55 to 1:23:18 AM MT, Dec 7: **2 of 2 files, 117 passed** (116 and the new one). The four have NOT run on this head as this is written.
- Seen beside picture 13, unmarked (batch 78, tick 35,990; `out/look/perform-escape-look-back-into-the-hall-on-batch-78-tick-35990-take-55799477.jpg`), and beside his old look ahead at the same tick: the hall behind him, water bursting from both walls, the roots hanging from the roof, the light at the far end. Nearer the picture than the dark passage ahead; kept. Still wrong beside the picture: the far end is one flat white glare where the picture has the lit breach and the great round stone rolling; no stone is in the air; the water from the walls is drawn as thin streaks and not as breaking brown masses; the floor and its water are lost in the same glare; the roof's beams fill the upper half of his frame, where the picture, taken from 1.38 m lower, has roots there; a dark spiked shape stands at the lower left that is none of his hands (MEASURED: both far under the frame) and that I cannot name: UNKNOWN, the hall's. The glare, the stones and the water are the world's and the scenes'; that his eyes are 1.38 m over the camera is his height, wading.
- UNKNOWN: whether the turn reads well in motion. His view turns at up to about 180 to 207 degrees a second at its fastest (MEASURED on my own tree before the merge); no test of mine objects.
- To take it back: the commit of the code (`ab661eb2`), and the commit of its mend, its test and this text.

## The disc carried low with a hand's breadth of room: `performer.build.carryLowerM` set once to 0.35 m (ask A, choice (c); notes n3044, Ask B, and n3045, point 2; written 1:35 AM MT, Dec 7, 2026)

- What stood: 0.26 m, the smallest value at which no point of the disc, as the hands draw it, stood in his frame at a level look. MEASURED on the tools' batch 77 it left 0.011 m of room: the disc of addendum 016 could rise a centimetre before its rim entered his frame. A change of the hands' pose by a centimetre would have put the rim back into his looks.
- My ask A, choice (c): set once, after addendum 016 is in a batch, to the smallest value with 0.10 m of room. Addendum 016 is in the tools' batches 77 to 79 and on `main`. I go by my own recommendation (n3045, point 2). The key is mine by the lead's ruling (n3044, Ask B); only its value changes, no other line of `config/showcase.json`.
- MEASURED on the tools' batch 79 (`743bb17a`) with this head's `src/perform`, in the scratch tree that is never pushed, at every tick both hands carry the disc and his look is no lower than 8.3 degrees under level (1,555 ticks), the rise counted in steps of 0.01 m until a point of the drawn rim enters his frame: 0.26 m: 0.02; 0.33 m: 0.09; 0.34 m: 0.10; 0.35 m: 0.11 (tick 11,155). At 0.34 m the rim enters within the tenth centimetre, at 0.35 m only beyond it: 0.35 m is the smallest value, in whole centimetres, with 0.10 m of room.
- The test's own line, my own tree (`main` with the tools' batch 78 in it), at 0.35 m: "both hands carry a thing at 2480 ticks; … the thing as it is drawn could rise 0.110 m (by steps of 0.011 m; tick 11155) before a point of it entered his frame" (at 0.26 m: 0.011 m). The two measures agree: the room at 0.35 m lies between 0.10 and 0.11 m.
- The take, my own tree: 40,090 ticks (668.17 s; the same count as before), sha256 `edb7b3f0`, inputs `052ea84c` (before: `55799477`, inputs `1253dba3`); 0 set-backs, 77 of 77 acts, 497 cues; the first input that moves: index 1,006 as before (the hands alone change, while they carry). The length holds, so no line went to `walk_builder` and `hands_builder`.
- Ran, my own tree: `npx tsc --noEmit` clean; `npm run perform -- --take whole` exit 0; `npx vitest run src/perform`, alone, 1:29:11 to 1:34:28 AM MT, Dec 7: **2 of 2 files, 117 passed**. The four have NOT run on this head as this is written; they run next, alone, with one worker, on the tools' batch 79.
- Not seen in a still yet: the look at these ticks was out of his frame before and is further out now; a still of the carry on the newest batch follows with the next stills.
- To take it back: this one commit (the value back to 0.26).

## Four more of his looks held beside their approved pictures on the tools' batch 78, and what is still wrong in each (note n3030, A; n3045, point 1; written 1:37 AM MT, Dec 7, 2026)

Each built frame lies under `out/look/`, unmarked; I held each beside its picture, side by side. The frames of the gate, the heart and the idol are of take `97d2b607` (`0dc26d47` on batch 78), the hall of roots of take `7d8d6ecc` (`4d3d7b10`).

- The gate, his walking look at the door from the causeway, 12.5 m before it, where picture 05 was taken (tick 10,345; `perform-gate-walking-look-at-the-door-from-the-causeway-on-batch-78-tick-10345-take-97d2b607.jpg`): the stepped temple with the great tree on it and the round door in the middle, the paved way to it, a great stone head at each side in front. Still wrong beside picture 05: the door is an eighth of his frame wide where the picture's is a quarter, so the picture's subject, the carved ring with its empty socket, is small and far; the two heads fill the lower corners, where the picture has none; the door is a plain pale disc without the carved ring. The first is the capture's 70 degrees against the picture's narrower field from the same place (the config's, not changed); the heads and the door are the gate scene's. Mine to try next: his breath stands 4.0 m before the door, and from there the door should fill about a quarter of his frame, as in the picture (reckoned from the two distances, not measured): a still of that look, and the hands low in it, with the next stills.
- The hall of roots, his look where picture 07 looks, standing on its stop (tick 18,540; `perform-roots-look-where-the-picture-looks-on-batch-78-tick-18540-take-7d8d6ecc.jpg`): both walls, the roots hanging from the roof at both sides, a shaft of light from the upper right, the paving; no hand. Still wrong beside picture 07: the far end of the hall is one flat white glare, where the picture has the lit breach, fallen blocks and dust in the rays; the roots are flat brown ribbons without lit edges; no root lies over the floor. All of it the world's and the shapes'; of mine I see nothing to mend in this frame.
- The heart, his first look from inside the doorway (tick 30,542; `perform-heart-first-look-on-batch-78-tick-30542-take-97d2b607.jpg`): the tree, the round wall, the fallen stone with the spiral at the left, ferns, rays of light, a stack of the door's stones down the right edge. Still wrong beside picture 12: **the blade of the carried tool stands up from the lower edge to nearly a quarter of the frame's height, right of the middle: more than a tip, and mine** (n3030, point 3); the tree stands a little left of the middle; the plinth, the idol on it and the pool before it are not to be seen (the scene's: ferns and the fallen stone stand before them; no pool). The stones at the right edge I named as a fault in my report of 12:53 AM MT; held beside the picture again, the picture has such a stack at its left edge and a rooted post at its right, so that is no fault. Next of mine: the blade out of this look (measured tick by tick first, when the four has ended).
- The idol, from his stand before it (tick 33,271; `perform-heart-at-the-idol-on-batch-78-tick-33271-take-97d2b607.jpg`): the trunk from close, the idol's head at the top of the middle, flat grey shapes with orange lines lying over the middle of the frame, a flower at the right. Still wrong beside picture 12b: the flat grey and orange shapes hide the idol's body, where the picture has it whole, curled in grey-green stone under one mossy root in warm light; only the idol's head shows, at the top of the frame. The shapes are the heart scene's or the shapes' (not mine, n2630; ask H waits on them). Mine: his look goes down past the idol; it stands 0.36 m over the picture's camera (ask H).

The four have NOT run on these lines (text and four looks alone; no code): the four on `829ef0c1` was running on the tools' batch 79 as this was written.

## The four on `829ef0c1` (the look back in the escape, and the disc's room) on the tools' batch 79, one worker, alone (Dec 7, 2026)

- Started 1:35:40 AM MT in the scratch tree that is never pushed: the tools' batch 79 (`743bb17a`) with `829ef0c1`'s `src/perform` and its lines of `performer.build` (scratch head `d4f7a0d2`). `npm ci` exit 0; `npx tsc --noEmit` clean; the build exit 0; the take before the tests `edb7b3f0`, the same as on my own tree. The tests began at 1:36:41 AM MT with one worker (`tests/hands/reading.test.mjs` left out, as always). Nothing runs beside it.
- 1:54 AM MT: running; no test has failed so far; the kernel has killed nothing (MEASURED: its log holds no new line; 6,373 MB of memory free).
- 2:12 AM MT: running; 48 files have passed and none has failed; the kernel has killed nothing. My disk fell to 1,966 MB free at 2:11 AM MT (under 2 GB; n3030, F): I cleared scratch of my own that the four does not use (old pages of stills, one old working tree; nothing of the repo): 3,985 MB free after it.
- 2:31 AM MT: running; 193 files have passed and none has failed; the kernel has killed nothing; 3,668 MB of disk free.
- **Ended 2:39:31 AM MT: GREEN.** By these lines: `npx vitest run` (one worker; without `tests/hands/reading.test.mjs`) exit 0, ended 2:37:50 AM MT: **245 of 245 files passed; 2,631 tests passed, 1 expected fail, 2 skipped, of 2,634**; `npm run determinism` exit 0; `npm run perform -- --take whole` exit 0: 40,090 ticks, take `edb7b3f0`, inputs `052ea84c`, the same as before the tests and as on my own tree. `src/perform/whole.test.ts` 103 passed, `src/perform/perform.test.ts` 14 passed. The kernel killed nothing (MEASURED: no new line in its log). The log is kept aside, not in git. The tools' batch 80 (`13c4e135`) came while it ran; it has not run there.
- A correction of my own line above (the heart, tick 30,542): that frame is of him WALKING in, 0.4 m before the place picture 12 was taken from, his look 7 degrees down on his way; it is not his look at the heart. MEASURED after the four, on the tools' batch 79 (take `edb7b3f0`), every twentieth tick: the tip of the blade stands at the lower edge of his frame while he walks in (ticks 30,400 to 30,640, at most 0.06 of the frame's height by the tool's own box); he stops at tick 30,660, 0.7 m past the picture's place, and from there, his look level, **no point of the blade is in his frame** (30,660 to 30,900). So the blade at his first look at the heart is no fault of the look; I named it wrongly from a tick I chose badly. A still of the look itself follows.

## His looks held beside their approved pictures on the tools' batch 79 (take `edb7b3f0`), and what is still wrong in each

Made in a scratch tree (the tools' batch 79 with the head's `src/perform`), one at a time and alone, from 2:42 AM MT, Dec 7. Each frame was held beside its approved picture, unmarked. MEASURED where a number stands.

- **The heart, his first look as he stands** (tick 30,760; `out/look/perform-heart-first-look-standing-on-batch-79-tick-30760-take-edb7b3f0.jpg`; picture 12). It shows the tree at the middle, the fallen stone with the spiral at the lower left, ferns, a white flower, the wall behind and the rays. Neither hand nor the blade is in it (as measured above). Still wrong: the rays are thick pale bars across the whole frame and hide the altar and the idol at the tree's foot, which the picture shows clearly in thin light; the wall behind is pale flat slabs with no carved spirals; the sky is a flat white. Those are the heart's scene's and the light's, not mine (n2630). Of mine, UNKNOWN: whether his stop 0.7 m past the picture's place hides the pool before the altar; the fallen stone stands nearer and larger than in the picture.

## In the fight he looks the spider in the eyes as it comes, and his head goes up with it as it rears before the lantern (Dec 7, 2026)

By the lead's notes of 10:07 and 10:12 PM MT, Dec 6 ("the part furthest from its approved picture first"). MEASURED where a number stands.

- What was wrong, held beside the picture of the spider (the tools' batch 79, take `edb7b3f0`, tick 21,480, the first rear; `out/look/perform-fight-first-rear-old-look-on-batch-79-tick-21480-take-edb7b3f0.jpg`): the floor filled the lower two thirds of his frame, both hands, the lantern and the blade stood large in it, and the spider stood in the upper third with its back cut by the frame's upper edge. The picture has the reared spider whole at the middle and the hall behind it. MEASURED on that take, every tick: as it came after him (375 ticks) his look lay 36 degrees down, on the floor between him and it, its eyes 0.23 to 0.27 of the half frame over the middle; at the last tick of each of its four rears before the lantern its eyes stood at 0.93 to 0.96: at the frame's upper edge, its raised legs over it.
- Why: his look lay midway between its eyes and where a strike would bring them (the lead's note of Dec 3, 10:04 AM MT: its body and its eyes in his view before it strikes and through the strike), at every action of the spider alike. No strike comes of a rear before the lantern: it shrinks from the light, he steps back, and it strikes from there.
- The cut list's own line of that picture (`cut/CUES.md`, moment 6, shot m6.4): "there it rears, and the head goes up with it."
- Mended (`src/perform/whole.ts`, `afterHim`): (1) at every action but the rear and the strike he looks it in the eyes as they stand; where a strike from there would end lower than half way from the middle of his frame to its lower edge, as much lower as keeps it there. (2) Where the table stands where it rears and the lantern is going up in the hand at his left, his look goes up to its eyes as they will stand reared, by as much as the lantern is up; until it rears its eyes as they stand are kept no lower than half way to the frame's lower edge. (3) Once it shrinks or strikes, the old look: through a strike nothing is changed.
- MEASURED after, on my own tree, every tick: as it comes after him his look lies 31 degrees down and its eyes stand within 0.14 of the middle at all 375 ticks; at the last tick of the four rears before the lantern its eyes stand at 0.57, 0.46, 0.43 and 0.45 of the half frame over the middle, his look 12 to 15 degrees down (before: 22 degrees). As it shrinks its eyes fall to 0.75 under the middle at the lowest, inside the frame. The four strikes: its body and its eyes in his frame at every tick, as before (the test of them is unchanged and green).
- The take keeps its length: 40,090 ticks; the fight's acts fall on the same ticks. No line to the walk or the hands was owed (n3040: only where the length changes).
- The test (`src/perform/whole.test.ts`, 'looks the spider in the eyes as it comes after him, and his head goes up with it as it rears before the lantern ...'; the sum in `src/perform/view.ts`, `fightLookFaults`): at the last tick of each rear that ends in its shrinking from the light its eyes stand in his frame with a quarter of the half frame free about them; at most of the ticks of its coming they stand within half of the middle third of his frame's height. Two broken copies of the record fail, each by its own line: a rear at whose end its eyes stand at the upper edge; a coming at half of whose ticks they stand off the middle. The old look fails both by measure (0.93 to 0.96; 82 of 375 ticks).
- What it does not mend, said plainly: a rear before the lantern lasts 0.3 to 0.4 s before the spider shrinks, and he stands 2.5 m from it; the reared spider whole in his frame with the hall behind it, as the picture has it, is at most a third of a second, and its raised legs are UNKNOWN to be in the frame until a still shows them. Its distance and the length of its rear are the creature's and the table's, not mine (n2630).
- TWO LINES, named (rule 8): n3030, point 3 ("At a look that stands for an approved picture's view, hands and what they carry rest low; at most a tip shows at the frame's lower edge") and n2620, point 2 (the lantern's act of the fight: the hand at his left "goes up to the place of his looks, his eyes on the spider"; the spider counts the light from 1.2 m). At the rear, which is the picture's moment, the lantern stands in the left of his frame at the middle of its height. I hold to n2620 (without the light up the fight does not play); the hand at his right goes under the frame as his head goes up (MEASURED, the hand's own point: 1.5 to 2.2 half frames under the middle at the rear's end). Corrected 3:58 AM MT: the blade did NOT go out with it; the still of tick 21,492 below shows it standing up from the lower edge, and `fightLow` (below) is the mend of that.
- Run: `npx tsc --noEmit` clean; `npx vitest run src/perform`, alone, on the code (`9e592473`) 3:17:39 to 3:23:04 AM MT: 2 of 2 files, 117 passed; with the new test, 3:25:53 to 3:31:12 AM MT: **2 of 2 files, 119 passed**. The test's own lines: "the spider rears before the lantern from tick 21470 for 24 ticks: at the last its eyes stand at x 0.01, y 0.57 of his frame"; from 21,753: 0.46; from 22,031: 0.43; from 22,309: 0.45; "as the spider comes after him its eyes stand at the middle of his frame's height at 375 of 375 ticks". The four has NOT run on it yet; a look of the new frame at the rear's end follows.
- The new look, held beside the picture of the spider (the tools' batch 81, `d6cd23ea`, with `bffcc383`'s `src/perform`; take `fa231383`; made 3:33 to 3:48 AM MT, alone, one at a time):
  - The end of the first rear (tick 21,492; `out/look/perform-fight-first-rear-head-up-on-batch-81-tick-21492-take-fa231383.jpg`): the reared spider stands at the middle of his frame, its fangs at the middle, both raised legs inside the frame, the hall and its light behind it. Nearer the picture than anything this folder had of the fight. Still wrong: the lantern fills the lower left quarter of the frame (the lantern's act, n2620: the two lines named above); **the blade stood up from the lower edge at the right, more than a tip** (mine: mended in the next point); it stands so near that its hind legs pass the frame's sides, where the picture has it whole with room about it (its distance: the creature's and the table's); the hall behind is a pale glare with flat hangings (the world's).
  - As it comes after him (tick 21,300; `out/look/perform-fight-spider-comes-on-batch-81-tick-21300-take-fa231383.jpg`): the spider whole in his frame, its eyes at the middle. Still wrong: a pale haze lies over the whole frame and the spider is washed grey by it (the hall's light: the world's and the scene's); both hands, the lantern and the blade stand large in the lower corners (he goes backward with the blade ready; UNKNOWN whether the lead wants them lower there: n3030, point 3, speaks of a look that stands for a picture's view, and that is the rear).
- **The blade out of the rear's frame** (`afde27e2`; `src/perform/whole.ts`, `fightLow`): for as long as the lantern is held up to the spider (the lantern's act of the fight) the hand at his right rests low and the blade hangs with it, by the lowering that reading uses (`lowTick`, `performer.build.readCarryLowerM`); it comes up again as the lantern starts down, eased. MEASURED on my own tree (take `b7591b7c`, 40,090 ticks, the fight's acts on the same ticks), every sixth tick: of 225 points of the blade none is in his frame from tick 21,486 to 21,516 (the rear's end and the shrinking); before the lowering the still above has the blade standing up from the lower edge at the right, more than a tip, at tick 21,492 (how many points stood in the frame before the mend is not kept in a log: UNKNOWN). The lantern stays whole in the frame (the act asks it).
- Tests of this folder on `afde27e2`'s code (`npx vitest run src/perform`, alone, 3:51:06 to 3:56:25 AM MT): 2 files, 119 passed, 0 failed (MEASURED). The four has not run on this code yet; it runs next, one worker, on the tools' newest batch. No still of the rear with the blade lowered yet (UNKNOWN how it looks; it follows the four).

## In his look back in the escape he looks at what the picture looks at, not along its line laid through his eyes (Dec 7, 2026)

By the lead's notes of 10:07 and 10:12 PM MT, Dec 6. MEASURED where a number stands.

- What was wrong, held beside the picture of the escape inside (the tools' batch 78, tick 35,990; the report of 2:55 AM MT, p1): the roof's beams filled the upper half of his frame and no floor stood in it, where the picture has the hall's far end at its middle and the floor with the water over its lower quarter.
- Why: the picture's camera stands 0.28 m over the floor and looks 14.3 degrees up (`world/layout.json`, read by code); his look lay along that same line, laid through his eyes 1.65 m over the floor: 14 degrees up from there is the roof.
- Mended (`src/perform/whole.ts`, `backShotsOf`, `backLookTick`, `lineEndIn`): he looks at where the picture's line of sight ends in its own area, as his look in the hall of roots does for the picture of that hall (`ownSightOf`; the reading of the line's end is now one function for both, unchanged in what it gives). Where a picture's line has no such end, the old look.
- MEASURED after, on my own tree (take `812cac7c`, 40,090 ticks: the length is unchanged): his look lies 8.1 to 8.7 degrees up through the look back (ticks 35,900 to 36,000, every twentieth; before: 14); what the picture looks at stands in the middle third of his frame for 90 ticks on end (35,927 to 36,016, 1.50 s; before, by the old measure of the line: 92 ticks); his feet 0.06 m from where it was taken at the nearest; he goes 0.67 m a second at the least: he never stands.
- The test (`src/perform/whole.test.ts`, 'looks back into the hall as it comes down ...') now measures what the picture looks at in the middle third of his frame, not the line laid through his eyes; its two broken copies fail as before, each by its own line.
- Run: `npx tsc --noEmit` clean; `npx vitest run src/perform`, alone, 4:05:30 to 4:10:50 AM MT: **2 of 2 files, 119 passed**. The four has NOT run on it. No still of the new look yet: whether it is nearer the picture is UNKNOWN until one is held beside it; it follows at once.
- The still, held beside the picture (the tools' batch 81, `89869e67`, with `897686ea`'s `src/perform`; take `812cac7c`, tick 35,990; made 4:13 to 4:24 AM MT, alone; `out/look/perform-escape-look-back-at-the-line-end-on-batch-81-tick-35990-take-812cac7c.jpg`): the roof's beams now fill the upper quarter of his frame, not its upper half; the lit far end of the hall stands at the middle, the hanging roots across it; a strip of the floor shows at the lower edge. Nearer the picture than the old look; kept. Still wrong: the far end is one flat white glare, where the picture has the lit breach and the great round stone (the world's and the scene's); no stone is in the air (they fell 15 s before, by the scene's clock); the water from the walls is thin pale dashes, not breaking brown masses; the floor is a strip, where the picture has it over the lower quarter with the water racing on it (his eyes stand 1.4 m over the picture's camera); a dark hairy shape stands at the lower left, larger than before (none of his hands, MEASURED before; the fallen spider is the likeliest, UNKNOWN until measured).
- A four on `1125048a` on the tools' batch 81 was started at 3:57 AM MT and stopped by me (its tests ended 4:04 AM MT), so that this mend comes under the same four: no red and no green of it.
