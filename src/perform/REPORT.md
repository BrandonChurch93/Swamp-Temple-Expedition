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
