# Two plain stills of the spider's test view at tick 512: main and the offer (the lead's term (d), the deputy's note n3575)

Written 3:41 PM MT, Dec 9, 2026. This branch is never merged. Nothing here is called finished or passed; I judge nothing of how the picture looks and I opened neither file. Nothing was drawn onto either.

## The command, the same both times

`npm run still -- --scene world --view spider.test --tier rough --tick 512 --out out/work/creatures/still512/spider.test.tick512.rough.png`

After each run the PNG and its record were moved, as they came, into `main/` and `offer/` here.

The tool's own words of what it drew (both runs): "the world, the view spider.test at tick 512, the tick asked for: NOT the state the view names, which is the preset roots.rears at tick 60. A working still, never the judged one". So: the view's own preset `roots.rears` (the fight), stepped to tick 512, the config's seed, no inputs; 2720 by 1530, tier rough, 1 sample.

## The two files (MEASURED)

| which | tree it was drawn on | sha256 of the PNG | bytes | pixelSha256 of its record |
|---|---|---|---|---|
| `main/spider.test.tick512.rough.png` | main `d59e13445d1216aa1b5800fc38fbd07d3ba035ed`, clean; the site built from it | `27c44dd9e604a6cef7ba8c848b7ff1a74fb790bc68a324982fd8fe4bc6083619` | 7,098,462 | `295cefa012844c8dde343fbb438d6573c2daefc5f70f288bc5f5bd6e6616ffef` |
| `offer/spider.test.tick512.rough.png` | `agent/creatures-rows2` `b825d306c0c734ff9c368738a8c1ce04d281d31e`, clean; the site built from it | `27c44dd9e604a6cef7ba8c848b7ff1a74fb790bc68a324982fd8fe4bc6083619` | 7,098,462 | `295cefa012844c8dde343fbb438d6573c2daefc5f70f288bc5f5bd6e6616ffef` |

THE SAME BYTES (`cmp` of the two files says nothing; the two sums are one). Each record names the commit its site was built from.

## How it was done

- One build at a time, nothing beside a draw. Main's site was the one built at 2:13 PM MT on `d59e13445`; the tool draws only where the site is of the tree's head, and drew. The offer's site was built at 3:38 PM MT on `b825d306c` (exit 0).
- Free on the work disk: 1,028 MB before the first draw, 1,021 MB after it; 1,021 MB before the second, 1,014 MB after it.
- These two stills and no other.
