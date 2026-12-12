# n4347 point 2: the spider's stand, by code, no build (walk_builder, 11:31 PM MT, Dec 11)

Nothing here is a score. Code read at main 4bf39c647f5815db5612a60b2ce1fa23158aad66 (branch agent/walk-spider-stand, no change committed).

## What layout says (world/layout.json, line numbers)

- 3245 to 3256: the hall's bounds, x -3.3 to 3.3, z -28.0 to -13.0. 3257: "Straight hall on the axis, 15 long, 5 wide".
- 3678 to 3789: six square piers at z -15.0, -19.5, -24.0, 0.3 proud at x 2.35 and -2.35 (clear width between them 4.4 m, DERIVED).
- 3811 to 3827: "Hanging roots, thin, across the hall" at z -20.45, "Cut by the walker."
- 3849 to 3865: "Murals on the right wall", centre z -16.1, 3.0 long (z -17.6 to -14.6).
- 3887 to 3903: "Webs across the far end" at z -27.05. 3906 to 3922: "Web sheets on the left wall", centre z -20.0, 4.0 long.
- 3925 to 3946: the solid "Giant spider": centre [0, 4.5, -27.0], size [1.2, 0.8, 1.7], travel [0, -3.9, 8.5]; its note (3941): "Travel: drops 4 m to the floor, then comes up the hall about 8.5 m to the fight place at z -18.5 (picture 08). Rears before each strike. The walker's fight stop is at z -16.0, 2.5 m before it."
- 3975 to 4037: the path. 4004 to 4010: [0, 0, -25.6] "Cut into the webs (4 s). The spider drops." 4013 to 4019: [0, 0, -16.0] "Back up the hall as the spider comes, to the near end by the murals. Fight: it rears, step back, hit it; three or four hits (25 s). The spider stands at z -18.5, 2.5 m off (picture 08)."
- 4042 to 4049: light "Near hole in the roof of the hall" at [0, 6.7, -22.4], "One shaft straight down the middle of the hall." 4052 to 4059: the gap high in the right wall, its bright patch on the floor near (0.35, 0, -16.95).
- 4072 to 4142: the cameras of pictures 07 and 08, both p [0.075, 0.275, -15.086], look_at [-0.107, 1.506, -19.928], vfov 58.84.
- 4175 to 4188: the set-back "The spider", start [0, 0, -25.6]: "The fight itself is 9.6 m back up the hall: the walker at z -16.0, the spider at z -18.5."
- 8089: "Fifth pass ... the spider fight is at the near end of the hall (walker z -16.0, spider z -18.5)".
- config/showcase.json 2100 (creatures.spider.does) says the same in words.

## Where the number lives in the code

- src/creatures/spider/rig.ts 256 to 262: the place of the fight is layout's centre plus travel. 268: the walker's place is the path's point after the set-back point. 302: fightGapM is the flat distance of the two (2.5).
- src/creatures/spider/system.ts 329 to 332: a world made at a preset in the fight puts the spider at that place. 134, 141: in play it comes the fight's distance behind the walker and never past its place. 241: it drops only when the walker is the fight's distance off. 297: a strike gets a walker within strikeReachM (2.8).
- src/walk/areas/06-roots.ts 17 to 18 and src/walk/table.ts 247: my state `rears` carries only the walker's stop, read from the path (stopBackedTo). No file under src/walk holds the spider's place.

## The probe (the rig's joints and body boxes through the camera of S08; tick 60 of the rear; frame shares: 0 top or left, 1 bottom or right)

The scratch test file is not in git; its text is kept at out/work/scratch on my machine. The skin and its hair stand outside the joints, so the drawn animal is a little larger than these lines.

```
numbers: fight [0,0.45600000000000007,-18.5] walkerFight [0,0,-16] landed [0,0.45600000000000007,-27] fightGapM 2.5 travelM 8.5 standM 0.45600000000000007 rearTicks 90 rearRiseTicks 24 legs 1.25+1.55
camera p [0.075,0.275,-15.086] look_at [-0.107,1.506,-19.928] vfov 58.84
z -18.50 dist 3.41 tick 60: top -0.033 (tip0) bottom 0.798 (abdomen) left 0.288 right 0.731 tall 0.831 wide 0.444; highest joint 3.13 m (tip4); nearest 2.90 m (tip1); body y 0.94; out of frame: 2 tip0,tip4
z -19.00 dist 3.91 tick 60: top 0.061 (tip0) bottom 0.789 (abdomen) left 0.315 right 0.705 tall 0.728 wide 0.390; highest joint 3.13 m (tip4); nearest 3.39 m (tip1); body y 0.94; out of frame: 0 
z -19.50 dist 4.41 tick 60: top 0.134 (tip0) bottom 0.782 (abdomen) left 0.337 right 0.685 tall 0.647 wide 0.347; highest joint 3.13 m (tip4); nearest 3.87 m (tip1); body y 0.94; out of frame: 0 
z -20.00 dist 4.91 tick 60: top 0.193 (tip0) bottom 0.776 (abdomen) left 0.355 right 0.668 tall 0.583 wide 0.313; highest joint 3.13 m (tip4); nearest 4.36 m (tip1); body y 0.94; out of frame: 0 
z -20.50 dist 5.41 tick 60: top 0.241 (tip0) bottom 0.771 (abdomen) left 0.369 right 0.655 tall 0.530 wide 0.285; highest joint 3.13 m (tip4); nearest 4.84 m (tip1); body y 0.94; out of frame: 0 
z -21.00 dist 5.91 tick 60: top 0.281 (tip0) bottom 0.768 (abdomen) left 0.382 right 0.643 tall 0.486 wide 0.262; highest joint 3.13 m (tip4); nearest 5.33 m (tip1); body y 0.94; out of frame: 0 
z -21.50 dist 6.41 tick 60: top 0.315 (tip0) bottom 0.764 (abdomen) left 0.392 right 0.634 tall 0.449 wide 0.242; highest joint 3.13 m (tip4); nearest 5.81 m (tip1); body y 0.94; out of frame: 0 
z -22.00 dist 6.91 tick 60: top 0.345 (tip0) bottom 0.761 (abdomen) left 0.401 right 0.626 tall 0.417 wide 0.225; highest joint 3.13 m (tip4); nearest 6.29 m (tip1); body y 0.94; out of frame: 0 
z -22.50 dist 7.41 tick 60: top 0.370 (tip0) bottom 0.759 (abdomen) left 0.409 right 0.619 tall 0.389 wide 0.210; highest joint 3.13 m (tip4); nearest 6.78 m (tip1); body y 0.94; out of frame: 0 
z -23.00 dist 7.91 tick 60: top 0.392 (tip0) bottom 0.757 (abdomen) left 0.415 right 0.613 tall 0.365 wide 0.197; highest joint 3.13 m (tip4); nearest 7.26 m (tip1); body y 0.94; out of frame: 0 
z -23.50 dist 8.41 tick 60: top 0.412 (tip0) bottom 0.755 (abdomen) left 0.421 right 0.607 tall 0.343 wide 0.186; highest joint 3.13 m (tip4); nearest 7.75 m (tip1); body y 0.94; out of frame: 0 
z -24.00 dist 8.91 tick 60: top 0.429 (tip0) bottom 0.753 (tip2) left 0.427 right 0.602 tall 0.324 wide 0.176; highest joint 3.13 m (tip4); nearest 8.23 m (tip1); body y 0.94; out of frame: 0 
z -24.50 dist 9.41 tick 60: top 0.445 (tip0) bottom 0.752 (tip2) left 0.431 right 0.598 tall 0.307 wide 0.166; highest joint 3.13 m (tip4); nearest 8.72 m (tip1); body y 0.94; out of frame: 0 
z -25.00 dist 9.91 tick 60: top 0.459 (tip0) bottom 0.751 (tip2) left 0.436 right 0.594 tall 0.292 wide 0.158; highest joint 3.13 m (tip4); nearest 9.20 m (tip1); body y 0.94; out of frame: 0 
z -25.50 dist 10.41 tick 60: top 0.471 (tip0) bottom 0.749 (tip2) left 0.440 right 0.590 tall 0.278 wide 0.151; highest joint 3.13 m (tip4); nearest 9.68 m (tip1); body y 0.94; out of frame: 0 
z -26.00 dist 10.91 tick 60: top 0.483 (tip0) bottom 0.748 (tip2) left 0.443 right 0.587 tall 0.266 wide 0.144; highest joint 3.13 m (tip4); nearest 10.17 m (tip1); body y 0.94; out of frame: 0 
z -26.50 dist 11.41 tick 60: top 0.493 (tip0) bottom 0.747 (tip2) left 0.447 right 0.584 tall 0.254 wide 0.138; highest joint 3.13 m (tip4); nearest 10.65 m (tip1); body y 0.94; out of frame: 0 
z -27.00 dist 11.91 tick 60: top 0.503 (tip0) bottom 0.746 (tip2) left 0.450 right 0.582 tall 0.244 wide 0.132; highest joint 3.13 m (tip4); nearest 11.14 m (tip1); body y 0.94; out of frame: 0 
```

Read beside S08 by eye (ESTIMATED from the picture at 1430 px across, nothing drawn on it): the raised tips at about 0.06 and 0.09 from the top, the feet's lowest point at about 0.89, the animal about 0.83 of the frame's height and about 0.50 of its width across the planted feet.

Creatures' figures (0.31 to 3.00 m of height at 3.41 m): DERIVED, they are the frame of the walker's still (a level camera at walk.eyeHeightM 1.65, formats.captureFovDegrees 70 across, 16 by 9: 1.65 minus and plus 3.41 x tan(35 deg) x 9/16 = 0.307 to 2.993), not the frame of S08's camera, which is low (0.275 m) and tipped up 14.25 degrees and takes in -0.65 to 3.54 m on the hall's axis at that distance.
