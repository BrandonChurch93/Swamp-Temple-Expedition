# Report 114: a row for fallen leaves, worn by the heart alone (notes n4365, n4368, n4424 point 4; the lead's yes on ASK 59)

Written Dec 12, 2026, 2:53 AM MT (clock read at the writing), by hero_second_builder. Nothing here is marked built, complete or passed. The deputy looks and scores; my own look below is a trial only.

## The hand-in

- Branch `agent/hero-heart-leaf-row`, head `e24b7cc226c03498a44d889001da1cdbc84054e8`, one commit on main `0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd`. One file changed: `config/look.json`, 70 lines added, none taken out.
- No kit sentence is bent and no test proves anything else than before; no test file is new or changed.
- What is laid: the row `heart-leaf-litter` in `surfaces.byName`, directly after `leaf-litter`: a full copy of it as it stands on main, with `note`, `colour`, `colourNote`, `darkColour` and `darkColourNote` its own (MEASURED: the keys are the same in the same order; no other value differs). The unit `heart` in `surfaces.wearByUnit`, after `gate` and before `hands`: `leaf-litter` wears `heart-leaf-litter`.
- The numbers: `colour` [0.255, 0.174, 0.102] (leaf-litter has [0.085, 0.058, 0.034]); `darkColour` [0.066, 0.045, 0.027] (leaf-litter has [0.022, 0.015, 0.009]). Three times leaf-litter's in each part: the hue is kept. Starting numbers, free to tune.
- Not touched: the shared row `leaf-litter`; any glow (the row's `glow` is 0 as leaf-litter's); any light term; any value of light, sky or air.
- Laid by `lay-row.py` (here beside the paper), a text edit that keeps the file's own layout.

## What a visitor gains

On the heart's two floors the fallen leaves and twigs read as leaves lying on the stone, lighter than the paving's joints and shade, where on main they read as the dark of the stone they lie on. No other unit changes.

## Measures (MEASURED)

- Cases at the head: `tests/world/wear.test.ts`, `surfaces.test.ts`, `maps.test.ts`, `flooded-walls.test.ts`: 99 of 99 (`cases-e24b7cc22.log`); tsc RC 0.
- What the row changes in the still of `heart.test` (preview, 1280x720; `changed.py`, `measure-e24b7cc22.txt`): 37,163 pixels of rows 430 to 719 differ from main's still (10.0 % of those rows); no pixel above row 430 differs. Over the changed pixels the mean goes from 59 48 27 to 90 75 44; the rest of those rows stays 79 74 50 in both. Leaf over the rest, in linear light: 0.53 0.39 0.25 on main, 1.36 1.02 0.74 at the head.
- Draw cost, `pageDrawSeconds`: main 107.523; the head 107.303.
- Against S12 (`s12-leaves.py`: warm pixels of the lowest rows against the rest, out of the sun): S12 4.06 1.86 1.74; main 1.42 0.69 0.41; the head 1.99 1.11 0.82. This measure is crude and I say so: its mask (red over 1.25 green) takes fewer pixels as the leaves grow lighter (a trial at twice leaf-litter's colour gave 2.29 1.22 0.82 on more pixels), so it does not rise evenly with the number. The sunlit patches of S12 were not measured against.

## Read against each other

- The row keeps leaf-litter's hue. S12's leaves are more orange (mean out of the sun 76 54 28) than the head's (55 43 24 by the same mask). A redder colour would be a change of hue, which the words "leaf colour only" allow but which I did not make without a word: one take, the hue kept.

## Pictures (unmarked, 640 wide each half)

- Asked: `heart-test.take-e24b7cc22-beside-S12.640.jpg`
- Also: `heart-test.main-0b1baf1ec-beside-take-e24b7cc22.640.jpg`

## My look (a trial only; the deputy scores)

The litter on the paving now shows as light brown patches apart from the stone. It still reads as patches of ground, not as single leaves, and browner and duller than S12's orange leaves; the row can change the colour only, not the shape.

## Not run by me

The quick list whole; `tests/core/page.test.mjs`.
