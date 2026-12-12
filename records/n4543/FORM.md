# The cap's form, built (the deputy's note n4543)

Written 8:26 AM MT, Dec 12, 2026. Head `agent/hands-lidform` 79203ac47: ONE commit on f094c9580 (the lid's colour with main 1b9ffa497 merged in). Bends no kit sentence; changes what no test proved; one case added.

## What changed

- The crown of the lid's profile lowered from 0.966 to 0.951 of the body's height; the rim's three points stand; the points over the rim's top keep their radii and 0.5833 of their rise.
- MEASURED on the built file (`form.txt`): the cap 11.10 mm high over 76.32 mm wide = 0.145 (before 0.204; T-B 0.144). The rim 4.80 mm = 0.063 as before (T-B 0.054). The crown's rise over the rim's top 0.083 of the width (before 0.142; T-B 0.091).
- The wire ring follows the crown by the script: its row of the record keeps every number but the crown (0.0102 to 0.0147 m under the hang) and its height over the crown (0.007587 to 0.008113 m: the same lift on a flatter crown).
- No hold moves: the lantern hangs by the bail; `glb.txt` compares the file's rows with the colour's.
- The lantern's shape changed, so its sheets are laid out anew: `lantern-tin.colour.png`, `rusted-tin.colour.png`, `tool-brass.colour.png` are redrawn. By `glb.txt` the tin's, the brass's, the copper's and the flame's rows of the file stand number for number; the rust's points move (the cap and the ring); the glass keeps its points and its places on the sheet move, as with every change of the lantern's shape.
- Files against f094c9580: parts/PARTS.json (by the command), lantern.glb, models.json, the three sheets, src/hands/model.json, src/hands/parts.json (the bake's commit), src/hands/REPORT.md (one line), tests/hands/lid-ring.test.mjs (one case added).

## The test

- One case added to `tests/hands/lid-ring.test.mjs` (already a line of the quick list): the record's cap inside the aim the script was given (0.13 to 0.16 of its width), the record's two rows naming one crown and one width, and the built file as the record: its width, its rim's under edge the cap's height under the crown, its rim as thick as written, nothing over the crown but the ring.
- Red first, 8:17:16 AM MT: `red.txt` (1 failed, 3 passed: the record names no lid). Green after: 4 of 4.

## Runs (MEASURED)

- tsc rc 0; `npm run parts` rc 0; `npm run parts -- --check` rc 0 (8:26:22 AM MT, after the report's line).
- My quick list: 42 files, 417 tests, rc 0, 117 s, least free disk 656 MB (8:25:26 AM MT). It ran on the tree before the commit and before the one line of src/hands/REPORT.md; no file of the list reads that file.
- `src/walk/person-coarse.test.ts` NOT run: the head touches the lantern's file, its sheets and the hands' record only.
- Bake commits on `agent/hands-bake`: 46fd3bc6 (the cap), 833e426d (a slip of mine mended: the cap's line of the record ended in a written backslash-n, which put the ring's line into a comment; caught by my own test before any push of the head), a53f7e34 (the rim counted from 0.94 of the widest radius, so that its under edge is of it). The built file is the same byte for byte over the three. Takes k196f (a bake with nothing changed, after a failed edit), k197f, k198f, k199f: 8 MB each on the memory disk, nothing removed.

## Pictures (unmarked, laid side by side)

- `form.pair-close.png` (1320x440): before (the colour's head) | after | T-B, the lid close.
- `form.pair-phone.png` (582x495): before | after, the lantern at the phone's own size.
- The still: `out/work/hands/n4425/trial-f199.png` (phone, 1360x765).
- What I see, not a score: the cap is lower and nearer T-B's; its tone is as before; the ring's far side now stands clear of the crown and reads paler against the dark behind it. The box numbers of the dome's light are not comparable across the two stills: the box is fixed and the cap moved under it.
