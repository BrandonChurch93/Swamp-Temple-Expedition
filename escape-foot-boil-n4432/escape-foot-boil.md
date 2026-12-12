# Report 115: a boil at the falls' feet, in the spray code (notes n4432, n4438, n4441, point 3)

Written Dec 12, 2026, 3:28 AM MT (clock read at the writing), by hero_second_builder. Nothing here is marked built, complete or passed. The deputy looks and scores; my own look below is a trial only.

## First, what waits

- By my own look, squares read in the take: the boil at 0.035 m shows as a small blocky patch at each inner foot. By note n4441 point 3 that keeps the take out of a trial; the deputy judges it on the pair.
- Two standing cases are red and are not edited. The branch waits on the lead's word.

## The hand-in

- Branch `agent/hero-escape-foot`, head `59ebaf746f309e71ac153ed65a8e355cf13f4ea1`, one commit on main `0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd`.
- Files: `src/scenes/escape/torrents.ts` (+55: `boilSources`, `boilPiece`, the `boil` numbers' shape; `torrentSources` untouched), `src/scenes/escape/draw.ts` (the boils handed after the torrents' other sources), `config/showcase.json` (my numbers under `units.escape.build.torrents`), `tests/scenes/hero-escape-boil.test.ts` (new, 4 cases), `tests/QUICK-SET.txt` (its line; MEASURED alone 2.41 s).
- The torrents' row and its stand-in flag are not touched.

## What a visitor gains

Where the falls of each side wall come down on the risen water there is now a low patch of flying water, at every height of the water. At the size it has in this take it reads as blocks, so the gain is not there yet.

## What is built

One more source a side under the torrents' part, pieces `left.boil` and `right.boil`, handed after every other source. It is born over the strip in which that lip's falls come down (from the slowest handed fall's foot to the first fall's, 0.15 m wider at each end, along the lip's length), 0.2 m over what the falls fall into, and thrown straight up at 1 m/s with a stray of 0.5 m/s on each axis. It stands at the water's height plus 0.2 m at every state, so it rises with the sheet and goes down with the room. A lip whose water stands nearer than 0.2 m under it has none. With no `boil` in the config none is handed and the rest is as it was.

It adds no foot: it is born more than one and a half times the look's reach of a foot (0.12 m) over the water, so `feetOf` (src/world/pool.ts) gives the same feet with it and without it, and the sheet's own foam stays where the sprays put it. Its row of the look is the falls' (`torrent-water`), as the standing case of the one name asks.

Can the boil live outside the list the standing cases pin (n4438 point 2)? Not that I found. That list is every source of particles under the torrents' part. Under another part the boil would be misnamed, and under the rising water's part it would, by my reading and not run, redden that part's own standing count (tests/scenes/escape-waters.test.ts, line 45: every thing of the part is counted).

## Numbers, before and after (units.escape.build.torrents)

| Number | Before | After |
|---|---|---|
| spray.perSecond | 425 (255 a side in the air) | 100 (60 a side) |
| boil | none | upMps 1.0, scatterMps 0.5, perSecond 776, lifeS 0.25 (194 a side), sizeM 0.035, halfWidthM 0.15, overM 0.2 |
| fall, more (the falls) | | untouched |
| in the air, the whole list | 2,046 of 2,048 | 2,044 of 2,048 |

## The two red standing cases (not edited)

| Case | Line | What it pins | It holds | The boil gives |
|---|---|---|---|---|
| src/scenes/escape/torrents.test.ts, case at line 166 | 171, through line 90 of `handedFaults` | the count of the torrents' sources at every state of the escape: two a side and the config's further falls | 8 | 10 (30 lines of fault: each state of the escape as it stands and again settled) |
| the same case | 173 (not reached once 171 is red) | the names in order: the four, then the further falls | 8 names | the same 8 in the same order, then left.boil, right.boil |
| tests/scenes/hero-escape-torrents.test.ts, case at line 80 | 82, through line 55 of `furtherFaults` | the count of the torrents' sources: the four first and the further falls | 8 | 10 |

In mail 175 I named line 174 for the list of names; it is line 173. I also named lines 319 to 323 and 302 to 304 of the first file and the case at 129 of the second ("moves no foot") as ones that might go red: MEASURED they stay green, since `torrentSources` is untouched and the boil is no foot.

## Cases (MEASURED at the head's files)

- The new file alone: 4 of 4, 2.41 s (`boil-alone.log`).
- A group of 25 files round the escape, the particles and the room waters: 249 of 252 (`cases-group.log`). The three red: the two above, and `src/scenes/escape/site-config.test.ts`, which wants a built site and my test tree has none; run in the tree that has one it is 4 of 4 (`site-config-in-P.log`).
- tsc RC 0.
- `standing-trial1.log`: the first run that showed the two reds. A run named cases-trial1 was stopped by me before its end and is not here.
- `src/perform/whole.test.ts`, alone: 134 of 134, 611 s (`cases-whole.log`).

## Size of one speck at the falls' feet, by code (n4441 point 2)

In the camera the still was drawn from (S13's, area 9; eye 0.075 0.275 -15.086, 58.84 degrees high), at 640 across, over the boil's own specks in the air at the still's tick (`px-scratch.log`, `hero-boil-px-scratch.test.ts.txt`):

| Side of a speck | Left boil | Right boil |
|---|---|---|
| 0.012 m | 0.96 to 1.59 px, middle 1.20 | 1.13 to 1.60 px, middle 1.33 |
| 0.035 m | 2.80 to 4.64 px, middle 3.50 | 3.29 to 4.68 px, middle 3.88 |

The water stands at 0.197 m at that tick and the eye 0.08 m over it.

## Cost (MEASURED, `pageDrawSeconds`, preview 1280x720, nothing beside the draw)

| Still | Seconds | Against main |
|---|---|---|
| main 0b1baf1ec | 165.132 | |
| the boil at 0.012 m (first draw) | 165.748 | +0.4 % |
| the take, the boil at 0.035 m (last draw) | 164.989 | -0.1 % |

Under the cap of 5 percent. The least free of the memory disk during the draws: 2,162 MB.

## Pictures (unmarked, 640 wide each half, same camera, same tick)

- `escape-test.main-0b1baf1ec-beside-take-59ebaf746.640.jpg`
- `escape-test.take-59ebaf746-beside-S13.640.jpg`

Named: the take's still was drawn from the working tree before the commit (its .json says commit 0b1baf1ec, changed). `torrents.ts` and `draw.ts` are byte for byte the head's; the config is the head's but for the text of `boilNote`, which was written after the draw (MEASURED by comparing the two files). The take was not drawn again: note n4441 made that draw the last.

Against main the take differs in 2.09 % of the pixels, all inside x 339 to 965, y 362 to 719 of 1280 by 720.

## My look (a trial only; the deputy scores)

- At 0.012 m the boil is not seen: a faint sprinkle of specks of about one pixel.
- At 0.035 m it is seen, and it reads as blocks: a small ragged tan patch at each inner foot whose edges are squares. It does not read as churned pale water.
- It stands a little over the far water's line, not on it: it is born 0.2 m over the water so that it is no foot, and the eye is 0.08 m over the water.
- The falls read no thinner to me: their numbers are untouched. The spray's high specks at the inner strands are fewer (425 to 100 a second).
- What would be needed for a boil that reads, as far as I see: a piece that is not a square (the look's), or far more specks than the list's 2,048 leaves.

## Not run by me

The quick list whole; `tests/core/page.test.mjs`.
