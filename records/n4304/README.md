# The order head with main merged in (the deputy's note n4304), written 10:06 PM MT, Dec 11, 2026

By far (the agent `scenes_far_builder`). The times are from the clock, as the run files print them.

## The head

- `agent/scenes-far-order-state` at `f7dc99b807b182851a73b9cddd87778fda37de86` (pushed). Two commits on `1462880044245b77309ad706b823e3a5861dee93`: the merge `3c3c095e46a2694ca52214c93e38b613629557b1` of main `6cadd4c7a76e9b3879ea4dcbb221fa0369e6d7f1` (merge, no rebase), then the comment.
- MEASURED, `git diff --numstat origin/main` of the head: `src/scenes/roots/draw.ts` 18 in, 3 out; `src/scenes/roots/lit.test.ts` 39 in, 0 out. No other file. `parts/PARTS.json` and `src/scenes/roots/parts.json` untouched: `roots.murals.order` stays a stand-in.

## Point 1, the comment

Four lines above the case "goes down with the hall, as its things do" (line 165 before, line 169 now, moved down by the four lines alone). The case is as it was: 4 lines in, 0 out in that commit. The words:

> The lead's ruling of Dec 11, 2026, 9:43 PM MT, on ask 48 (the deputy's note n4304): the case below stays as it is. Since the line is drawn only in the state the murals are lit in (the cases at the end of this file), it proves a draw no walk of the table today reaches: the hall on its way down while the walker is still in the state of the lighting. So it proves nothing about the walk.

THE LINE FOR THE RECORD (the lead's second condition), offered in those words: "`src/scenes/roots/lit.test.ts`, the case 'goes down with the hall, as its things do': since the line of the order is drawn only in the state the murals are lit in, this case proves a draw no walk of the table today reaches, so nothing about the walk." Which record takes it is the lead's to say; I wrote it into no file of main.

STATED, not measured by me: that no walk of the table reaches that draw. It is the lead's sentence; I ran no search of the walks for it.

## Point 2, the two new cases red once against the old draw, green on mine

- Red: on the merge `3c3c095e4` with main's `src/scenes/roots/draw.ts` laid over mine in the tree (`git show origin/main:src/scenes/roots/draw.ts`), and the comment in the tree. `red-lit.raw.log` (head and end beside it): 9:53:39 to 9:53:45 PM MT, RC 1, 2 failed and 9 passed of 11. The two that failed are the first two new cases: "with the mark, of every state of the table the line is drawn in one: the state the lighting is done in" (72 states drew the line, one expected) and "the stills of other units whose worlds are made past the lighting (spider.test, escape.test): the mark is there and no line is drawn" (spider.test: one words thing in the list, none expected). The third new case passes on both: it is the broken copy without the mark.
- Green: my `draw.ts` back (`git show HEAD:…`; `git status` showed the comment alone). `green-lit.raw.log`: 9:53:59 to 9:54:03 PM MT, RC 0, `lit.test.ts` 11 of 11, and the scratch case of point 3, 1 of 1.
- On disk the same files lie in `out/work/n4304/`.

## Point 3, the judged views of the hall and the lighting state (MEASURED by code)

The scratch case `views-scratch.test.ts.txt` (run from `tests/`, moved out after) makes the state of each view of `config/showcase.json` whose unit is `roots` from its preset and reads the hall's slot. Its answer is `views-state.json`. The lighting's row of the table goes from `roots.murals` to `roots.murals`.

| view | preset, tick | state made | mark `lit` | in the lighting state | line drawn on this head |
| --- | --- | --- | --- | --- | --- |
| `roots.test` | `roots`, 0 | `roots.curtains` | no | no | no |
| `roots.walker` | `roots`, 0 | `roots.curtains` | no | no | no |
| `roots.murals` | `setback.roots.cutWebs`, 0 | `roots.cutWebs` | yes | no | no |

So: none of the three judged views of the hall is made in the lighting state. `roots.test` and `roots.walker` stand before it, `roots.murals` past it with the mark. On main the line of words is drawn in `roots.murals` (the mark alone decides there); on this head it is not, so the stand-in shows in no judged still at all. That is a change of what the still of `roots.murals` shows and it is named in the first line of the mail.

## The guards (MEASURED)

- `npx tsc --noEmit`: rc 0, no line.
- The quick list whole, `quick-1`: 9:54:19 to 10:00:14 PM MT, RC 0, 316 of 316 files, 3,153 passed, 1 expected fail, 2 skipped.
- The slow guards, `slow-1`: 10:00:19 to 10:04:58 PM MT, RC 0, 120 of 120: `tests/core/whole-take-draws.test.ts` 3, `src/scenes/escape/escape.test.ts` 68, `tests/creatures/spider.test.ts` 31, `src/scenes/logrun/walk.test.ts` 5, `tests/hands/route-hands.test.ts` 13.
- These ran on the merge `3c3c095e4` with the four lines of comment in the tree, not yet committed; the head `f7dc99b80` is that tree committed. No run was made on `f7dc99b80` after the commit.
- Named, not run: `tests/core/page.test.mjs` (whether this machine can run it: UNKNOWN).
- No still was drawn for this head. That the letters are gone from the pictures of the spider and of the escape is by the draw lists, not by a picture.

## Beside it

- The murals' build (n4299) is laid aside in the scratch tree as a stash on `agent/scenes-far-murals-read` (main `6cadd4c7a`): take 59 baked and laid, its two new cases red on main's files and green after, the parts row; not committed. It follows this.
- The heart's before still ended at 9:49:07 PM MT (2,131.5 s to draw), sha256 `e58def4605f2f8425d83d5607657705b28d4e911908cdd6328d5b87b88acd153`, kept for the idol's pair.
