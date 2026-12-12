# The pale froth on the near water (n4418 point 3, n4430 point 3)

Room waters, Dec 12, 3:23 AM MT. Nothing is scored here.

Branch `agent/roomwater-foam-pale`, from main 0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd, no merge. Head
4a8751f8b0f8b3fe6b12b8e1bcb0d8a5d2453fa5. Two commits, `config/look.json` alone, no test file touched:

- fad9cad69fc1b991a746fadff21ed1fbd7fe6d82: `water.risen.foamColour` 0.8, 0.72, 0.58 to 1.84, 1.66, 1.33 (the same
  tan, 2.3 times over). This is the take as n4418 asked it: the colour alone.
- 4a8751f8b: `water.risen.foamStretch` 2.5 to 1 and `foamSoft01` 0.12 to 0.3. Added because the colour alone
  shows what n4430 forbids (below). Each note keeps every sentence it had and has its reason appended.

## What is bent, named plainly

- `foamColour` is over 1. Its own note calls it "the share of the light on it that comes back", and a share over
  1 is no share: the number now stands for the foam's share times light that the sheet's line does not give the
  foam. The note says so. The reader takes it as it stands (look.ts, three finite numbers, no clamp); the pool and
  the sheet do not clamp it; no line of either is changed. The bound of n4389 (0.9, 0.84, 0.72) is lifted by n4418
  for the rising sheet alone. No kit sentence names it (searched kit/ for the words; found none).
- `foamSoft01` 0.3 turns back the near foam's own step of batch 165 (0.3 to 0.12, "hard rims").
- `foamStretch` 1 goes on past the trail's step of batch 158 (4 to 2.5): the patches are as long as wide, and a
  foot's foam no longer trails down the run. The reader allows 1 ("as long along the run as across it (1) or
  longer"). The shader's own remark still says "patches drawn out along the run": at 1 they are not.
- No standing case changed, none red. No case added: nothing in the list draws a picture, and the three numbers
  are held by no sum I could make honest. The case of batch 165 (a turn of the foam under a quarter of the
  picture's width) and the trail's case stand and are green.

## Why the shape went with the colour

With the colour alone (fad9cad69) the pale patches, 2.5 times as long as wide along a run that comes straight at
this low eye, read to my eye as pale wedges and streaks toward the viewer: what n4430 names in the held take and
forbids here. The still is kept beside main: `foam-pale/escape.test-main-0b1baf1ec-beside-colour-alone-fad9cad69.png`.
At 1 the patches lie level across the picture.

## Measured (MEASURED; 1280 by 720 stills, preview tier; phone.py at 390 across, lines.py at 640 across)

Near water is the box 0.1 0.8 0.9 0.98 of the picture. "turn": how much the lines' direction differs from place to
place (0 is all one way).

| still | foamColour, stretch, soft | pale over 140 | luma | saturation | step down / across | lined / turn |
|---|---|---|---|---|---|---|
| main 0b1baf1ec | 0.8 0.72 0.58; 2.5; 0.12 | 4.1% | 83.3 | 0.53 | 9.12 / 5.14 | 0.70 / 0.30 |
| trial pa c7ec10b98 | 1.5 times; 2.5; 0.12 | 5.1% | 92.3 | 0.51 | 11.55 / 6.13 | |
| trial pb 2754563fb | 2 times; 2.5; 0.12 | 21.9% | 99.5 | 0.49 | 14.06 / 7.11 | |
| trial pc 24e8c16e7 | 3 times; 2.5; 0.12 | 34.8% | 110.5 | 0.47 | 18.38 / 8.69 | |
| colour alone fad9cad69 | 2.3 times; 2.5; 0.12 | 27.5% | 103.3 | 0.48 | 15.52 / 7.65 | 0.80 / 0.22 |
| trial q1 2f287841f | 2.3 times; 1; 0.12 | 23.1% | 102.9 | 0.48 | 17.30 / 7.02 | 0.81 / 0.09 |
| trial q3 fa20d246a | 2.3 times; 1.5; 0.3 | 22.0% | 110.5 | 0.44 | 13.44 / 5.80 | 0.80 / 0.12 |
| THE TAKE 4a8751f8b (the bytes of trial q2 aa829469d) | 2.3 times; 1; 0.3 | 19.8% | 108.9 | 0.45 | 14.49 / 5.66 | 0.81 / 0.09 |
| S13 (0.35 0.84 0.85 0.98) | | 26.5 to 30.0% | 115 to 118 | 0.32 | 15.2 / 8.7 | 0.65 / 0.10 |

Elsewhere on the sheet, main to the take: the whole water (0 0.76 1 1) luma 85.6 to 112.0, pale 5.3% to 20.2%; the
strip at the falls' feet (0.1 0.76 0.9 0.8) luma 119.9 to 142.4, pale over 140 19.2% to 41.8%, over 170 11.8% to
15.3%. The near water's dark places: under 40, 5.3% to 1.8%; under 25, 2.2% to 0.9%.

## What it does not reach, and what goes the wrong way

- The pale share is 19.8%, under S13's 26.5 to 30.0%: the soft rim and the round patch each cost some (27.5% with
  neither). A paler number would close it; I took the lower.
- The fine detail across the picture is 5.66 against S13's 8.7 (main 5.14).
- "lined" rises, 0.70 to 0.81 (S13 0.65): the near water is more level bands than before.
- The whole sheet is lighter by 26 of luma, and less brown (saturation 0.53 to 0.45): it turns back, in the
  picture, the dark brown that batch 155 gave the sheet, though no number of batch 155 is touched (the water
  between the foam is as it was). The feet's band is paler too.
- Every room the flood stands in takes the three numbers; only the hall was drawn. Foam under a shaft's own light
  is 2.3 times as bright as before as well: in this still the lit patch at the right foot was white already.
- The dark oval, the blotch, the streaks and the hard line at the feet stay as in main.

## Tests

The list at 4a8751f8b: 79 files of 79, 706 cases of 706, exit 0 (main has the same 706); `npx tsc --noEmit -p .`
exit 0. `npm run parts` not run: no merge on this branch.

## Stills (unmarked, 1280 by 360, 640 each half)

- `roomwater-play/q2/foam-pale/escape.test-main-0b1baf1ec-beside-take-4a8751f8b.png` (main left)
- `roomwater-play/q2/foam-pale/escape.test-take-4a8751f8b-beside-S13.png` (the take left)
- `roomwater-play/q2/foam-pale/escape.test-main-0b1baf1ec-beside-colour-alone-fad9cad69.png` (main left)

## The dark oval, read only (next)

READ in pool.ts: the sheet shows the mirror times its share (which falls steeply where the surface turns toward
the eye) plus the silt's own light times the rest. The oval's place mirrors the bright far opening, so it is not
the mirror that is dark there. RECKONED, not traced: it is a ripple's face turned toward the eye, where the mirror
gives way to the silt, and the silt under the hall's even light is near black (siltColour 0.22, 0.15, 0.09 at
siltSoft01 0.35). In the held take it was smaller with rippleSlope 0.15 and siltSoft01 0.6. The number that
leaves main's ripple lines alone is siltSoft01.

Free MB at this hour: work 2793, memory 3593.
