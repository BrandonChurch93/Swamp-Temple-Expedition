# The band at rows 694 to 746: the cause, as far as measured

Engine, 7:56 PM MT, Dec 11. The deputy's notes n4226 point 1 and n4232 item 2. The cause is NOT FOUND yet. This paper holds
what is measured, what is ruled out, and what is still open. Every figure is read from the canvas by code in the
page; no picture was written, kept or opened. Built site: the working build of agent/core-sound-index-turn
(966f09e80, whose page code is main's), plain address, the display's frames handed out by the probe, the page's
fetches held and let go by the probe. Scripts and raw lines: red-green/band/.

## Measured

1. THE WINDOW WAS 835 HIGH, AND THE BAND'S ROWS ARE THREE LINES OF THE LIST. In a window of 1,280 by 835 the
   list of keys lies at rows 395 to 811, and its lines "Q, held, and the mouse" (letters at rows 695 to 709) and
   "Mouse wheel" (two lines, 713 to 727 and 731 to 745) cover rows 695 to 745; their line boxes 693 to 747
   (list-rows-1280x835.txt). The platform's words name the same two rows and "about y=694 to 746" (and 694 to
   745 at 12:35 PM). So the y figures may be the rows' own, read off the list by the checker, and not a measure
   of the band's edges: the band lies about there, behind those rows. In a window of another height the same
   lines lie elsewhere, so the height of 835 stands.
2. THE PART-LOADED WORLD HOLDS WHOLE-WIDTH PALE RUNS, BUT HIGHER. With every file held: rows 0 to about 468 pale
   over the whole width (open sky), rows 700 to 740 dark (means 69 to 77). Files let go one by one in the order
   asked (probe2, 82 files): the pale shrinks to runs between rows 347 and 453, 31 to 100 rows tall, and is gone
   when boardwalk/canopy.glb is in (file 42). All let go at once (probe1): gone from the 14th frame.
3. THE MOUSE TILTS THE VIEW WHILE THE LOADING LINE STANDS. The working build holds no mouse: any movement over
   the page turns and tilts (src/capture/mouse-free.ts). With every file held (probe3): 40 px up moves the pale's
   lower edge from row 468 to 547, 80 px to 638, 160 px to 808. So what a checker's window shows under the line
   depends on how far its pointer travelled, which no measure of ours without a pointer sees.
4. NOT AT THE PLATFORM'S ROWS in any probe: a run of rows more than half pale over the whole width that lies
   within rows 694 to 746 and is dark above. Tried: files one by one; all at once; the whole world, tilted up in
   steps of 20 px to 320 px (probe4: no pale row at all); the landing's 22 files in, tilted up (probe5: the pale
   grows down from the top as one field, to row 746 at 320 px) and down (probe6, with the hands' files: none);
   the wheel, 17 turns (probe3: nothing changes); a window made 720 high and then 835 during the load (probe7:
   the canvas is made anew at once, black, and the next frame fills it; no run).

## Ruled out

- The start panel: its mend (98357acf5) is in f4be589b9, which was blocked all the same.
- A gap between canvas and window: the canvas' box is the window in every probe (and perform's reading).
- A change of the window's size during the load, on this machine's drawing.

## Open

- Which state the checker's window held: how many files were in, and where its pointer had been. UNKNOWN, and
  not knowable from here. A pale field of sky tilted to the lower part of the window (point 3) with trunks over
  it is the nearest thing measured; it is not shown to be the band.
- Another way of drawing: the platform's browser may draw by other means than this machine's (software). NOT
  RUN. Mesa stands on this machine; a run of the same probes through it is the next step.
- A turn together with a tilt. NOT RUN.

## What stands whatever the cause

Since batch 136 (published at 2f62d0b37, not blocked) nothing of the scene shows while the loading line stands,
so no part-loaded state reaches a visitor's or a checker's window. One thing the cover does not hold: the mouse
still tilts and turns the view under the cover while the world loads, so the walk can begin looking away from
straight ahead. Not mended; named here for the lead.
