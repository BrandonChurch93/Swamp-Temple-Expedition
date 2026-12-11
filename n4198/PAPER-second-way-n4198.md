# Item 12 of end list part one: the gate's second way at the round door. A paper, no run made for it.

Written 1:17 PM MT, Dec 11, 2026, by far (the agent scenes_far_builder), for the deputy's note n4198. Nothing here is called finished: his eye judges.

## Where it stands today

- ON MAIN, all three parts (MEASURED by `git merge-base --is-ancestor` against 609b3e776 and d67d85690):
  - batch 95: the door's mend, `agent/scenes-far-gap-round` 6b0963ac3 (a round near end of the steering side);
  - batch 111: the second way, `agent/scenes-far-gap-leads` d5632f015 (a solid may name the point it leads to: `MovingShape.leadsTo`);
  - batch 117: the corner's mend, `agent/scenes-far-gap-corner-mend` f753e0eb1 (the stops that lead are asked before the rest).
- The walk's and the door's files are the same bytes from f753e0eb1 to 609b3e776 (MEASURED: `git diff --stat` of src/walk/state.ts, src/walk/contract.ts, src/scenes/escape/system.ts and the four gap test files is empty); 609b3e776 to d67d85690 differ in kit/CLOCK.json and kit/PROGRESS.md alone.

## The list's figure is overtaken

"84 of 999 still stopped" was my figure of 3:16 and 3:34 AM, before the corner's mend. Since batch 117:

- 945 of 999 come through (MEASURED on 2b721360d, run cone-3, out/work/n4104/cone-3.tsv, the file's time 12:00 UTC = 5:00 AM MT, counted again from the file for this paper: 999 walks, 54 not through; STATED for 609b3e776 by the same bytes; not run again today).
- The 30 that stood at one place (2.33 m beside the gap's line, 0.74 m inside) ALL come through. The cause is found: at that corner the walker touched a wall and the steering side at once, and the wall was asked first, so the side that leads never led. src/scenes/escape/gap-corner.test.ts pins it (red 2 of 4 before the mend, green 4 of 4).
- 54 stand still: every walk at exactly 90 degrees, 27 each side. None at any other heading.

## What a visitor can and cannot do at the round door on 609b3e776

- CAN: from each of the 27 places of the sweep (0.55, 0.75 and 1.2 m inside the gap's line, 0 to 2.2 m beside it), at each of the 35 headings from -85 to +85 degrees, walk through the last gap. 945 of 945.
- CANNOT: come through while he walks exactly sideways (plus or minus 90 degrees to the way through the gap). On keys that is A or D alone while he faces the gap.

## The 54 by kind (MEASURED from cone-3.tsv)

| Kind | Walks | Where he stands |
| --- | --- | --- |
| A: -90, away from the door's side | 27 | at the side before the gap: 0.17 to 0.21 m beside the gap's line on the lines 1.2 and 0.75 m inside (22), 0.03 to 0.05 m past it on the line 0.55 m inside (5). Each on the line he started on. |
| B: +90, toward the door's side, from 1.2 and 0.75 m inside | 22 | at the far side, 2.29 to 2.33 m beside the gap's line, on the line he started on. |
| C: +90 from 0.55 m inside | 5 | he meets the door, is led to the gap's mouth and stands 0.03 to 0.05 m beside the line, 0.10 to 0.13 m inside it. Not through. |

In A and B the solid that stops him names no point (STATED, my paper out/work/mail/STATE-second-way-n4065.md, line 22: "a move along the door meets nothing that leads"); which solid of the layout it is: UNKNOWN, the new case names it.
In C the door leads him to the point it names, the gap's middle; his move has no part beyond it, so he stands at the mouth for as long as he holds that one key.

## What I would build so that a visitor is not left standing

1. NOW, no standing test line touched, nothing of walk's needed: one new test file, `src/scenes/escape/gap-sideways.test.ts`, by node alone.
   - It holds the 54 by kind, so that the count cannot grow unseen.
   - UNKNOWN today, and the point of it: from each place where the 54 come to stand (they lie outside the sweep's 27 starts), every heading from -85 to +85 degrees, and W alone on the desktop's keys, bring him through. If that is green, nobody is left there: one key frees him. If it is red, a place holds him, and I name it to the deputy at once with the red words.
   - What a visitor gains by this alone: nothing new on the page; a guard, and the answer to whether a place holds him.
2. ONLY ON THE LEAD'S RULING (it changes what a standing test proves), for kind C: the point the door's three shapes name moves from the gap's middle to a point past the gap's line, so that a walker led by the door is taken through by his own move's length. One line of mine, src/scenes/escape/system.ts line 101 (`leadsTo`).
   It would turn two standing lines red, `src/scenes/escape/gap-leads.test.ts` lines 165 and 169, word for word:
   `for (const x of sides) expect(x.leadsTo).toEqual([g[0], g[2]]);`
   `expect(gapSteer(world)?.leadsTo).toEqual([g[0], g[2]]);`
   The red words are NOT MEASURED (no run was made for this paper): they would read "expected [ x, z ] to deeply equal [ x, z ]" with the two points. The sweep and the whole take's sums would have to be run again.
3. NOT ADVISED, for kinds A and B: sides of the hall that lead too. The layout's fixed solids name no point today; it needs walk's src/walk/contract.ts and src/walk/state.ts (a fixed solid with a point), or shapes of mine laid over the layout's sides. It would turn a walker who pushes square into a side 0.2 to 2.3 m from the gap round toward the gap: that stretches kit/02-SUBJECT.md line 368 ("The walker is moved only by their own walking and by the set-back") further than the door's own leading does. The simplest thing that plays is to leave it: he stands at a side as at any side of the world, and W frees him (if case 1 is green).

## Files and whose they are

| File | Whose | In which step |
| --- | --- | --- |
| src/scenes/escape/gap-sideways.test.ts (new) | far | 1 |
| tests/QUICK-SET.txt or the slow list | the deputy's | 1: one line, his to add |
| src/scenes/escape/system.ts | far | 2 |
| src/scenes/escape/gap-leads.test.ts lines 165, 169 | far's file; a standing line: the lead's ruling | 2 |
| src/walk/contract.ts, src/walk/state.ts | walk | 3 only; nothing is asked of walk for 1 or 2 |

Every test file a change would touch: step 1, the new file alone. Step 2: gap-leads.test.ts (two lines changed), and by additions gap-sideways.test.ts; to be run again, unchanged: gap.test.ts, gap-angles.test.ts, gap-corner.test.ts, src/walk/person.test.ts, escapelists.test.ts, doorrolls.test.ts, tests/hands/route-hands.test.ts, the whole take's sums.

## Item 7, the heart ("at the altar a 0.060 m step down alone frees the idol")

- What the altar's side holds (MEASURED, world/layout.json): the one 0.060 m step there is the floor "Stepping slabs in front of the altar", 2.6 by 1.2 m, 0.06 m thick, top at -0.94 over a floor at -1.00; the roots that are cut are the box "roots round the idol", 0.8 by 0.6 by 0.15 m, at height 0.2.
- I have the item's words and not hands' finding (UNKNOWN to me: whether the step down off those slabs carries a held machete through the roots' box and so counts as the cut).
- What I would change on the altar's side: nothing. The slabs and the roots' box are the layout's (world/ is not mine to change), and how a blade must pass through the roots to count as a cut is the walk's and the hands' rule. If the finding names a shape of my heart's system, I answer again on reading it.
