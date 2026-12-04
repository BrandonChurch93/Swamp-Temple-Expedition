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
