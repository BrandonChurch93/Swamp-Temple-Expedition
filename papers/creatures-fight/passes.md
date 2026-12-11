# creatures_builder: n3780 task 2, the creatures' moments by node

Branch `agent/creatures-fight`, head `71c9113bc5faf66bf0649f3d68314712d5798228` (pushed): on top of the hand-in for n3808 (`43679153e`, on main as batch 44) come `70ea270d2` (the cases below; tests only), `96cf7fb8c` (merge of main `51ec709a4`) and `71c9113bc` (merge of main's head `16818412d`), both `--no-ff`. No line of the code is changed by `70ea270d2`; the performer's whole take is not moved by it.

## The question

"By node: at each of the alligator's and the spider's moments in the walk, can a [walker] pass by the inputs the table gives, and does a miss set back to the right place."

## The answer, MEASURED

| moment | passes by the table's inputs | a miss |
|---|---|---|
| the alligator's beats (every beat the table has for it, read by code) | yes: the performer's whole take comes to the state of each, goes on from each to the table's last state, and no set-back falls in the take (`passes-take.part.ts`, "Moments") | there is none to miss: the alligator asks nothing of the walker and has no set-back of its own (existing cases: `alligator.test.ts` "is never fought, touches nobody and stops nobody"; `alligator-gives-way.test.ts` "Second": the same inputs move the walker the same way with the alligator left out) |
| the spider, from the cut webs to its fall | yes: he backs, steps back from each rear, hits as it stands off; every one of those rows is told, no set-back, the table comes to `roots.fallen`, and he walks on to the state after it (`passes.test.ts`, "Passes"); the whole take too ("Moments") | at the rear, he does not step back: struck, the table goes to `roots.cutWebs`, the event carries the set-back row's point, he stands within 0.05 m of it, the spider is up in its webs again, and from there he passes ("Rear"). In the opening, he steps in and then neither hits nor steps back: the same row, the same point ("Opening") |

## What I found on the way and did not change

1. A walker who steps back from the first rear and then stays where his step back left him is out of the strike's reach. MEASURED by a probe on the world as built: he stands 3.235 m from its body, `strikeReachM` is 2.8 m; in a run of 6,000 ticks (100 s) there was no set-back, the table stayed in `roots.opening`, and the spider began 20 rears, 21 strikes and 21 stand-offs, each strike short of him. He is not stopped (he can step in and hit), and he is not put back either. I name it; I changed nothing.
2. A miss in the crossing (a fall off the broken end) is asked by the crossing's own system (`src/scenes/crossing/system.ts` line 46), not by a creature. It is outside my label; I wrote no case for it.

## Each case red once on a broken copy

Inside the cases: "Passes" with a set-back put into the run, and with the run cut before the last hit; "Rear" and "Opening" with him set down 1 m off the point, and with the table left where it was; "Moments" without the state of the alligator's first beat, cut off in the state of the spider's first beat, and with one set-back.

## Proof

- `hand-in-passes-log.txt`, at `71c9113bc`: `node tools/parts.mjs --check` RC 0; `npx tsc --noEmit -p .` RC 0; `npx vitest run` of `passes.test.ts`, `whole-take.test.ts`, `spider-person.test.ts`, `spider.test.ts`: 4 files, 63 cases, RC 0.
- `full-5-log.txt`, at `96cf7fb8c` (one merge of main before the head; that merge brought `kit/PROGRESS.md`, `src/capture/desktop.ts` and `tests/core/desktop-focus.test.ts`): parts check RC 0, tsc RC 0, the full suite `npx vitest run tests/creatures src/creatures`: 20 files, 159 cases, RC 0.
- `parts/PARTS.json` is not moved by the cases.

## The alligator on a page, as a person meets it (n3830)

The built site of `71c9113bc`, workspace Chromium shell, headless, desktop device, stepped clock, keys alone (W, S, A, D; the view is not turned). Nothing judged by eye, no picture opened. Script `page-gator.mjs.txt`, the points it steers by are the layout's paths, read by code (`gator-points.json.txt`). All MEASURED:

| run | file | RC | set-backs | refused | the table comes to | the alligator |
|---|---|---|---|---|---|---|
| the landing: he stands in the boat 20 s, then holds W | `page-gator-landing.txt` | 0 | 0 | 0 | `landing.dock` (step off at tick 1349) | its wake crosses, it goes under and comes up; never nearer than 8.6 m to his feet |
| the broken end: he stands 25 s through the pass, then goes down and across | `page-gator-stands.txt` | 0 | 0 | 0 | `causeway.flight` at tick 3120 | glides past afloat, its nose 2.17 m from his feet at the nearest, under from tick 494; gave way at no tick |
| the broken end: he goes down at once and across | `page-gator-atonce.txt` | 0 | 0 | 0 | `causeway.flight` at tick 1620 | goes under at tick 28 and gives way for 466 ticks; afloat never nearer than 11.2 m, under water 2.06 m |
| the broken end: he backs up the boardwalk 5.3 m, stands 5 s, comes back, goes down and across | `page-gator-backs.txt` | 0 | 0 | 0 | `causeway.flight` at tick 2406 | afloat never nearer than 6.3 m |

No stop for a person at any of them: in every run he came through, no key was held without him moving, and the page said nothing. A slow hand: the alligator asks nothing of a hand, so there is nothing to measure. Not run on a page: the escape's two alligators (the boat ride at the end; no set-back point's preset starts there), and the live clock (see below).

The distances are from his feet to the animal's nose on its line, by code; its body behind the nose is not in them. The node cases of `alligator-gives-way.test.ts` measure the skin.

## The page runs on the live clock, to the end (for n3808)

Both runs on the live clock were cut off by their time limit (exit 124). Standing still: tick 33 when the page was ready, tick 91 (the spider begins to wait) the last it showed before the limit of 330 s; the drop was due at tick 241. Backing to his place: tick 92 (the drop) the last it showed. The live clock goes on at well under one tick a second in this headless shell. On the live clock the outcome of the fight is UNKNOWN.
