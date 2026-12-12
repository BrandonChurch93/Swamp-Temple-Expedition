# Note n4291, point 1: the murals of the hall of roots in the judged frame, by code

Read on main 1b125ef1ca804380a289b3843fae7ceb5c48f118 (the tree `agent/scenes-far-heart-idol`, which is main). Nothing was drawn and no file was changed.
Command: `python3 murals-share.py <out json>` (the made file `public/models/roots/murals-on-the-right-wall.glb`, the camera by `config/showcase.json` and `world/layout.json`). Output: `murals-share.json`.

How it is measured (MEASURED unless marked): the box of each carved stone's face, and of each ring sign's paint, is laid into the camera of the view and cut to the frame 2720 by 1530; its share is its area over the frame's. Nothing hides anything in this reading: the hanging roots are taken as cut (the state of `roots.murals` is the preset `setback.roots.cutWebs`).

## What the made file holds

Three stones side by side, each 0.705 m across and 0.90 m high, y 1.25 to 2.15, face at x 2.471 (world/inventory.json, area 6: "3 visible"; the layout's solid: "Three painted reliefs and blocks"). The fourth thing the eye is to read is not a stone: the four ring signs lie on the third stone (the inventory's "block with red patches"), one for each ring of the walk, with white dots that count its turn.

## The view `roots.murals` (the unit's judged view of the murals)

The eye stands at [0.8, 1.65, -16] (the path's stop "Hold the lantern up to the murals", at walk.eyeHeightM over the floor), looks at [2.475, 1.7, -16.1], 70 degrees wide (42.996 high), 1.67 m from the stones' face.

| Stone | z | share of the frame | share of the stone inside the frame |
|---|---|---|---|
| disc over crescent | -17.511 to -16.806 | 0.1357 | 0.725 |
| rings (the ripple relief) | -16.806 to -16.1 | 0.2017 | 1.0 |
| the order (patches) | -16.1 to -15.395 | 0.2170 | 1.0 |

The three together: 0.5544.

| Ring sign | turn, dots | middle (y, z) | size m | share of the frame | px at 2720 wide | px at 640 wide |
|---|---|---|---|---|---|---|
| Ring under the surface | 1 | 1.52, -15.749 | 0.114 by 0.119 | 0.00461 | 137 by 142 | 32 by 33 |
| Ring, right wall far head (half in the water) | 2 | 1.745, -15.488 | 0.140 by 0.120 | 0.00578 | 171 by 143 | 40 by 34 |
| Ring, back wall right head | 3 | 1.88, -15.564 | 0.142 by 0.140 | 0.00672 | 172 by 166 | 40 by 39 |
| Ring, back wall left head | 4 | 1.88, -16.008 | 0.114 by 0.112 | 0.00414 | 133 by 131 | 31 by 31 |

The four signs together: 0.0213 of the frame. The signs' boxes are the paint's points within 0.085 m of each sign's middle, so the boxes of turns 2 and 3 (0.076 m apart along the wall, 0.135 m apart in height) take in a little of each other: read them as upper bounds.

STATED (from the bake's shapes, not measured in the file): a dot that counts a turn is a disc of `dotM` 0.011, taken as its radius: 0.022 m wide, about 25 px at 2720 wide and 6 px at 640 wide from this place.

## The other judged views of the unit

- `roots.test` (the camera of S07, [0.075, 0.275, -15.086] looking at [-0.107, 1.506, -19.928], 58.84 high): only the far stone (disc over crescent) reaches the frame, 0.156 of it, 0.0094 of the frame, at the right edge; the rings' stone and the order's stone lie outside the frame; no ring sign is in the frame. In that view's state (preset `roots`, tick 0) the hanging roots are uncut besides.
- `roots.walker` (the same place in plan at 1.65 m, looking straight ahead, 70 wide): no stone and no sign in the frame.
