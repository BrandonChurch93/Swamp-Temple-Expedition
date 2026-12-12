# The gloss of the risen sheet (b) and the black holes (d): words and measures

Written 5:39 AM MT, Dec 12, 2026, on the deputy's note n4475. Main = 71d40e9ccf1daebe74eea698f433e5c6baa55e41.
Nothing is built as a take and nothing is handed in: four trial heads, local only, and their stills. I score nothing.
MEASURED = by code on stills of the view escape.test (1280 by 720); READ = from the source at main; RECKONED = my sum.

## 1. What makes the shine (READ, src/world/pool.ts at main; the same file at 58c7a9b1a)

    shown = mirror * fres + siltColour * light / pi * (1 - fres) * (1 - kept);   foam: a matte skin mixed over it
    fres  = fresnelFloor01 + (1 - fresnelFloor01) * (1 - cosV) ^ fresnelPower
    light = soft * siltSoft01 + shafts * siltSun01

- The mirror's share is fres. Its two numbers are water.fresnelFloor01 0.04 and water.fresnelPower 7.5: every
  water's, not in water.risen. No risen number cuts it.
- There is no sheen: the sheet has no glint of its own (the file's head says so). All the shine is the mirror.
- The ripples' height is water.risen.rippleSlope 0.3 (the rooms have 0.2; batch 155 took it from 0.2). Their length
  is every room's (underRippleEveryM 0.55 m, roomRippleSecond), and how far they bend the mirror (rippleBend 0.1):
  the breadth of the bands is no risen number.
- The matte part is siltColour 0.22, 0.15, 0.09 times siltSoft01 0.35 of the room's even light: 0.077, 0.053, 0.032
  of the light comes back. Batch 155 took siltColour from 0.33, 0.23, 0.13 and siltSoft01 from 0.8 (0.26, 0.18, 0.10
  came back): the matte part gives back three tenths of what it gave before that batch.

RECKONED, the eye 7.8 cm over the water (camera y 0.275, water y 0.197): the mirror's share on flat water, and on
the ripples (two cosine swells of the slope, 20,000 places each):

    way off   row     flat   slope 0.15: mean, lowest tenth, highest tenth   slope 0.3            slope 0.5
    0.29 m    0.997   0.14   0.19  0.06  0.41                                 0.36  0.05  1.00     0.43  0.04  1.00
    0.40 m    0.918   0.24   0.32  0.09  0.69                                 0.45  0.05  1.00     0.49  0.04  1.00
    0.60 m    0.851   0.38   0.49  0.13  1.00                                 0.52  0.06  1.00     0.52  0.04  1.00
    1.00 m    0.799   0.56   0.61  0.19  1.00                                 0.57  0.08  1.00     0.55  0.05  1.00
    2.50 m    0.754   0.80   0.70  0.27  1.00                                 0.62  0.11  1.00     0.59  0.05  1.00

So at slope 0.3, at every row, a tenth of the places is whole mirror (the faces turned away from the eye: they show
the lit falls, rgb 124, 103, 76 in the still) and a tenth is next to no mirror (the faces turned to the eye: they
show the silt, which at 0.077 of a dim light is near black). Bright mirror bands beside black brown troughs, with a
smooth run between: that is the bronze. MEASURED in main's plain water (no foam) of the near box: brightest tenth
luma 145, darkest tenth 22, 6.6 to 1; the dark quarter of the whole box rgb 67, 45, 22.

## 2. The one change within my numbers: the silt gives back more of the room's even light

Trials from main 71d40e9cc, config/look.json alone, water.risen (tests/world/risen-water.test.ts 12 of 12 at g4):

    o2  siltSoft01 1                                   (drawn earlier at fb5b11846; the sheet's numbers are the same)
    g4  siltSoft01 1, siltColour 0.33, 0.23, 0.13      957f825f1efe6e9c25f8712fc9fc02f6564e1f8e   (the colour before batch 155)
    g2  siltSoft01 1, siltColour 0.4, 0.3, 0.2         cdc6ea3bc5607df87166ba7dd047c54b13ab043f
    g1  siltSoft01 1, siltColour 0.55, 0.44, 0.33      7cf663cca35a9309745c304ce385d5ddcde8c782
    g3  siltSoft01 1, siltColour 0.7, 0.58, 0.45       e68d45621d03427b3d0b0595c513740c3820ef37

MEASURED, near box (x 0.1 to 0.9, rows 0.80 to 0.98; S13: x 0.35 to 0.85, rows 0.84 to 0.98), gloss.py:

           luma   spread  middle half rgb   sat    bright quarter   dark quarter   over 130  under 40
    S13    118.5  43.3    139, 113, 92      0.34   206, 170, 136    77, 63, 51     38.2%     4.3%
    main    83.3  29.1    104,  81, 51      0.51   143, 117,  81    67, 45, 22      6.8%     5.5%
    o2      87.9  26.9    110,  85, 54      0.51   147, 119,  82    77, 52, 28      7.2%     3.6%
    g4      96.9  25.2    120,  94, 59      0.51   153, 123,  81    90, 65, 35      9.8%     3.0%
    g2     103.6  25.4    126, 101, 66      0.48   159, 129,  87    95, 72, 44     11.5%     2.8%
    g1     114.9  28.1    139, 113, 77      0.44   170, 142, 101    97, 80, 55     28.0%     2.7%
    g3     124.0  31.7    149, 125, 88      0.41   181, 155, 114    99, 82, 57     47.0%     2.6%

MEASURED, the same box split by main's own foam (foam = the places the foam's colour times 3 lifts by over 25,
41.5% of the box; plain water = the places it lifts by under 3, 38.8%):

           foam luma   plain water luma   its darkest tenth   brightest tenth   bright to dark   water darker than the foam
    main    91.1        72.4              21.8                144.9             6.6              78% of it
    o2      93.1        79.6              26.2                145.6             5.6              76%
    g4      97.3        93.1              31.7                148.7             4.7              63%
    g2     100.5       102.9              35.3                151.9             4.3              35%
    g1     106.3       119.3              40.7                158.7             3.9              19%
    g3     111.4       132.2              44.4                167.3             3.8              15%

What the measures say:
- The troughs lift and the bands stay: bright to dark goes from 6.6 to 4.7 (g4) and 3.9 (g1). The mirror itself is
  as it was (the brightest tenth rises a little, the matte part under it).
- g1's middle half is S13's in red and green (139, 113 against 139, 113) and short in blue (77 against 92).
- From g2 on the water is paler than the foam on most of it: the foam (0.8, 0.72, 0.58, luma 91 to 111) turns into
  grey flecks on a paler ground. g4 is the last of the row at which the foam is still the pale part (63%). Past it
  the foam's colour would have to rise with the silt, and its bound is 0.9, 0.84, 0.72 (foamColourNote).
- The flat share of the box (flat.py: spread over 7 by 7 places under 2.5) rises: 19.1% main, 32.0% g1, 39.7% g2:
  the matte part has no ripple of its own, so more of it is more even ground.

SEEN by me on the unmarked two-ups (I do not score): main beside g4: the dark brown troughs are a lighter orange
brown, the bands and rings as before, the foam still paler than the water. Main beside g1: a pale dull tan ground,
the rings kept, the foam as grey flecks like shadows; it could read as wet sand.

What it turns back, in numbers: batch 155 (flood-water) took siltColour 0.33, 0.23, 0.13 to 0.22, 0.15, 0.09 and
siltSoft01 0.8 to 0.35 on n4305 (the sheet is to read as water at phone size). g4 sets the colour back to the number
before that batch and the soft share past it (1, not 0.8). The held branch agent/roomwater-sheet-faults (80dc035a1)
had siltSoft01 0.6 with rippleSlope 0.15.

What my numbers cannot do: cut the mirror's share. That would be a new risen key read in src/world/pool.ts (a share
on fres, or a risen fresnelPower): the file is look's, and the mist in the mirror, which look is mending now, will
itself pale the mirror. The ripples' height does not cure it: at 0.15 the whole-mirror faces of the lowest row go
(highest tenth 0.41 for 1.00) but from 1 m on the mean share rises (0.61 and 0.70 for 0.57 and 0.62), and 0.15 was
the held sheet-faults take.

## 3. The black holes (d): two things (MEASURED, holes.py; box x 0.35 to 1, rows 0.88 to 1; dark = luma under 30)

           dark places   black (under 8)   brown (8 to 30)   in pieces over 200 places   largest pieces
    main   1,654         687               967               1,154                       930, 224, 86
    take   2,591         662               1,929             2,280                       1,063, 908, 309
    o2     1,156         670               486                 873                       873
    g4     1,019         647               372                 751                       751
    g1       945         608               337                 715                       715

- THE BLACK HOLE: one piece at x 0.60 to 0.63, rows 0.950 to 0.999: 930 places in main (605 of them under luma 8),
  908 in the take (571): the same hole in both. The silt does not light it (luma there 8 in main, 9 at siltSoft01 1,
  12 at g4, 17 at g1; of main's black places 98% stay black at siltSoft01 1, 86% at g3), the foam's colour times 3
  does not (9). So it is the mirror whole, on faces turned away from the eye, and the mirror's picture is black
  there, with the spray's drops in it. What stands in the mirror's picture at that place I have not read: UNKNOWN.
  The same kind as the dark oval; the mirror's picture is look's.
- THE BROWN HOLES: ripple faces turned to the eye (the mirror's share 0.04 to 0.06 there), which show the silt at
  0.077 of a dim light: luma 8 to 30, mean rgb 22, 13, 5. They answer to the silt: 967 places in main, 486 at
  siltSoft01 1, 372 at g4.
- WHY THE TAKE DOUBLES THEM: the take's two new pieces (1,063 places at x 0.52 to 0.56 and 309 at x 0.56 to 0.59,
  rows 0.946 to 0.999) lay under foam in main on 63% and 65% of their places (luma there 57 and 55 in main, 24 and
  19 in the take; 99 with the foam's colour times 3). foamPatchM 0.15 to 0.07 with foamSoft01 0.12 to 0.05 broke the
  broad patch that covered those troughs; the troughs were there under it. In pieces over 200 places: 1,154 to 2,280,
  the reviewer's "about twice". Of the take's dark places 56% were dark in main, 34% lay under main's foam.
  By columns: x 0.45 to 0.55: 2.1% dark in main, 8.1% in the take; x 0.55 to 0.65: 10.5% and 13.3%.
- With the silt at g4 those troughs stand at luma 70 and 65 where the take has 24 and 19 (g4 has main's foam).

## 4. Files

- Two-ups, unmarked, 640 wide each half: roomwater-play/q2/gloss/main-g4.png, g4-s13.png, main-g2.png, g2-s13.png,
  main-g1.png, g1-s13.png (main = 71d40e9cc drawn fresh; its near numbers are those of fb5b11846 to the last figure).
- The measuring code: roomwater-play/q2/gloss/gloss.py, holes.py (they open no picture and draw nothing).
