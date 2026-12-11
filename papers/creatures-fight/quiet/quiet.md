# The spider waits for one who still works: the mend of the red of src/walk/person.test.ts

creatures_builder, Dec 10, 2026, Mountain Time. Branch `agent/creatures-fight`, head `49bc16cc3` (the mend `57745b7df`, main `d32d85f7c` merged in).

## What was red (MEASURED by walk, and by me)

`src/walk/person.test.ts`, 5 of 8 on main since batch 44: the person by mouse came to 58 of 59 states and never to `roots.fallen`; set beside the take 3 times; set back twice where the take is not. My own run on main `930c193f2` with the first half of the mend only: the same 5 of 8 (`person-case-1.txt`).

## Why (MEASURED by a probe of `personFollows`, `probe.mjs.txt`)

The person by mouse cuts the webs at tick 20709; the take cuts them at tick 21291, and till then he follows the take's feet and hand at the webs. The old spider waited for him there. Two of batch 44's three mends met him:

1. The wait in the webs that ends (`probe-1-batch44.txt`): 150 ticks (`standOffTicks`) after his cut the spider dropped by itself (tick 20859), came, reared at 20938, struck at 21028; set back at 21035.
2. The spider telling the going to the rear itself (`probe-3-wait-only.txt`, the wait mended): the drop came at 20949 as he backed to the fight's distance; the spider came to him, and at the first tick in which he did not back it told `roots.cutWebs:back` itself (tick 21029), reared and struck at 21119; set back at 21126. After that, at tick 21574, the same again while the take backed up the hall slowly and he, at the keys, backed by taps (walk's measure of 8:04 PM: his longest run of still ticks there is 7).

The sweep (the third mend) is not in it. My line of 7:53 PM named the first cause alone; the second was measured after it.

## The mend (STATED: what the code now does; MEASURED: the cases below)

Both rules now run only for a walker who gives nothing. No number is new; both read `standOffTicks` and `hitSwingMps`.

- The wait in the webs runs while his blade is still. A swing (the blade as fast as `hitSwingMps`) starts it again.
- The spider that has come to a walker who stands short of his place tells the going itself only when his feet and his blade have been still for `standOffTicks`. The slot holds `quietSince` only while it stands so.

Kept of batch 44: one who stands and gives nothing is still met (the drop after the wait; the rear where he stands, now a stand-off's length after the spider has come to him); the slow sweep hits as before.

With it (`probe-4-mend.txt`): no set-back in the roots; the table goes to the rear at tick 21863 (the take's 21862); he fells the spider at tick 23545 (the take's 23546).

A note on the probes: `probe-1-batch44.txt` was run on my tree with batch 44's two files as on main and my uncommitted mercy beside them (its column `backs`; the mercy gave way to nobody in it). `probe-3` and `probe-4` were run with the mercy taken off the tree.

## Cases

- `src/walk/person.test.ts`: 8 of 8, RC 0 (`person-case-2.txt` on the tree; `hand2-person.txt` at the head `49bc16cc3`, main `d32d85f7c` merged in).
- New `tests/creatures/spider-wait.test.ts`, on the world as built: Works, Quiet, Still. Works red once with the first rule taken out (`red-wait.txt`), Quiet red once with the second taken out (`red-quiet.txt`).
- No line of an old case changed. `tests/creatures/spider-person.test.ts`, `spider.test.ts`, `passes.test.ts`: green with it.
- The whole take: `whole-take-2.txt`, 24 of 24, RC 0, on the tree of the mend before its commit; the full run at the head follows as `hand2-cases.txt`.

## Not done here

The mercy for the slower person (n3845, n3855) is not in this commit. It is kept as a patch on my side and comes after, as a hand-in of its own.
