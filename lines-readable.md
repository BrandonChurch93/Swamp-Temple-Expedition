# The loading line's ground and the keys list inside its panel

Engine, for the deputy's note n3905 B of Dec 10, 2026 (the hosting's look check: "(i) the loading line is light
text on pale fog, partly unreadable" and "(iii) the controls list's first line runs to its panel's edge").
Branch `agent/core-lines-readable`, head a2813537e10696dd1f9be34f3141cf28d8356c82 (main 647e92188 merged in).
No old case is edited. Nothing here is judged by eye; no picture was made or opened.

## What a person gains

- The loading words stand on a black band of their own and read over whatever is drawn behind them.
- The list of the keys is a narrow panel at the left: its long rows are broken and go on under their own words.

## What changed

- `index.html`, `#loading`: a solid ground (`background: #000`), 14 px of room above and below the words, and
  the line hangs at 12% of the page's height where it hung at 40%. The move is new: the list is 22 lines high
  now, and at 40% the band would have lain over its first lines on a page 720 high.
- `index.html`, `#keys`: at most 96 letters wide (`max-width: 96ch`), and a word too long breaks inside it.
- `src/capture/key-list.ts` (new): `listInPanel(rows, most = 96)` lays the rows in lines of at most 96
  characters; what runs over is indented to where the row's own words began; a word longer than the room is cut.
- `src/capture/interface.ts`: the page lists the keys through it (one import, one call).
- `tests/core/lines-readable.test.ts` (new, 7 cases). Not in the lead's lists.

## MEASURED

The ratio: the words `#d8d2c0` on the ground `#000` stand 13.9 to 1 by WCAG 2's sum. The case works it out from
the rule's own two colours and holds 7 to 1 or more; the browser's computed colours give the same 13.9.

In the page (Chromium 159.0.8154.6, headless, the built site at the plain address):

| | before (main's rules and list) | after, 1280 x 720 |
| --- | --- | --- |
| loading line's ground | none: `rgba(0, 0, 0, 0)` | `rgb(0, 0, 0)`, nothing shows through |
| words on their ground | no ground to measure; on white they would be 1.51 to 1 | 13.9 to 1 |
| room above and below the words | 1 px, 2 px | 15 px, 16 px |
| longest line of the list | 165 characters (the first) | 96 characters |
| panel's width | 1,220 px of 1,280 | 722 px |
| page beside the farthest line | 74 px | 572 px |
| loading band's bottom, list's top | not measured | 141 px, 280 px |

- Before: `Y-lines-7-page-before` (the build of 1e5ee8501, whose two rules and list are main 1055f5aa5's).
- After, the merged head: `Y-lines-13-page-head`. 1280 x 720 and 1920 x 1080: every check held, rc 0.
  800 x 600: rc 1. Every line is inside the panel and the band is clear of the list (154 px, 160 px), but one
  check of the harness, sized for a wide page, fails: 92 px of the page lie beside the list where it asks 240.
  The panel is 722 px wide on a page of 800.
- Node, merged head (`Y-lines-10-head`): tsc rc 0; tests/core 35 files, 269 of 269, each file named.
  Red first on main 1055f5aa5: `Y-lines-1-red`.
- `parts --check` (`Y-lines-11-parts-branch`, `Y-lines-11-parts-main`): rc 1 on the branch and rc 1 on main
  647e92188 in the same tree, the output the same byte for byte (4 FAIL lines). My tree is thin and lacks files
  the check reads, so its own verdict here is UNKNOWN; the branch adds nothing to it.

## NOT RUN

- `tests/core/site.test.mjs`, `page.test.mjs`, `capture-lib.test.mjs`: each builds a site into
  `out/work/test-*` and this workspace has no room for them (below). So "tests/core whole" is not met by me.
- The page inside another page, a headset, a phone-sized page, the hosted address itself.

## The disk, my fault

My first run of tests/core whole filled the disk: `/` stood at 1 MB free for about a minute near 9:52 PM MT
(`Y-lines-2-green`, cut short; site.test.mjs had written 991 MB of builds). A second run with exclude words
still ran that file and took the room to 305 MB before I stopped it (`Y-lines-5-core`). Both times the one
folder `out/work/test-site` of my own tree was removed by the repo's own `removeBuild`
(`tools/lib/test-builds.mjs`), under addendum 004, rule 10; free after: 981 MB (`Y-lines-4-room`). The run that
counts names its files one by one (`Y-lines-6-core`, `Y-lines-10-head`).

## Harness

`red-green/page-lines-readable.mjs`. The build logs are left out of this branch.

## The top fifth, and what the band crosses (the lead's question of 10:13 PM, n3912)

New head: agent/core-lines-readable, with an eighth case ("the loading line's ground crosses no other words on a
page of 1280 by 720 ..."), by the style's own numbers. Measured in the page at 1280 x 720, each box the browser's
own (`Y-lines-14-top-fifth`, harness `red-green/page-top-fifth.mjs`):

- While the loading line shows, as the page stands: the band is 0 to 1280 across, 86.39 to 141.39 down. In the
  top fifth (it ends at 144 px) stand, beside the band: the tell at the top (`#hint`, 53 characters of words,
  425.45 to 854.55 across, 24 to 62.39 down), the canvas and the flash's cover (both the whole page, no words,
  the cover at opacity 0). The notice, the start panel and the stats line do not stand.
- The band crosses none of them: 24 px lie between the tell's foot and the band; the keys list begins at 280.
- Shown by the harness, to measure where each stands when the page shows it: the notice with one line 13 to
  64.5 down, the start panel 640.5 to 696, the stats line 695.2 to 720. The band crosses none.
- Told, not a check: a notice of three lines would reach the band (its foot at 103.5). STATED from src/main.ts:
  the notice is written where the start fails, and there the loading line is taken away.
- The run's rc is 1: one check of the harness asked that no words but the loading line's stand in the top
  fifth, and the tell stands there. That is the answer to the question, not a fault of the band.
- After the loading line went: NOT RUN at 1280 x 720 (software drawing takes minutes to the first frames
  there). The line is then `display: none` and has no box; the other boxes hang on their own offsets.
