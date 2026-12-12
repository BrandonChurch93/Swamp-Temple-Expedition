# n4572: main's one touch of hands.light, where it is and what it lights

Written 9:24 AM MT, Dec 12, by the walk builder. MEASURED on this machine from the two takes, main 1b9ffa497 and the head c82a2f2f2 (agent/walk-heart-cut), each performed anew in its own tree and replayed tick by tick, unless a line says READ or NOT READ. Reading only: nothing was built, changed or drawn; no commit; the branch is at c82a2f2f2. Nothing here is marked built.

The probe, never committed: out/work/scratch/zz-scratch-n4572.test.ts.txt on the walk builder's machine; its lines for each take in out/work/scratch/n4572-main-light.txt and n4572-head-light.txt.

## What a touch is (READ)

- src/walk/state.ts 937 to 941: "A shape that meets the body is a touch." For every shape a system gives as moving, where it meets the walker's own body (src/walk/state.ts 1027 to 1030: between his feet and his head in height, and no further than half the body's width, 0.2 m, from the middle of his feet in plan), the world answers an event touch with the shape's name.
- src/hands/systems.ts 139 to 142: the hands give two such shapes, hands.swing (the blade while it reads as a swing) and hands.light (the lantern while it counts as held up), both with solid false and touch false: they stop nothing and ask no set-back.
- src/hands/shapes.ts 69 and src/hands/slot.ts 148 (the head's tree): the lantern counts as held up while the hand that holds it is no more than 0.45 m (config/showcase.json, lanternUpBelowEyesM) below his eyes.
- Who reads the event touch: src/walk/play.ts 241 (a count in the report), src/walk/loglists.ts 101 (the count of the log lists' verdict), tools/lib/gate-core.mjs 1407 (that count, for the log lists). No other line of src or tools names it. No line reads it to light, raise or change anything.
- Whether the lantern lights is not a matter of a touch nor of held up: src/hands/shapes.ts 71 to 75, lightAt: it lights wherever the table has it in a hand, on the belt, found or down.

## Main's touch

Tick 32,756, state heart.freed, his feet at -0.100, -1.000, -46.000: he stands at the idol, the roots cut, 129 ticks after he went on (32,627), and is bending down to it (his eyes at 0.552 in the world's height, 1.552 over his feet, and sinking about 0.013 a tick). The lantern has been in his other hand since 32,706 and that hand is bringing it up and forward. At 32,756 the hand, at 0.112, is for the first tick no more than 0.45 m below his eyes (0.552 - 0.45 = 0.102; the tick before: hand 0.103, eyes 0.566, 0.116): the lantern counts as held up from this tick, so its shape is given from this tick. The lantern is at -0.337, -0.063, -46.149, and its round shape is 0.1999 m from the middle of his body in plan: inside half the body's width by 0.0001 m. That is the touch: the lantern's own shape meeting his own body at the first tick it counts as raised. One tick later it is 0.2067 m off and no touch; it is never nearer again while raised (1,238 ticks, 32,756 to 33,993).

## The head at that tick

The same tick after going on is 32,955 (32,826 + 129). The same state, the same feet (-0.100, -1.000, -46.000), the same bending (eyes 0.549), the same hand doing the same thing: the lantern in the other hand since 32,905, the hand at 0.112, and this is the first tick it counts as held up on the head too (0.549 - 0.45 = 0.099). The lantern is at -0.337, -0.063, -46.166: 17 mm further from him along z than on main. Its shape is 0.2089 m from the middle of his body: outside half the body's width by 0.0089 m. So no touch. It is never nearer while raised (1,274 ticks, 32,955 to 34,228).

Why the hand is 17 mm further forward on the head: NOT READ. (MEASURED in n4563: that reach of the other hand draws the same four values of perform/reach/other on both takes and is 0.5442 m in 58 ticks on main, 0.5355 m in 57 on the head.)

## What it lights

Nothing. No lantern, flame or light is lit, raised or changed by the touch.
- Lit: lightAt gives a place at every tick from 32,500 to the end on both takes (0 ticks without one): the lantern lights on his belt before, in his hand, and on his belt after, on main and on the head alike.
- Raised: the lantern counts as held up from the same tick after going on in both takes (32,756 and 32,955, +199) to 33,993 and 34,228 (+235): 1,238 and 1,274 ticks, the +36 of looks 2 to 9. The touch does not raise it: it is raised by the hand's height, and the touch is an answer to where the raised lantern is.
- Changed: the event is counted and nothing else (READ, above).

## The thirteenth swing touch

The same kind of answer: the blade's shape, at a tick its tip reads as a swing, no further than 0.2 m from the middle of his own body in plan. The ticks:
- main, 12: 33,347 to 33,349; 33,640 to 33,642; 33,856 to 33,858; 33,887; 33,922 and 33,923. The blade reads as a swing at 49 ticks from 32,500 on.
- head, 13: 33,609 to 33,611; 33,831 to 33,834; 33,873; 33,917 and 33,918; 34,098 to 34,100. The blade reads as a swing at 56 ticks from 32,500 on.
All fall while he looks about with the lantern raised and the blade in his main hand (looks 5 to 9 of n4563), which last other times on the head (the draws of perform/look). No table event and no cue comes of any. Why 13 for 12, tick by tick: NOT READ; how the blade's speed is read is slot.ts, the hands'.
