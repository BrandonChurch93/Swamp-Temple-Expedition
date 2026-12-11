# The band: near's hand-in (n4190, n4193), written 1:25 PM MT, Dec 11, 2026

No kit sentence bent. No test's proof changed: the page test gains lines only (148 in, 0 out against main d67d85690).
Everything below is MEASURED on my machine unless marked. No picture opened; no look judged.

## The branch

- `agent/scenes-near-band`, head 98357acf572c69a5df896203b635d6f181d56e20, three commits over main d67d8569092bb61f3da1780f36d3dcb621ba5464 (main had not moved at 1:19 PM MT; nothing to merge).
  - 7ed2bbfcc and ae0dfb6bf: the page cases alone (the red showing was run on ae0dfb6bf).
  - 98357acf5: the mend.
- Files, lines in and out against main:
  - tests/core/page.test.mjs: 148 in, 0 out. One new part, `window` ("the page in a window"), after the file's last part (`world.sound`), before the file's closing check of `PAGE_PART`. Lines 4822 to 4827 untouched.
  - index.html: 2 in, 2 out (the two rules `#startPanel` and `#startPanel button`).
  - src/capture/desktop.ts: 10 in, 2 out (`KEYS_WIDTH`, `keyLine(key, does)`; `keyLines()` makes its rows by it).
  - src/capture/pause.ts: 7 in, 2 out (`PAUSE_LINE = keyLine('P', ...)`; it now imports `keyLine` from ./desktop.ts, a plain function of two strings).
- No config number added or changed. parts/PARTS.json not written. No row's state changed.

## What the mend sets, by number

1. Finding 2, the P row: its words began after 3 characters; they now begin after 36, as the other 14 rows' do (the longest key is 34 letters, then two spaces). The line is 93 characters, inside the list's 96; the list keeps its 22 lines.
2. Finding 3, blank lines: the text had none (0 of 22) and has none. Nothing mended; the P row case holds "no line is blank". What looked uneven is LIKELY rows of 1, 2 and 3 lines (STATED, not judged).
3. The start panel (finding 1, LIKELY the band, not proven): it stays shown where a headset is offered, at the window's right edge, 24 px over its foot. New: `box-sizing: border-box; height: 56px; max-width: 360px; color: #d8d2c0; color-scheme: dark`. It was 55.5 px high and is 56.
   Its button: was the browser's bare button (ground rgb(239,239,239), words rgb(0,0,0), border 2px outset, appearance auto, 35.5 px high). Now `appearance: none; box-sizing: border-box; height: 36px; max-width: 200px; margin: 0; border: 1px solid #9a947f; border-radius: 0; background: #2a2820; color: #d8d2c0; white-space: nowrap; cursor: pointer` (padding and font as before). Computed: ground rgb(42, 40, 32), words rgb(216, 210, 192), border 1px solid rgb(154, 148, 127). The colours are the page's own (#d8d2c0 the page's words, #9a947f the stats line's words).
   Not hidden, not moved off the window, not made to be seen through: the case holds `hidden` false, display not none, visibility visible, opacity 1.

## The page cases (part `window`, 8 cases; world scene, live, the light site of the tests)

- The stub: an init script, run before any script of the page, gives `Navigator.prototype.xr` a getter whose `isSessionSupported` answers true and whose `requestSession` gives none. The page's own code then shows the panel.
- Cases 1 to 6, the canvas: in each state (no headset offered; offered by the stub) at 1280 by 745, 768 and 800: the canvas fills #stage and #stage fills the window, gap 0 on every edge, at load, at once after a resize to the next size, and when a frame stands in the new buffers; the buffer is the window's size; the panel is away where none is offered and shown where one is.
- Case 7, the panel, offered, at the three sizes: shown; right edge 1280; bottom = height - 24; height 56; width at most 360; left edge at or right of the list's right edge; button 36 high, at most 200 wide; everything the panel holds inside it; the panel's ground rgba(0, 0, 0, 0.7) and words rgb(216, 210, 192); the button's ground, words, border and appearance as above.
- Case 8, the P row: every row begins what it does after (longest key + 2) characters, the P row named first; a line that goes on begins there too; no line is blank.

## Red before the mend (head ae0dfb6bf, `PAGE_PART=window`; play/band/red-tests-only.plain.log)

- RC 1; 23 cases of the two parts named `window`: 21 green, 2 red, 249 s.
- Cases 1 to 6 (canvas, both states): GREEN before the mend. The canvas filled its box and the window in both states: the canvas is not the fault.
- Case 7 (panel): RED: "at 1280 by 745: expected 55.5 to be 56".
- Case 8 (P row): RED: "begins what it does after 3 characters; the second column begins after 36".

## Proof on the mended head 98357acf5, one at a time (play/band/proof-*.log, each with WHO, HEAD, COMMAND, RC)

| step | command | RC | count | seconds | free MB before / after |
|---|---|---|---|---|---|
| 01 | npm run build -- --mode working | 0 | | 23 | 1,345 / 1,345 |
| 02 | npx tsc --noEmit | 0 | | 18 | 1,345 / 1,345 |
| 03 | node tools/parts.mjs --check | 0 | 2 stand-in, 344 built, 0 fallback, 2 ended | 15 | 1,345 / 1,345 |
| 04 | lines-readable, pause, papers, loading (tests/core) | 0 | 4 files, 30 cases | 3 | 1,345 / 1,345 |
| 05 | PAGE_PART=window tests/core/page.test.mjs | 0 | 23 of 23 | 226 | 1,345 / 2,026 |
| 06 | tests/core/page.test.mjs WHOLE, no switch set (PAGE_PART unset, WORDS_DUMP unset) | 0 | 1 file, 94 of 94 (the 8 new cases among them) | 1,523 | 2,026 / 2,026 (least seen 1,213) |
| 07 | tests/core/site.test.mjs | 0 | 15 of 15 | 95 | 2,026 / 2,025 |
| 08 | desktop, hint-tell-form, look-keys, turn-keys, papers (tests/core) | 0 | 5 files, 35 of 35 | 2 | 2,025 / 2,025 |

The page file ran whole on my machine: memory available 4,341 MB before it, least free disk 1,213 MB (floor 600). Blender is still away on the memory disk (/dev/shm/near-tools-n4190) for the measures of n4200 and n4202.
