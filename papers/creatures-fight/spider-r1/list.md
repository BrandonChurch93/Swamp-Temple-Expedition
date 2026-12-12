# The spider, before the deputy's first look: what stands furthest from `T-E` and `S08`

Written 10:24 PM MT, Dec 11, 2026 (from the clock), by `creatures_builder`, on the deputy's note n4300 (point 4). This is a builder's list for working, largest first. It is no score and it closes nothing: the deputy looks and scores, a reviewer closes.

## What I hold

- One still, the walker's: `out/work/creatures/sp1/draw/spider-walker-film.png` on my machine, the view `spider.walker` (the preset `roots.rears`, tick 60, in the state the view names), 2720x1530, film tier, 16 samples, sha256 `eb992fc509cd9b715d6376fba707541ab8d5882c54dde36fc99bdc08ac7cffed`, drawn from the pushed head `62b36d0df9d64ffaeaa1e3c4857debd9694ff9cd` with a clean tree (the spider there is main's: batch 143 changes no file of it). Its record: no stand-in in the list it is drawn from. Raw log: `still-walker.log.txt`.
- MEASURED: it took 2,191 s to draw here (36.5 minutes; 45.9 million triangles, 3,826 calls; the alligator's view takes about 500 s). It wrote 4.9 MB.
- Not drawn: `spider.test` (the low view, judged by R1 only), the standins view, the thing alone on plain grey as its sheet, any clip.
- Opened beside it, unmarked: `T-E` and `S08` from `references/approved/` (the files `keys` names).

## The legs by code

`legs.py.txt`, run on the body's file as it lies (`legs.log.txt`): the points of each bone of a leg without the coat's hairs, the thickness in fifths along the bone (twice the radius under which nine tenths of the points lie).

| part of a leg | long | thick, from the body outward |
|---|---|---|
| the thigh (`-upper`) | 1.19 to 1.21 m | 0.42, 0.41, 0.37, 0.30, 0.26 m |
| the shin (`-lower`) | 1.38 to 1.39 m | 0.26, 0.26, 0.24, 0.20, 0.17 m |
| the foot's part (`-foot`) | 0.31 to 0.32 m | 0.13, 0.14, 0.15, 0.16, 0.16 m |

So a leg is three parts, and it narrows without a break from 0.42 m at the body to 0.17 m at the ankle: no swell at a joint. Of the file's 146,827 points, 5,329 carry a coat over nought.

## The list, largest first (seen in the walker's still; where a number stands, by code)

1. **The legs read as smooth wedges.** Each raised leg is a broad furred wedge that leaves the body 0.42 m thick and runs out as a thin rod; no knee, no joint shows along it. `T-E` has seven parts to a leg with a swell at each joint and nearly one thickness to the blunt foot; `S08` narrows toward the foot but shows the knee and the joints below it. SEEN and MEASURED (the table).
2. **The hair is drawn on, not grown.** On the jaws, the feelers and the body it reads as pale dashes on a smooth dark skin, with a thin fringe of straight spikes along the outline. `T-E`: deep soft fur that hides the skin, long loose hairs on the abdomen and the legs. SEEN at full size.
3. **No light on the fur from behind.** The shaft of daylight stands right behind the animal and none of its edges is lit by it; the whole animal is one even mid brown. `S08`: every edge of the legs and the body glows gold, the middle dark. Whose this is (the coat's drawing and the light are the look's rows, the points' coat and tone the bake's) is UNKNOWN to me until I ask look.
4. **The underside is a plain drum.** Reared, the walker looks at the body's underside: an even furred cylinder, the abdomen a second one below it with a hard step between; the legs leave it as wedges with no root. `S08`: the legs' roots bunch round the mouth and the abdomen hangs as a round ball.
5. **The fangs are weak.** Short, thin, dull dark brown, close to the tone of the hair round them. `S08` and `T-E`: black, glossy, strongly hooked; in `S08` they are the middle of the picture.
6. **The jaws are two large smooth ovals** that fill the middle of the frame, with small knobs on top; their hair reads as painted dashes (see 2).
7. **The feelers are two furred stumps** beside the jaws; in `T-E` they are short legs with joints.
8. **No shadow.** Under the feet the floor is as bright as beside them, and the animal throws no shade on itself (the body under the jaws, the shins under the thighs). Whose: UNKNOWN (the look's or the hall's light).
9. **The frame.** From the walker's eye both raised pairs leave the frame at the upper corners; `S08`, from its low camera, holds the reared animal whole. SEEN; by code not yet measured. This is the view's, not the body's: I build nothing on it.
10. **Motion (R9).** Not looked at: no clip may be made on this machine.

## What reads against what (named, not settled)

The shape of the legs today was set in the trials up to 68 (the last on Dec 8) beside `S08`, each on a note of then (the notes beside the numbers in the bake's `proportions.json`): the thigh stouter and tapering to the foot (trial 65b), one coat through a leg's joints with no cuff (trial 67), a joint's dark skin in the fold alone and no band round the leg (trial 68). Point 1 above (a swell at each joint, as `T-E`) reads against those: `T-E` and `S08` do not show the same leg. I change no leg until the deputy has looked and said which picture leads for the leg.

## What a step costs here

- A trial bake of the spider writes 13.6 MB (the file and its thin twin): I bake into `/dev/shm` (3,016 MB free there), not onto the work disk.
- A film still of `spider.walker`: 36.5 minutes and 4.9 MB each. A before and after pair of one place is over an hour of this machine.
- The work disk stands at 514 MB free; the stop is 500. If it nears: the scratch trees `ste-sc` (1,609 MB) or `ste-hand` (1,226 MB) could be moved to `/dev/shm`; nothing is moved or removed without the word.

## The stand in the frame, by code (the deputy's note n4322, point 2), written 10:39 PM MT, Dec 11, 2026

`spider-stand.mjs.txt`, run on main's files (`spider-stand.log.txt`): the world made from the view's preset `roots.rears` with the config's seed and no inputs, stepped to the view's tick 60.

- **The camera.** `views.spider.walker.place` names the view `spider.test`; `src/build/view-cameras.ts` reads the place in plan and the heading of the camera of `S08` from `world/layout.json`: x 0.075, z -15.086, looking along [-0.182, -4.842]; the eye is raised to `walk.eyeHeightM` (1.65 m) and looks straight ahead; `formats.captureFovDegrees` is 70 wide, which is 43.0 degrees high at 2720x1530. None of these is my file.
- **The spider's place.** `world/layout.json` puts the fight at z -18.5 and the walker's stop at z -16.0 (the same words stand in `config/showcase.json` under `creatures.spider.does`); the walk's preset `roots.rears` puts both there. My part: how tall and wide it rears (`src/creatures/spider/rig.ts` from `creatures.spider.build`: the bones 1.25 m and 1.55 m, the rear's lift and pitch).
- **MEASURED at tick 60.** The body's middle stands at [0, 0.94, -18.5], pitched up 55 degrees; the camera at [0.075, 1.65, -15.086]: 3.41 m off in plan, 3.49 m straight. The state's own walker stands at z -16.0, 0.91 m nearer than the camera.
- **What the frame holds there.** At 3.41 m the frame is 2.69 m high: from 0.31 m to 3.00 m over the floor. The raised tips stand at 3.11 m (at [1.55, 3.11, -17.95] and its mirror), 27 degrees over the eye's line where the frame's top is 21.5: out at the top. The floor under the body is 26 degrees under the line: out at the bottom. To hold the whole reared animal at half the frame's height, as `S08` does, the same lens would stand about 7.9 m off, or the animal would rear to about 1.35 m.
