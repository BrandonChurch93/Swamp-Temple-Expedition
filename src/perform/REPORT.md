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

| from tick | state | ticks of the raise | lantern's middle in the lower left of his view | where in the frame at its height | across the line of his look | hand turned from level, most |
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

- `raises the lantern into the lower left of his view where he stops to look`: which ticks are a raise is the performer's own share; where the lantern's block stands in the frame drawn from his head, whether it lies across the line of his look, and the turn of the holding hand from level are measured from the state at each of those ticks.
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
  - at a look near level (the side room, the second mural) the lantern's foot comes inside the frame only with the hand at the frame's top edge; at a look 26 degrees down (the hall) it comes inside with the hand low, and does now.
- Times (point 6), MEASURED:
  - the whole take, played in one process: 79 s where it took 99 s; `npm run perform -- --take whole`: 80 s.
  - `src/perform/whole.test.ts`: run beside `perform.test.ts` and nothing else, 337 s of tests after a kept take of about 85 s (the two files together 437 s by the clock; 442 s on the head before these two mends); inside the run of all the tests, 490 s. walk_builder counted 394 s; how it was counted is UNKNOWN to me, so I claim no gain for the file. Its longest: the two broken copies of the glance at the alligators 74 s and 73 s, the same take byte for byte 68 s, the broken copy of the pool 40 s, that of the lantern 23 to 28 s.
  - `src/perform/perform.test.ts`: 14 s of tests beside the other file; 18 s inside the run of all the tests.
- The profile before the mend (MEASURED): his tick 89% of the run; of it the walk's own step 51.5% (the spider 22%, the hands' settling 14%: other folders'), the performer's `carriedIn` -> `gapAt` 15.5%, the check of the skins each tick 10.4% (the creatures' code), `movingOf` read again and again about 6%. `lookAt` itself is small; its time is the wait inside it. UNKNOWN: the shares after the mend (no second profile was taken).

### The pictures (copies in `out/work/perform/send/mail-n2590/`, git-ignored; each built frame beside its approved picture, unmarked)

1. `pair-heart-first-sight-tick-30182-take-350ba372-beside-approved-S12.png`
   - Seen: the grey trunk and crown of the stand-in tree fill the view; a fist and the rim of the lantern's top in the bottom left corner.
   - Gaps: (1) his look goes 42 degrees up at the crown, where the picture looks level at the trunk with the idol in its roots; (2) the tree and the chamber are grey stand-ins on black: no walls, no shafts of light, no idol; (3) a fist stands in the corner where the picture has no hand, and it is near (0.40 m: the arm's bound at this look).
   - Next: the first sight as the picture has it: his look at the foot of the tree and the idol first, then up.
2. `pair-hall-murals-tick-16410-take-350ba372-beside-approved-S07.png`
   - Seen: the lantern whole in the lower left, lit, its foot inside the frame, the fist over it and the forearm coming up from the lower left; the wall's blocks, the floor with leaves and the hanging roots; the tool in the right hand at the lower right.
   - Gaps: (1) his look rests on the foot of a plain pillar, 26 degrees down, where the picture looks level down the long hall to the webs; (2) the lantern is still about a quarter of the frame's width and half its height (at the arm's full reach), where the picture shows only its orange light on the near wall; (3) no warm light of it lies on the wall (the look's).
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
