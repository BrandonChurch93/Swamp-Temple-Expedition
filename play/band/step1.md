# Near's step 1 for n4190 and n4193: the built page measured by code (1:10 PM MT, Dec 11)

WHO scenes_near_builder. No picture written, opened or judged: a capture is read as numbers in memory only. Nothing mended in this step.

THE PAGE: my own build of main 609b3e776dda2c86e8b919e66a4d820374f52740, `npm run build -- --mode working`, RC 0 (build-609b3e776.log), 703 files. Served by tools/lib/serve.mjs, opened by tools/lib/browser.mjs (the tools' headless shell, processors alone, device ratio 1), the plain address, no word in it. All MEASURED unless marked.

THE WAY: probe2.mjs (no headset offered; one page loaded at 1280x745, resized to 768, 800 and back to 745; read at once after each resize and 600 ms later; then the start panel shown by taking the attribute hidden off) and probe4.mjs (a headset offered by a stub). Raw: probe2-609b3e776.json and .log, probe4-609b3e776.json and .log. The first probe (probe.mjs, three pages loaded one after another at the three sizes) was ended by me after six steps, being too slow on this machine; its six lines stand in probe-609b3e776.log and say the same.

THE STUB (n4193): set before any script of the page runs: `Navigator.prototype.xr` answers `isSessionSupported(...)` with true and gives no session. The page's own code then shows the panel (`#startPanel.hidden` is false; src/capture/interface.ts, `sessionOffered`): nothing is taken off by hand. Without the stub this browser has navigator.xr, answers isSessionSupported('immersive-vr') with false, and the panel stays hidden. Whether the platform's browser is offered a headset: UNKNOWN.

## 1. The start panel, a headset offered by the stub

| window | #startPanel left, top, right, bottom | button#enter | label |
|---|---|---|---|
| 1280 x 745 | 964.67, 665.5, 1280, 721 | 978.67, 675.5, 1131.97, 711 | 1145.97, 682.5, 1266, 704 |
| 1280 x 768 | 964.67, 688.5, 1280, 744 | 978.67, 698.5, 1131.97, 734 | 1145.97, 705.5, 1266, 727 |
| 1280 x 800 | 964.67, 720.5, 1280, 776 | 978.67, 730.5, 1131.97, 766 | 1145.97, 737.5, 1266, 759 |

(800: measured with the attribute taken off by the probe; the stub's own reading at 800 is in probe4-609b3e776.json when that probe ends. 745 and 768: by the stub.)

- The panel: 315.33 wide, 55.5 high; its bottom is the window's height less 24, its top the height less 79.5. Background rgba(0, 0, 0, 0.7), colour rgb(216, 210, 192), no border, font 13px/19.5px system-ui, padding 10px 14px.
- The button "Enter with a headset": 153.3 wide, 35.5 high. Background rgb(239, 239, 239), colour rgb(0, 0, 0), border 2px outset rgb(0, 0, 0), appearance auto, colour scheme normal: the browser's own unstyled button (index.html gives it a font and a padding only).
- The label "Smooth turning": 120.03 wide, 21.5 high, no background, colour rgb(216, 210, 192); its checkbox 13 by 13, appearance auto.
- The help list #keys: left 0, right 721.56, 416 high, bottom the window's height less 24 (the same line as the panel's bottom), background rgba(0, 0, 0, 0.7).
- In a window 769 high (perform, 8:17 AM): the panel y 689.5 to 745. The check's band: y 694 to 745.

elementsFromPoint along y 694 to 745, every second x (the list and #flash have pointer-events none, so they are read by their boxes):
- 745 high: over the list (x 0 to 721.56) canvas#view, with #keys over it down to y 721; left of the panel (x 721.56 to 964.67) canvas#view alone; in the panel (x 964.67 to 1280, y 694 to 721) #startPanel, with button#enter at x 978 to 1131, y 694 to 711, the label at x 1146 to 1265, y 694 to 704; below y 721 canvas#view alone.
- 768 high: the same columns; the panel over y 694 to 744, the button y 698.5 to 734, the label y 705.5 to 727; #keys over the list down to y 744.
- 800 high: the panel from y 720.5 on, the button from 730.5, the label from 737.5; above them canvas#view alone; #keys over the whole strip of the list.

A capture of the window read as numbers, the strip y 694 to 745 right of the list (28,458 pixels), pixels whose least channel is 235 or more:
- no headset offered: 0 at 745, 0 at 768, 0 at 800 (mean light 33 to 42 of 255, brightest 76 to 115); over the list 0.
- a headset offered: 2,184 at 745 (the button's rows 694 to 711), 4,559 at 768 (the whole button), 1,964 at 800 (its rows 730.5 to 745). Over the list 0.
- So the button is the one near-white thing of the strip: 153.3 px of the 558 px right of the list, 16 in 100 of the strip's pixels at 768.

## 2. The canvas, no headset offered and offered

At 1280 x 745, x 768, x 800: at load, at once after a resize and 600 ms later: canvas#view = #stage = the window; the gap is 0 on every edge (canvas to box, box to window). The document does not scroll (scrollHeight = the window's height). At once after a resize the drawing size is still the old one (1280x745 in a window 768 high), 600 ms later the new one. The canvas's own pixels in the strip: 0 near-white in every step. A capture asked for in the same breath as the new size: 0 near-white in the strip and in the rows the window gained.
Behind the canvas: html and body rgb(0, 0, 0). #flash: the whole window, rgb(255, 255, 255), opacity 0.
One oddity: in a window 745 high elementsFromPoint gives nothing at y 744.5 (the last row); the boxes cover it.

## 3. Is the band on the page

- As a solid white band across the scene: NO, in neither state, at none of the three sizes (the numbers above).
- What it is: LIKELY the start panel, seen where a headset is offered. It is the only thing in that strip beside the canvas and the list; its bottom lies on the list's bottom line; at 768 or 769 high it runs y 688.5 or 689.5 to 744 or 745, the check's 694 to 745; its button is the only near-white thing. Not proven: the white is 153 px wide, not the whole strip, and the panel's own ground is dark, not light.

## 4. The list of the keys (findings 2 and 3)

The list as the page holds it: 22 lines, 0 blank. The box holds 22 lines of 18 px exactly (416 high less 20 of padding).
- 14 rows of keys begin what the key does after 36 characters (the longest key, 34, and two spaces); the 7 lines that go on begin after 36 spaces.
- The P row (line 22): "P  holds the walk still, and lets it go on at the next press": after 3 characters. Finding 2 is REAL. Cause: src/capture/pause.ts line 14 writes the row by hand; src/capture/desktop.ts keyLines pads the others.
- Finding 3: no blank line stands in the list. The rows take 3, 2, 2, 2, 1, 1, 2, 1, 2, 1, 2, 1, 1, 1, 1 lines; lines end after 39 to 96 characters. What the check called uneven blank lines is not in the text: UNKNOWN what it saw; the rows' unequal line counts and the P row out of its column are what the numbers show.

| line | characters | words begin after | the line's first 40 characters |
|---|---|---|---|
| 1 | 93 | 36 | `Mouse                               look` |
| 2 | 93 | 36 | `                                    not ` |
| 3 | 49 | 36 | `                                    over` |
| 4 | 91 | 36 | `W A S D, or the Up and Down arrows  walk` |
| 5 | 72 | 36 | `                                    face` |
| 6 | 94 | 36 | `Left and Right arrows, held         turn` |
| 7 | 83 | 36 | `                                    does` |
| 8 | 93 | 36 | `I and K, held                       tilt` |
| 9 | 46 | 36 | `                                    same` |
| 10 | 39 | 36 | `Shift, held                         run` |
| 11 | 86 | 36 | `C, held                             lowe` |
| 12 | 94 | 36 | `Left mouse button                   clos` |
| 13 | 78 | 36 | `                                    next` |
| 14 | 63 | 36 | `Right mouse button                  the ` |
| 15 | 92 | 36 | `E, held, and the mouse              aims` |
| 16 | 65 | 36 | `                                    view` |
| 17 | 77 | 36 | `Q, held, and the mouse              aims` |
| 18 | 96 | 36 | `Mouse wheel                         reac` |
| 19 | 42 | 36 | `                                    near` |
| 20 | 77 | 36 | `R                                   brin` |
| 21 | 60 | 36 | `H                                   show` |
| 22 | 60 | 3 | `P  holds the walk still, and lets it go ` |
