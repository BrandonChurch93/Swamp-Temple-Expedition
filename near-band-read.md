# Near's band mend, read by engine as text (the deputy's notes n4190 and n4199)

engine_builder, 1:27 PM MT, Dec 11, 2026. Branch agent/scenes-near-band, head 98357acf572c69a5df896203b635d6f181d56e20, three commits on main d67d8569092bb61f3da1780f36d3dcb621ba5464. Read: git diff of main against that head, as text. No picture opened, no page opened by me.

## Answer: YES for my files, with four things to know

## What changes (MEASURED, git diff --numstat)

| File | In | Out |
|---|---|---|
| index.html | 2 | 2 |
| src/capture/desktop.ts | 10 | 2 |
| src/capture/pause.ts | 7 | 2 |
| tests/core/page.test.mjs | 148 | 0 |

## index.html

- Only the two rules of the start panel change. The panel gains box-sizing, height 56px, max-width 360px, its own colour and color-scheme dark; its place (right 0, bottom 24px) and its background are as before. The button gains appearance none, a height of 36px, a width of at most 200px, a border, a background and a colour of the page's own palette.
- No other rule, no element, no id and no script line changes. The canvas, the list, the stats line and the notice are untouched.
- tests/core/lines-readable.test.ts, which reads these rules as text (bottom given, no top, no inset), is green on the head (below).

## src/capture

- desktop.ts: the row of the list is now made by one exported function, keyLine, and the width of the keys' column is the exported KEYS_WIDTH. keyLines() gives the same lines as before: the same padding by the same width (read; and the four node files that read keyLines are green).
- pause.ts: PAUSE_LINE is made by keyLine('P', ...): "P", 33 spaces, two spaces, the same words. 93 characters, under the list's 96, so it stays one line.
- pause.ts now loads desktop.ts. No ring: desktop.ts loads contract (types), hand-rest and mouse-held, not pause. desktop.ts touches no page at load (the node files load it).

## tests/core/page.test.mjs

- One hunk, after the close of the part world.sound and before the file's last check of PAGE_PART: 148 lines in, 0 out. No old case is touched. My lines 4822 to 4827 are untouched.
- Nine cases in a new block: six of the canvas in its box at 1280 by 745, 768, 800 (no headset, and a headset offered by a stub set before the page's scripts); one of the start panel's box and paint; one of the list's second column, the P row and no blank line.
- The helpers it calls stand in the file with those arguments: openAt(query, init, size, site), frameShownAt(page, size, after), waitOnPage, SIZE. node --check: ok.
- With my turn of the sound case (33a1592db3fee0c5bf4a4e69d833be65bec45fa0, not landed): git merge-tree gives a tree with no conflict (7d9813da14a6b0414b39b3ec720dd944687448d6), and the merged file passes node --check.

## The four things to know

1. The new block is named 'window', the name of the part at line 521. Vitest lets it; PAGE_PART=window now runs both: 23 cases, 225.69 s in near's own log (STATED, near's proof-05-window.log on agent/scenes-near-report 85cc665de4d880074490c1159bd669f2d7275475). A slice by part of the name window grows by nine cases; the whole file by the same nine.
2. pause.ts says in its head that it "holds only that rule" and reads no device; it now loads the desktop's file for one function. It works. A lighter home for keyLine would be key-list.ts, which already holds the list's laying; not needed for this batch.
3. The panel's height is fixed at 56px. Its two things fit today (near's case holds each inside the panel). A third thing in the panel would need the number changed, and the case says so by name.
4. What the diff does not prove: near's own paper calls the cause LIKELY (the browser's bare near-white button), not proven; whether the platform's check lets the page by is UNKNOWN until the publish is tried. The third finding (uneven blank lines) has no line in the list's text: near measured 0 blank lines, and the new case holds that.

## What I ran on the head (MEASURED; out/work/wt-play, then put back to 609b3e776)

- npx tsc --noEmit: rc 0 (red-green/N-band-tsc.txt).
- npx vitest run of desktop, hint-tell-form, look-keys, turn-keys, pause, lines-readable (tests/core): 6 files, 47 cases, all green, rc 0 (red-green/N-band-keys.txt).
- NOT RUN by me: the page file, in part or whole. It waits for the deputy's head (n4199, item 3).
