# The machete and the lantern with the mouse never moved (walk_builder, Dec 10, by node)

Asked in n3846, item 3: do the two takes at the landing need the mouse at all, and how many pixels.

MEASURED by node on main 16818412d, take whole.inputs.json (sha256 0d3af1308ac2...), preset start, seed 1936.
The four keys of the view are a stand-in with engine's stated sums (1.5 degrees a tick); engine's own are not on main.
The probe (out/work/n3784/landing-keys-probe.ts, git-ignored) is a person of its own, not the follower: he walks the
take's way by W A S D, lays the view by ArrowLeft / ArrowRight / KeyI / KeyK so that a hand with no aim of its own
lies on the point where the take's hand closed, and presses that hand's button. mouseMove is never called.

| way | machete | lantern | mouse px | wheel | buttons | ended |
|---|---|---|---|---|---|---|
| wheel: E (or Q) names the hand, the wheel reaches it | TAKEN, hand 0.008 m from the take's | TAKEN, 0.007 m | 0 | 12 notches (4 + 8) | left once, right once | landing.run, both in hand, RC 0 |
| rest: no wheel, hand left at rest, standing where the take stood | TAKEN, 0.071 m | NOT taken, 0.368 m (reach 0.35) | 0 | 0 | left once, right once | landing.run, lantern not taken, RC 1 |
| restnear: no wheel, he steps 0.46 m on toward the hook | TAKEN, 0.071 m | TAKEN, 0.337 m (reach 0.35): by 13 mm | 0 | 0 | left once, right once | landing.run, both in hand, RC 0 |

So: 0 pixels. The frame's width does not enter: the pointer stays where the click put it.
What it does need besides the keys of the view and of walking:
- the LEFT button for the machete (main hand) and the RIGHT button for the lantern (other hand);
- for the lantern, in comfort, the wheel (8 notches, after Q); without the wheel it is taken only from one step
  nearer, with the head tilted 78 degrees down, 13 mm inside the reach.
- the view tilted down 45 degrees (wheel) for the lantern, up 3 degrees for the machete; turned to yaw -90.5 and -138.5.

Not measured here: a page; the first click that takes the focus (engine's mend: it closes no hand); whether the
frame passes the wheel and the right button to the page.
