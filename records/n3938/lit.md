# The murals lit: a mark in the hall's slot and the order of the rings in words (note n3938)

A STAND-IN, named as one. Nothing here is called built or finished. Written Dec 10, 2026, 11:26 PM MT by far.

Branch `agent/scenes-far-lit`, head `8ea1c672f38cc23f77bfc72326e94a49c5d21fd9`: the change `bd9f4f83d` on main
`84ce1ac3f`, with main `7ad04d124` merged in. Three files alone: `src/scenes/roots/system.ts`,
`src/scenes/roots/draw.ts`, the new `src/scenes/roots/lit.test.ts`. No old case edited; no config, layout or list
changed.

## What a person gains

- MEASURED (lit.test.ts, 7 cases): from the tick the lantern meets the murals in `roots.murals` the hall's slot
  keeps `lit: true`; kept at the next ticks, on the way on, through a set-back of the hall; a state made past the
  murals by the outline's way has it; one who walks on without lighting has none.
- MEASURED: with the mark the hall hands one line of words, id `roots.murals.order`:
  "1 under the surface, 2 right wall far, 3 back wall right, 4 back wall left"
  (from `muralPaint().signs`: turn and the ring's name without "Ring", the brackets and "head").
- MEASURED: the line's middle at [2.182, 2.063, -16.413], 1.500 m from his eyes at the path's stop [0.8, 0, -16];
  a capital 0.035 m high, 21.3 px at 1,280 by 720; the line 1.648 m long of the 2.101 m the view is wide there
  (1,004 px of 1,280). Seen from the stop no part of it stands in a thing that still stands or behind the murals'
  face (41 points of the line read by code).
- MEASURED: it goes down with the hall (`sink.downM`).
- UNKNOWN: how it reads to the eye; nothing was drawn on a page, no picture made or opened.
- STATED: the engine turns words to the walker and tests their depth (src/core/words.ts), so seen from far along
  the hall an end of the line may stand in the wall or the pier. From the stop it is whole.

## Red first

- `red1`: 6 of 7 red on main 84ce1ac3f before the two files changed (RC 1).
- `red2`: the added sentence "no letter in stone" red on the first place of the line (the last 4 of 41 points in
  "Square pier, right 1"); the aim moved to the stretch of the murals no pier stands before, a quarter over their
  middle: `green3` RC 0.

## Runs on the head 8ea1c672f (raw logs beside this file)

- `hand1`: roots' three files, logrun reach, walk, readings, hands, method, tests/scenes/checks and checks-parts:
  10 files, 89 cases, RC 0.
- `hand1-tsc`: RC 0.
- `hand1-parts`: `node tools/parts.mjs --check` RC 1, the one line "The register on disk does NOT read as the
  lists give it". `main-parts` on main 7ad04d124: RC 0. The two prints differ in nothing else but the count of
  tracked files (419, 420). Cause, MEASURED: parts/PARTS.json keeps the sha256 of `src/scenes/roots/draw.ts`
  57 times (main's sum f1916cf0...), and the file changed (new sum f02d7af2...). No verdict of the hash term
  moves. The register is not mine to carry: `npm run parts` at the landing rewrites those 57 sums.

## The take's kept sums

- MEASURED: six of six the same, byte for byte, main 7ad04d124 (`lit-before2`) against the head (`lit-after2`):
  ticks 41,152, 77 acts of 77, inputs, events, the escape's slot at every tick, the walker at every tick, the
  last state.
- MEASURED (`take1`): the performer's whole take never lights the murals. It walks on from `roots.murals` at tick
  19,664 (`roots.murals:walk`); the mark never comes in it and its last state's roots slot has none. So the take
  shows no line. Whether the take should light them is not mine.

## The page's own test (the lead's rule of 11:12 PM, note n3955)

The change touches what the page loads (roots' system and drawing). tests/core/page.test.mjs was not run here.
UNKNOWN whether this machine runs it whole: it has never run here; the reading test's page does run here in a
browser (13 runs, RC 0).

## Lines outside my files

- parts/PARTS.json: the 57 sums of draw.ts (`npm run parts`).
- tests/QUICK-SET.txt: `src/scenes/roots/lit.test.ts` (under 1 s).

## n3920 probes

The probes of the held case and of n3932 lie in `records/n3920`.
