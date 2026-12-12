# The small dark oval on the near water (n4430, point 3): read and measured, nothing built

Room waters, Dec 12, 3:31 AM MT. Two trial stills on scratch branches of my clone from main
0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd (not pushed). Nothing is scored here. This corrects what I reckoned in
`foam-pale.md` ("a ripple's face ... where the mirror gives way to the silt"): that was wrong.

## Measured (MEASURED on 1280 by 720 stills of the view escape.test, preview tier)

The oval's box: 0.44 0.79 0.62 0.88 of the picture.

| still | what differs from main | dark under 25 | dark under 40 | places under a luma of 12 (of 14,950) |
|---|---|---|---|---|
| main 0b1baf1ec | | 15.4% | 20.8% | 1,801, the darkest 0, 0, 0 |
| trial o1 ceccd6138 | siltSoft01 0.35 to 0.6 | 15.2% | 20.3% | |
| trial o2 55bad6b05 | siltSoft01 0.35 to 1 | 15.1% | 19.9% | 1,779, the darkest 0, 0, 0 |
| held take 80dc035a1 | rippleSlope 0.15, siltSoft01 0.6 | 10.7% | 16.2% | |
| the pale froth 4a8751f8b | foam pale, round, soft | 5.3% | 8.4% | |

The black places stand at 596 to 754 of 1280 across and 591 to 618 of 720 down, in main and in o2 alike. In the
picture itself, straight over them (0.47 to 0.57 across, 0.56 to 0.68 down, the rows the oval mirrors), the mean
colour is 123, 116, 105 to 136, 129, 116: pale grey, the shaft's mist before the far opening.

## Read (READ, nothing changed)

- The silt's light does not touch the oval: with the whole of the room's even light on the silt (siltSoft01 1) the
  same places are black to the last digit. So there the sheet shows its mirror alone, and the mirror is black.
- src/world/pool.ts, `begin`: the mirror is the scene's group drawn turned over at the water's line onto a ground
  cleared to black. src/world/index.ts, lines 466 to 482: the room's air (the mist with the shafts in it,
  ./air.ts) is laid on the picture after that, as a pass of its own (`ctx.accumulate(air.passOf(...))`). The
  mirror never has it.
- RECKONED from the two above (the mirror's own picture was not opened or traced): the far opening, which the picture shows pale under the shaft's mist, stands in the mirror without the mist:
  dark stone or nothing, on black. The oval is the mirror of that opening, drawn round by the ripples.

## Whose it is

Not a number of `water.risen`. To have the mist in the mirror is a line of pool.ts or of the air's pass (look's;
the order of the passes is the world's). What the sheet's own numbers can do is hide it: foam is matte and lies
over the mirror. MEASURED: the pale froth takes the oval's darkest places from 15.4% to 5.3%; a calmer ripple
(the held take) from 15.4% to 10.7%, by drawing it smaller.
