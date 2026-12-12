# The risen water's black mirror in the escape's flooded hall: words, nothing built

Written by the look's builder, Dec 12, 2026, 3:53 AM MT, to the helper's note n4455, point 2. No build, no still, no
code line changed. READ from the code on main 0b1baf1ec; nothing here is measured by me.

## Is that so

By the reading, yes.

- `src/world/index.ts` 466: `roomWater.begin(...)` draws the room's mirror. `src/world/pool.ts` 772 to 774: the
  group turned over at the water's line, into the mirror's own target, cleared to black.
- index.ts 468 to 471: then the picture, with the look's sheets in the group. The sheet reads the mirror as it
  stands (pool.ts 433); an empty place of the mirror has no stand-in, it is the clear colour.
- index.ts 482: then `ctx.accumulate(air.passOf(...))`, the room's mist as the sample's last pass, over the
  finished picture alone. `src/world/air.ts` 371 to 386: for each pixel the mist of the way from the eye to what
  stands there, inside the room's own box. On a pixel of the water that is the way from the eye to the water and
  no further.
- So the mirror holds no mist at all. Where the picture shows a place by its mist alone, an opening with nothing
  behind it or with what stands behind it in the dark, the mirror has black, and the risen water, which shows little but its mirror, shows black.
  Everything else the mirror sees is darker than the picture has it by the mist of its way, too.
- The dust and the open sky are in the group before the mirror is drawn (index.ts 439 to 441): the mirror holds
  those. The mist is the one part of the picture it cannot hold today.
- UNKNOWN: whether the black hole the room waters measured is that opening and nothing else. A still would say;
  none was made.

## The simplest mend that mends the order

For risen water alone, the mirror takes the room's mist before the sheets are drawn: the mirror, the mirror's
mist, the picture, the picture's mist.

- The mist does not change when the world is turned over at the water's line. The march of the last pass serves,
  with the eye turned over (its place and its matrix times the turn) and the way begun at the water's line: the
  part before it is the way from the eye to the water, which the last pass lays on the sheet's pixel already.
- What it needs: the mirror's target with a depth texture; a second target of the mirror's size; the pass's text a
  second time with the one line more for the start of the way, made by exact replacement, so that the pass of the
  picture stays letter for letter. Code in src/world/pool.ts, src/world/air.ts and src/world/index.ts. No number of
  the look file is needed; none is changed.
- Only where `risenOf` says the room's water is risen water (index.ts 451). Every other water's mirror is drawn
  by the lines of today: the flooded room's pool and every other roofed water are the same by the code's path, and
  are to be measured: a still of each view before and after, byte for byte. The helper names the views; none in the
  heart by me.
- Cost: one more march a sample at the mirror's size (half the picture each way), in rooms with risen water
  alone. UNKNOWN in seconds until counted.

A smaller patch, named and not advised: where the mirror is empty the sheet shows one tone of mist from the look
file. It fills the hole with a made tone and not with what the picture holds, it leaves every mirrored wall
without its mist, and it changes no order: no case could fail on today's order.

## The case the mend brings

A new file under tests/world with its line in tests/QUICK-SET.txt. With a renderer that writes down what it is
handed: in a room with risen water, for an eye over it, the mirror is drawn, then the mist is laid on the mirror
with the eye turned over at the water's line, then the picture, then the last pass; the sheet reads the misted
mirror. It fails on today's order: no mist is laid on the mirror. A second case: in the flooded room, whose water
is no risen water, the draws are today's two and nothing more.

## The standing cases that read those lines

- tests/world/pool.test.ts 496 ("is drawn twice for an eye over the water: first the room turned over at the
  water's line into the mirror ... then the room with the look's sheets"), 524 (once for an eye under), 546 (once
  in the view of the light, with no sheet, in a dry room).
- tests/world/thrown.test.ts 342 and 366 (the mirror alone is drawn turned).
- tests/world/air.test.ts 676 ("has the dust in the scene while the clean picture is drawn and the mist as its
  last pass"), 263 (murk under the water).
- tests/world/index.test.ts 272 (the group drawn once inside, the sample added once).
- tests/world/inside.test.ts 781; tests/world/open-sky.test.ts 160.
- tests/world/risen-water.test.ts reads what tells risen water; it draws no sample.

The nearest of them: pool.test.ts 537 to 540, inside the case at 524. It lays a small sheet at half the height of
a dry room, calls it risen in its own words, and counts the draws for an eye over it: two, the mirror and the
picture. By `risenOf` (src/world/pool.ts 149 to 165) that sheet is no risen water: it lies over no room's whole
plan and out past it. So `wear` gets false there, the mirror takes no mist, and the count of two holds.

STATED by reading, not run: no standing case draws a sample over water that `risenOf` tells as risen, so none
changes; pool.test.ts 496 counts two draws in the flooded room and holds, the mirror's mist being for risen water
alone. No line of them is to change. If a run at the mend shows one that cannot stand as written, I stop and send
one line for it, as n4434 has it. None of my seven roofed-water files is touched.
