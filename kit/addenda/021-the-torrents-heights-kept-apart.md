# Addendum 021 · The torrents' heights, kept apart and not settled

From the lead, the Builder of this project, Dec 13, 2026, after the build started. Written out by the lead's deputy at 5:44 PM MST on the lead's mails of 5:20, 5:34 and 5:36 PM MST that day (rulings R4, V2 and W1), which order it. It is prepared on its own line from `main` and is not on `main`. It holds only from the commit that lands it, and the lead tells Brandon before that.

It changes no size, no place, no number that the build reads and no check. No test is edited. It settles nothing: it writes down three things that had stood mixed, each with its mark.

## Why

The layout has the water burst into the hall of roots "about 2.5 to 3 m up", and the inventory has the same two heights as ESTIMATED. A blind reader placed the two bursts lower in Escape's picture `S13`. Two sums from that reader's boxes gave 1.64 and 1.77 m (the builder's, on the plane 2.5) and 1.98 m (the deputy's, on the plane 2.7), with a bound of 0.64 m: too loose to write into the layout as a correction (R4). The build's own numbers speak against the lower band as a settled one (V2). So nothing is corrected here. The three things are written apart.

## Part A · The entries and their new values

1. `world/layout.json`, `areas`, id `6` ("The hall of roots"), `note`. Its words up to "per ruling the round door is not here." stand byte for byte, with the two heights "about 2.5 to 3 m up" that two tests read. After them this is added:
   - (a) BUILD, MEASURED from `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb` (9,612,472 bytes, sha256 `3ed582af3bf140d4c6e73be9ebcda83fec282527725530616612bebcd78c8327`, last changed at commit `3c6808673`): the left burst's box y 0.000 to 2.993 and its lip y 2.480 to 2.993; the right burst's box y 0.000 to 2.992 and its lip y 2.483 to 2.992; the lips lie on the planes x -2.7 and x 2.7. Two planes were used in the sums under (c): 2.5, the wall's face, by the builder's sum; 2.7, the lips' plane, by the deputy's sum.
   - (b) PICTURE: the heights of the two bursts in `S13` are written in no file: UNKNOWN.
   - (c) ESTIMATE, bound 0.64 m: 1.5 to 2.0 m up, summed from where one reader placed the two bursts in `S13`. The doubt: the tops of the boxes that reader gave lie at 1.9 to 2.75 m, so if a lip is its burst's top, this band is too low.
2. `world/layout.json`, the escape's words for area `6` (`what`, "Water knee-deep ..."): its words stand, and one sentence is added that the heights are in doubt and not settled and that the note of area 6 holds the three apart.
3. `world/inventory.json`, the moving thing "Water bursting through the side walls of the hall", `motion`: its words stand, with "ESTIMATED 2.5 to 3 m high", and after them the same doubt is added in short: the second ESTIMATE of 1.5 to 2.0 m with its bound, the build's lips as MEASURED (2.48 to 2.99 m), the picture's heights as UNKNOWN.

Nothing else in the two files changes: three strings, each longer at its end. The heights under (a) were read again on Dec 13, 2026, from the file at `main` `bd5306b05`, by `src/scenes/escape/torrents-top.test.ts` (the lips and the top) and by the same reading of the file's points (the boxes and the planes).

The files' sha256: `world/layout.json` before `1f699fd336d97f272fd7e03721def2e6fea1c7ebc5d73abc02c2c95f105f3961` (180,314 bytes), now `71f63e71ed6b12c4bc79768fe16a016279ee04e4f9734fb160b89914df2a92d3` (181509 bytes); `world/inventory.json` before `03a2ea5bc6fa2c2f2db6b4d9678fa3ca787db45f5d0ca63bdcb7be19bfeb0e80` (212,096 bytes), now `a3464fcdf78e2fd365b97f3600522cb9c8c42699d38ff752ddcfe972a7dced53` (212401 bytes). MEASURED Dec 13, 2026.

## Part B · What comes with it in the same commit

- `config/showcase.json`: `world.layout.sha256` and `world.inventory.sha256`, the new sums (`kit/addenda/README.md`). `world.layout.differences` stays 9. `world.inventory.what` says that one line now differs from the planning copy. `settled`, id `layout`: the sum in its `point` replaced and this addendum named before addendum 016; its `from` and `world.stillOpenNote` name it too.
- `kit/sheets/escape.md`, `kit/sheets/heart.md` and `kit/sheets/roots.md`, made again by `npm run sheet -- --unit <unit>`: the settled layout's line and the two copied lines move, no other line.
- `kit/addenda/README.md`: its line for this file.

## What stays as it is

- The two heights "about 2.5 to 3 m up" in the hall's note. `src/scenes/escape/torrents-top.test.ts` and `src/scenes/escape/torrents.test.ts` read them from that sentence and hold the made file and the flying water to them. With other heights there, both go red against the file as it stands (its top is at 2.993 m). So a lower band cannot land by words alone: it lands with torrents made again to it, or not at all.
- `kit/sheets/alligator.md` and `kit/sheets/spider.md`: at `bd5306b05` the first is behind the tree in four blocks and the second has a block the command cannot read again. Both stood so before this change and are not touched here.
- The stand-in for Escape's torrents stays open.

## How it is settled

One sheet, Escape's picture once and the build's judged view once, each unmarked, film tier. The lead places a fresh blind reader, who says where each burst's top sits as a share of the wall's height from floor to vault, in the picture and in the build. The band under (c) is corrected by that reading, in the next addendum, or it stays an ESTIMATE.

## How Brandon overturns it

One sentence of his in the lead's chat. The lead then writes the next addendum with his words and their date.
