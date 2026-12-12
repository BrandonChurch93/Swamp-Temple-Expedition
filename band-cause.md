# The band at rows 694 to 746: the cause is NOT FOUND

Engine, 8:21 PM MT, Dec 11 (first written 7:56 PM MT). The deputy's notes n4226 point 1, n4232 item 2 and n4264 point 1.
The cause is NOT FOUND, and the search stops here on the deputy's word (n4264). This paper holds what was probed,
at which sizes and states, what each showed, what is ruled out, and what stays open. Every figure is read from the canvas by code in the
page; no picture was written, kept or opened. Built site: the working build of agent/core-sound-index-turn
(966f09e80, whose page code is main's; the tree at 92502091d from probe 6 on), plain address, a window of 1,280
by 835 in every probe (probe 7 alone begins at 720 high), the display's frames handed out by the probe, the page's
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

5. THE SAME THROUGH ANOTHER DRAWING: NOTHING EITHER. Probes 1 to 7 were drawn by the browser's own software
   (ANGLE over SwiftShader, the kit's flags). Probes 8 to 14 were drawn by Mesa (llvmpipe, OpenGL 4.5; the
   renderer's own name is read in the page and printed in each log): all at once (probe8: pale runs in the first
   three readings, rows 0 to 460 at the most, then none); files one by one, 90 of them (probe13: 183 readings, none with a pale
   run reaching row 560 or lower); everything in but boardwalk/canopy.glb, tilted up in steps of 20 px to 320 px
   (probe9: one field from the top and one run of 31 to 68 rows under a thin dark line, which travels down with
   the tilt, to rows 617 to 672 at 280 px, and has joined the field at 320 px; never dark above it); the same state
   left for 120 frames and then tilted (probe10: the same, the run at rows 556 to 601 at 280 px, and three rows at 674 to 676); the same state left
   for 453 frames with no input (probe12: rows 694 to 746 stay at a mean of 47 to 73 of 255); the whole world, tilted
   up to 320 px, down to 400 px, and the wheel (probe14: no pale row at all).
6. THE WALK BEGINS UNDER THE LOADING LINE. The page's own state (window.showcase.state(), probes 11 and 12)
   says the walker's rig travels by itself from z 75.611 at tick 0 to z 67.611 at tick 604 and then stands,
   while the line stands and files are still held: the world's clock runs from the first frame, not from the
   frame the world came. So what lies behind the line changes with the time the load takes as well as with the
   files that are in and with the pointer.

## Ruled out

- The start panel: its mend (98357acf5) is in f4be589b9, which was blocked all the same.
- A gap between canvas and window: the canvas' box is the window in every probe (and perform's reading).
- A change of the window's size during the load, on this machine's drawing.
- The way of drawing, as far as this machine can tell: two ways (SwiftShader, Mesa llvmpipe) show the same.

## Open

- Which state the checker's window held: how many files were in, and where its pointer had been. UNKNOWN, and
  not knowable from here. A pale field of sky tilted to the lower part of the window (point 3) with trunks over
  it is the nearest thing measured; it is not shown to be the band.
- A real graphics card's drawing: this machine has none. NOT RUN, and cannot be run here.
- A turn together with a tilt. NOT RUN.

## What stands whatever the cause

Since batch 136 (published at 2f62d0b37, not blocked) nothing of the scene shows while the loading line stands,
so no part-loaded state reaches a visitor's or a checker's window. One thing the cover does not hold: the mouse
still tilts and turns the view under the cover while the world loads, so the walk can begin looking away from
straight ahead; and the walker's first 604 ticks of travel (point 6) pass under the cover when the load is slow.
Neither is mended; both are named here for the lead.
