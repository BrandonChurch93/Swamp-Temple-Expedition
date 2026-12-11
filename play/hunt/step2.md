# n4209, the band hunt, near's steps 1 and 2 (Dec 11, 2026)

WHO scenes_near_builder. HEAD main f4be589b9cfe6b5724f8ab36e16ead31f271034b, my build of it (`ste-pairs/dist`, mode working,
plain list sha256 051aa3fc...), served on 127.0.0.1 by tools/lib/serve.mjs, the plain address, headless shell, ratio 1.
All MEASURED unless marked. No picture was written or opened: every capture was read as numbers in memory.

## Step 1: the window
`hunt1.mjs`: height stepped 700 to 1,100 by 1 at widths 1,280 and 1,024 (the list 721.56 wide, 416 high, 24 from the foot,
22 lines of 18). The rows "Q, held, and the mouse" (line 17) and "Mouse wheel" (lines 18 and 19), letters' boxes:
834 -> y 694 to 744; 835 -> 695 to 745; 836 -> 696 to 746. Tested at 1,280 by 835.

## Step 2: through a slowed load
Slowed by the browser's own network limit (CDP Network.emulateNetworkConditions).

Run A (`hunt2.mjs`, 1,500,000 bytes a second, 40 ms): a capture asked every half second. The page's own thread is busy
for many seconds at a time while the world loads and an asked capture waits on it: 12 samples in 446 s. Table:
`hunt2-a835.log`. Three captures of the whole page beside the window's: all 1,280 by 835, the same size as the window
(scroll height 835 of 835 in every sample). No band.

Run B (`hunt3.mjs`, 3,000,000 bytes a second, 40 ms): every picture the compositor presents, read as it comes (CDP
Page.startScreencast), and beside it the page's facts every half second where it answers. 63 pictures in 584 s, one for
every frame the page showed (frames 2 to 63); the load had not ended at my cap of 540 s (the loading line still up; the
reading of every picture slows the machine). Table: `hunt3-a835.log`.

THE BAND SHOWS IN NO SAMPLE.
- Rows over half white (all channels >= 240), whole window: none, in all 63 pictures and all 12 samples.
- From row 600 to the foot: the most white share of any row is 0 in pictures 0 to 60, and 0.94% and 1.64% at y 600 in
  pictures 61 and 62.
- Mean of the least channel beside the list (x >= 722), rows 654-688 | 694-746 | 752-786: 65|55|45 in the first frames,
  falling to 31|30|27; it falls evenly down the picture, no step at the band's rows. Under the list, read on the first row
  of each line (free of letters), rows 693, 711, 729, 747: 20, 18, 19, 17 in the first frames; 8, 10, 9, 7 at the end.
- Under the five points at row 720 (x 64, 352, 640, 928, 1216), every sample: canvas#view < div#stage < body < html.
  (The list is not named at x 64 because it takes no pointer; it crosses the rows: pre#keys [0, 395, 721.56, 811].)
- #flash: box 0, 0, 1280, 835, white, opacity 0 in every sample.
- Document scroll height 835, window 835, ratio 1, in every sample.
- Canvas: box 0, 57.5, 1280, 777.5 with buffer 1,280 by 720 until the first frame (about 1 to 3 s: the canvas of
  index.html, 720 high, centred, black above and below it); from the page's frame 2 on box 0, 0, 1280, 835, buffer
  1,280 by 835.

## What the pictures do show (leads, they hold nothing)
1. THE FIRST FRAMES ARE PALE. Pictures 2 to 5 (7 to 15 s; the page's frames 2 to 5, list up, loading line up): the upper
   46% of the canvas has a mean least channel of 211 to 220 (302 to 340 rows of mean 200 or more), and up to 29% of a
   row at or above 240 (y 156 to 164). Across the whole width it stands as two pale strips: rows 57 to 100, between
   #hint (24 to 57, not the whole width) and the loading line (100.19 to 155.19, black), and rows 155 to about 390.
   Pictures 6 to 21 (19 to 102 s): the same rows at a mean of 148 to 174. From picture 22 (111 s) on: 119 to 121.
   So the canvas draws a near-white sky or sheet before the world is whole. It is not at rows 694 to 746 in this window.
2. Where the pale part ends hangs on where the head looks: the page turns and tilts the view with the mouse while it
   moves over the page. A browser with a pointer (the platform's) may hold another tilt than mine, which has none.
   NOT MEASURED yet.
3. 835 is an odd height for a headless window. A window of 1,280 by 960 with about 125 rows of the browser's own bars
   gives it: the platform's browser may be a full one, drawn another way than my headless shell. NOT MEASURED yet.

## Step 3
Not begun: with no band there is no maker to hide.
