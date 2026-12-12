# The flame of the lantern the hands hold (the deputy's note n4395, Dec 12, 2026)

Branch `agent/hands-flame`, head `c6615893d8027a9d45a83548cec2f72f5415c428`, one commit on main `1dff1468c`.
No kit sentence bent; no standing test line changed.

## What changed

- `config/look.json`, 68 lines added, none changed:
  - `surfaces.byName.hands-lantern-flame`: a copy of the shared row `lantern-flame` with three numbers changed:
    `glow` 6 to 2.5, `colour` [1, 0.5, 0.12] to [1, 0.33, 0.17], `darkColour` [1, 0.4, 0.1] to [1, 0.26, 0.14];
    a LOG line in each of the three notes.
  - `surfaces.wearByUnit.hands` gains `lantern-flame` wears `hands-lantern-flame`.
- `tests/hands/flame-row.test.mjs`: one case, new. Red on main (the hands have no row for the flame), green here.
- `tests/QUICK-SET.txt`: one line added for that file, after `tests/hands/all-drawn.test.ts`. The list is the
  deputy's; the line is named in the hand-in.

The shared row `lantern-flame` is as on main.

## The light the lantern throws: another number

The row of a surface gives only what the surface is drawn with: `src/world/surfaces.ts` sets the material's own
light to `colour` times `glow`, and that is all the two numbers do. What the lantern throws on the world is the
point light of the light group of the carried light: `lightGroups.lantern` (`strength`, `colour`, `reachM`,
`leastM`) with `inside.lanternTimes`, `inside.lanternTimesByArea` and `inside.lanternLeastM`
(`src/world/index.ts`, `carriedLightOf`). None of those is changed.
MEASURED on the two preview stills: 346 points differ by more than 3 of 255, all inside the flame's box
(23 by 26 points at 352, 544); outside the flame's cut the greatest difference is 0.

## Measures (MEASURED by `flame.py.txt`; the flame: the points of its cut whose brightest channel is 200 or over)

| | flame mean | hue | strength | white points | glass round it, value |
|---|---|---|---|---|---|
| before, main 1dff1468c, preview 1360 by 765 | 250, 240, 176 | 52 | 0.297 | 0 | 0.276 |
| after, c6615893d, preview 1360 by 765 | 240, 202, 156 | 33 | 0.349 | 0 | 0.276 |
| T-B | 239, 201, 155 | 33 | 0.348 | 0.217 | 0.534 |

The numbers were reckoned before the draw from the grade's own curve (`src/core/renderer.ts`: saturation,
highlight tint, the filmic curve) and the two skins of glass in front of the flame (0.75 times 0.75 of its light
comes through): reckoned 240, 201, 153, drawn 240, 202, 156. Two draws in all, as ordered: before and after.

## What is not mended (my own reading of the pair, no score)

- The flame is one flat colour, now a pale orange where it was a pale yellow: T-B's has a white core and an
  orange rim (white points 0.217 against 0), and it is about 2.6 times as large by area against the lantern (STATED: reckoned from the counts of n4391).
- The glass round the flame is as dark as before (value 0.276 against T-B's 0.534): nothing glows through it.
- This branch stands on main, so the tin in these stills is still the green tin of main; the grey tin is on
  `agent/hands-tin` bb1aa3035.

## Tests

- `tests/hands/flame-row.test.mjs` on main's look file: rc 1, "surfaces.wearByUnit.hands: a row for
  "lantern-flame": expected undefined to be type of 'object'". On the head: rc 0.
- The hands' quick files, 38 files, 377 cases: rc 0 on the head (`quick-files.txt`, `quick-disk.log`).
- Look's own, STATED by look (1:24 AM): four files, 120 cases, rc 0 on the head.

## Look's yes, word for word (1:24 AM MT, Dec 12)

"YES to the three numbers and to the wear row on agent/hands-flame c6615893d."

And for the merge, from the same mail: "your row and my row flooded-wall-stone (agent/look-flooded-walls 6ea79dbb5,
handed in, not on main yet) are both laid at the end of surfaces.byName, so the two branches do not merge by
themselves (git merge-tree rc 1, four marks, all in that place). Nothing is wrong in either: whoever comes to main
second merges main in and keeps both rows whole."
MEASURED by me: `git merge-tree` of this head with `agent/hands-tin` bb1aa3035: rc 0.

## Pictures (plain: nothing drawn on them)

- `flame.pair-phone.png` (1170 by 1990): top, before beside after; bottom, after beside T-B. The lantern's cut.
- `flame.pair-close.png` (1170 by 1440): the same four, cut close round the flame.
- The two stills stay under `out/work/hands/n4395/` (`trial-before.png`, `trial-after.png`; not in the repo).

## Disk

Free on the work disk 666 MB before, 659 MB after; least during the test run 648 MB. No film draw; nothing removed.
