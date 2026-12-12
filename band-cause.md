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

## The table of probes (the lead's word of 8:22 PM MT, the deputy's n4268 point 1a; written 8:26 PM MT, Dec 11)

Every probe: the working build's site at its plain address, a window of 1,280 by 835 at one device pixel a CSS
pixel (probe 7 begins 1,280 by 720), the display's frames handed out by the probe, the canvas read in the page
after each (drawn into a flat canvas, each row's pixels counted: pale is every channel 200 or more). S is the
browser's own software drawing, "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader
driver)", the kit's flags; its name was read by gl-which.mjs with the same flags, not inside runs 1 to 7. M is
"ANGLE (Mesa, llvmpipe (LLVM 21.1.8 256 bits), OpenGL 4.5)", its name read inside each run. All rows MEASURED
but for that one name, which is STATED for runs 1 to 7.

| Probe | What was drawn | By | What it showed | What it rules out |
|---|---|---|---|---|
| 1 | every file held, then the JSON files, then all the rest at once | S | pale rows 0 to 468 while held; none from the 14th frame | a band in the plain load with no input |
| 2 | files let go one by one in the order asked, 82 of them, two frames after each | S | pale runs between rows 347 and 453 until boardwalk/canopy.glb is in, then none; none reaching row 560 | a band at any one-file step of the load, view straight |
| 3 | every file held; the mouse up 40 px twice; the wheel, 17 turns | S | the mouse moves the pale's lower edge (468 to 547 to 638); the wheel changes nothing | the wheel as a cause; shows the pointer as one way pale reaches low rows |
| 4 | the whole world in; the mouse up in 16 steps of 20 px | S | no pale row at any step | the finished world, tilted up |
| 5 | the landing's 22 files in; the mouse up in 16 steps of 20 px | S | one pale field from the top, lower edge to row 746 at 320 px; never dark above | a band, dark above, from the landing alone tilted up |
| 6 | the landing's and the hands' files in; the mouse down in 18 steps of 20 px | S | no pale run low in the window | a tilt down |
| 7 | the landing's files in at 1,280 by 720, then the window made 835 high | S | the canvas made anew at once, black; the next frame fills it | a stale strip left by a change of the window's size |
| 8 | all at once | M | pale in the first three readings, then none | the plain load on a second way of drawing |
| 9 | all in but the canopy; the mouse up in 16 steps of 20 px | M | a top field and one run of 31 to 68 rows under a thin dark line, at rows 617 to 672 at 280 px; pale above it | a band, dark above, from that state tilted up |
| 10 | the same state left 120 frames, then the mouse up in 14 steps | M | the same; the run at rows 556 to 601 at 280 px | the same after the walker's travel has begun |
| 11 | the same state, the page's own state read each step | M | the walker travels by itself under the line | nothing; it found point 6 |
| 12 | the same state left 453 frames, no input | M | rows 694 to 746 at a mean of 47 to 73 of 255 throughout; the walker stands from tick 604 | a band that comes with the walker's travel, view straight |
| 13 | files one by one, 90 of them | M | 183 readings, the lowest pale row 497 | as probe 2, on a second way of drawing |
| 14 | the whole world in; the mouse up 320 px, down 720 px; the wheel | M | no pale row | as probes 4 and 6, on a second way of drawing |
| 16 | on main fb5b11846 (the landing mended), at two device pixels a CSS pixel, the canvas 2,377 by 1,550: all in but the canopy, then 450 frames with no input (added 5:05 AM MT, Dec 12) | M | pale only in the first two readings (canvas rows 0 to 865, then 0 to 239, 303 to 350, 611 to 801: the window's rows 0 to 466, then up to 432); in the thirty readings after, no pale, solid, white or flat bright row; the window's rows 694 to 746 (canvas rows 1,288 to 1,386) at a mean of 51, least 16, most 225 in all thirty; the page's tick 0 at every reading, the walker standing where it began | a band at ratio 2 in that state, view straight, on this way of drawing |

Probe 15 was the deputy's, not mine (taken back 5:08 AM MT, Dec 12: this paper said for some minutes that no probe 15 was
run). STATED by the deputy's notes n4327 and n4348: this script unchanged, once, on the staged copy of the
published head 2f62d0b37 at a local address on the deputy's machine, in probe 12's state: 453 frames, rows 694 to
746 pale in none. Its lines are not in my files.
Probe 16's M is STATED, not read: it ran with the flag of probes 8 to 14 (--use-angle=gl), and the first line of
its output, which names the drawer, was not kept.
Probe 16 is the one probe at ratio 2 the lead allowed (the deputy's notes n4362 and n4409). Its lines: red-green/band/probe16.txt.
It differs from probe 12 in three things at once: the head (main fb5b11846, where the walker no longer travels
under the line), the ratio (2) and the canvas' size. It does not show the band; it does not show why a checker saw one.

Not ruled out by any of them: a state between those drawn (other files in, another tick of the walker's travel,
a pointer path with a turn in it), and a graphics card's drawing.

## What would count as proof

Of the cause: one reading in which the band is there, with the state that made it. That is, on the blocked head
f4be589b9 (before the cover), in a window of 1,280 by 835, a frame taken while the loading line stands whose
rows 694 to 746 (give or take ten) are pale over more than half the width while the 40 rows above and the 40
below are not, read both ways: the canvas' rows counted in the page, and the window's own capture counted the
same way, since a band that is in the capture and not in the canvas is the page's and not the drawing's. With
it, written down: the machine, the renderer by its own name (WEBGL_debug_renderer_info), the device pixels a
CSS pixel, the files that were in, the world's tick, and the pointer's path; and the same state giving the same
rows a second time. What we lack is the checker's side of that: its window's size and ratio, its renderer, how
many seconds after the address it took its picture, and whether its pointer moved. Any of these from the
platform narrows the states to draw; without them the search is over states no one has named.

Of a mend: the proving state above, on the same machine, renderer, size and ratio, read the same two ways,
before and after: before, the band's rows pale; after, no row of the window's capture more than half pale
outside the loading line's own box in any frame while the line stands, over a load slowed file by file, and
the scene there in the first frame after the line goes. Without a proving state no mend of the cause can be
measured. What is measured today is the guard: batch 136's cover, by which nothing of the scene shows under
the line whatever the state (its case in tests/core/page.test.mjs).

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
