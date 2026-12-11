# The spider's mercy, a stand-in: hand-in (creatures_builder, Dec 10, 2026)

IT BENDS TWO KIT SENTENCES AND WAITS ON ITS BRANCH FOR THE LEAD'S RULING (his YES as a stand-in, recorded 4, is in the deputy's note n3896).

- Branch `agent/creatures-mercy`, head `ec79f522b3ffd9ef1ba197d956c1034f393facf6`: the merge of main `1055f5aa5` (never rebased) into the mercy's commit `e91b0317e` (made on main `fc15b4fe5`).
- What a walker gains: one whom the spider has set back twice in a visit to the hall of roots is set back by it no more. It comes to its place and waits, holds its rear until he steps back, stands off in the opening until he hits. He still has to step back and hit; it falls only to his hits.
- The number: `creatures.spider.build.mercySetBacks` = 2 (`config/showcase.json`, read by code through `src/creatures/spider/rig.ts`; no literal of it in code).
- The performer's whole take: NOT moved (41152 ticks, the same sums; below).

## Files (7)
- `config/showcase.json` (+2: the number and its note)
- `src/creatures/config-paths.ts` (+1)
- `src/creatures/spider/rig.ts` (+10: the slot's count `backs`, the number, its check)
- `src/creatures/spider/system.ts` (+25 −8)
- `parts/PARTS.json` (3 lines: the new sum of the spider's rig, as `npm run parts` writes it; no row's word changed, nothing marked)
- `tests/creatures/spider-mercy.test.ts` (new, 5 cases, 28 s)
- `tests/creatures/spider-mercy-person.test.ts` (new, 3 cases, about 170 s)
No old case edited. The two new files stand in neither `tests/QUICK-SET.txt` nor `tests/SLOW-SET.txt` (not my files): the first is for the quick set, the second for the slow set.

## The lead's terms, each by the name of its case (all MEASURED at ec79f522b)
- (a) Until the count comes the fight is the kit's, unchanged: **Before** (`spider-mercy.test.ts`). Three walkers (stands and gives nothing; steps back, steps in, gives nothing; passes at once), each in the world as built and in a world whose number is set so the count never comes: tick for tick one run, the whole state and its events, up to and with the tick of the second set-back (for the one who passes, to the spider's fall).
- (b) The number set so it never comes gives main's fight exactly: **Never** (same file): with the number at 9007199254740991 the strike gets a walker who gives nothing at every visit, five times on end, each visit as the one before (at the rear: webs 89, drop 54, land 24, come 321, rear 90, strike 7 ticks; set-backs at 585, 1171, 1757, 2343, 2929), and the spider never gives way. Beside the case, by a scratch run (not a kept case): the same three walkers for 6000 ticks, every tick written whole and summed, on the mercy's head with the number set so and on main's own four files (1055f5aa5): the three sums are the same (`digest-mercy-head.txt`, `digest-main-files.txt`).
- (b) no old case edited; creatures' files and person.test.ts green beside it: `tests/creatures src/creatures` 24 files, 172 of 172 (164 before, 8 new); `src/walk/person.test.ts` 8 of 8.
- (c) A person at 0.5 gets past: **Slower** (`spider-mercy-person.test.ts`): walk's slower person at pace 0.5 beside the whole take: set back by the spider at his ticks 49484 (in the opening) and 52152 (at the rear), no more; `roots.fallen` at 55158, `roots.far` at 58013; ended in `roots.far`, stopped by nothing.
- (c) The fight still ends only by his hits: **Hits** (`spider-mercy.test.ts`): after the two set-backs and 3000 ticks of waiting, with no hit it has not fallen; then he steps back and hits, and it falls to as many hits as the table takes after as many set-backs in the world whose count never comes (the hit told 10 times in each).
- (d) The take's sums equal: **Sums** (`spider-mercy-person.test.ts`): the whole take in the world as built and in the world whose count never comes: 41152 ticks each, the same sum of the inputs, of the last state and of the events; no tick of it carries a count. Before and after, by a scratch run (`sums-before.txt` on main fc15b4fe5, `sums-after.txt` with the mercy on it): ticks 41152 and 41152; inputs `8d7cc759…1f81508` both; last state `f3ce6008…a3e9f9e` both; events `fb33cafa…36c3fa71` both; the take as written `04e45ef8…cb45ea21` both.
- Two set-backs, then none in that visit: **Count** (at the rear: set-backs at 585 and 1171, then 3000 ticks with none and no strike that would get him; out of the opening: 798 and 1597, then 3000 with none).
- A new visit counts anew; the usual person: **Anew** (a state made anew at the cut webs carries no count; the same walker is set back twice again; one who passes at once carries no count at any tick) and **Usual** (walk's person beside the whole take: fells the spider at 23545, 13 hit rows told, set-backs 0, ticks with a count 0).
- Within one run no walker leaves the fight and comes to the webs anew: every set-back in the fight's states puts him at the cut webs and counts (my measure of 8:51 PM for the log that reaches into the hall, `mercy/back-probe-1.txt`; not run again on this head). A visit begins where a state is made.

## Checks at ec79f522b (raw log `hand-mercy.txt`: WHO, WHEN, HEAD, COMMAND, RC)
- `npx tsc --noEmit -p .` RC 0
- `node tools/parts.mjs --check` RC 0 ("The register on disk reads as the lists give it.")
- `npx vitest run tests/creatures src/creatures` RC 0: 24 files, 172 of 172, 314 s
- `npx vitest run src/walk/person.test.ts` RC 0: 8 of 8

## Each case red once on a broken copy, by hand
- The number at 99 in the config (the spider's alone): Before, Never, Count, Anew red (`red-number-hall.txt`); Slower red: he never comes to `roots.fallen` (`red-number-slower.txt`); Hits red (`red-hits.txt`).
- A slot that carries a count from the start: Usual and Sums red (`red-count-persons.txt`).
Each case also holds a broken check of its own inside it.

## (e) The words for the Decisions line
Dec 10, 2026, 9:13 PM MT (the lead's YES as a stand-in, recorded 4; built by `creatures_builder` on `agent/creatures-mercy`): the spider's mercy. After `creatures.spider.build.mercySetBacks` (2) set-backs in one visit to the hall of roots the spider gives way: it comes to its place and waits, it holds its rear until the walker steps back, it stands off in the opening until he hits, and it sets nobody back. The step back and the hits are still his, and it falls only to his hits. Until the count comes the fight is the kit's, unchanged; a walker who is never set back carries no count; the performer's whole take is not moved. It bends two kit sentences for a walker set back that often. `kit/02-SUBJECT.md` line 106: "A log, the spider or the rising water gets the walker." From the count on the spider gets him no more. `kit/07-QUALITY-BAR.md` line 294: "The spider rears before each strike." From the count on it rears and holds the rear; the one strike after it is the table's, at his step back, and goes past. Why: a slower person must pass (the deputy's note n3845). Cases: `tests/creatures/spider-mercy.test.ts`, `tests/creatures/spider-mercy-person.test.ts`.

## Named, not settled
- UNKNOWN: a person at pace 0.25, and one who is slow only where the take stands: not run on this head.
- STATED: main moves again about 10:00 PM (n3909); the head here holds main 1055f5aa5.
