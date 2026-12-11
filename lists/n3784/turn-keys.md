# Turning by keys: what the route still needs of the mouse (walk_builder, thought through for n3828 item 3)

Written 7:11 PM MT, Dec 10. MEASURED from the follower's own calls over the whole take (`person-calls.json`, the
take's list sha256 0d3af130..., the same list on 16818412d), by `turnkeys-think.txt`; the reading is of
`src/capture/desktop.ts` 108 to 200 on 16818412d. Nothing here is a run with turning keys: there are none yet.

## By reading

- A move of the mouse with no aim key held does two things: it turns the view (its pixels to the side) and it
  tilts the head (its pixels up and down, to 85 degrees each way). With E or Q held it aims that hand instead:
  the hand's yaw and pitch, each to 85 degrees either way, 0.12 degrees a pixel (708 pixels from the middle to a stop).
- So with the turn on keys the mouse keeps two uses: aiming the hands, and the tilt of the head. The tilt is the
  thing in the route that needs the mouse beyond aiming.
- A hand's pitch is the head's tilt plus its own aim, held to 85 degrees: a tilt carries both hands with it. A hand's
  yaw is in the rig's frame: a turn of the body carries both hands with it.
- R puts both hands at rest without the mouse. It leaves the pointer where it is.
- The moves are differences; on a page that does not hold the mouse the pointer is a place. What brings the pointer
  back without changing the walker: (1) with E or Q held, the mouse to the middle and then R (the hand swings out
  and R takes it back: only where both hands may rest, and where a swung tool does no harm); (2) a hand pushed
  against its stop of 85 degrees moves the pointer and not the hand; (3) with no key held the way back turns the
  view, which the turning keys undo, and tilts the head, which no key undoes.

## MEASURED on the follower as he plays today

- He never presses R. He holds each hand where the take's hand is, by aim, at every tick.
- 37,626 moves: 30,771 aim a hand; 6,855 are made with no aim key, of which 5,964 turn the view (101,725 pixels of
  travel, 12,207 degrees, net from -1,523 to +2,957 pixels: these go to the keys) and 4,775 tilt the head, on 4,775
  ticks, between -49.56 and +42.00 degrees (763 pixels).
- With the turn on keys and all else as today, the pointer's net place would run from -964 to +1,416 pixels to the
  side (aiming alone; 2,380 wide) and from -1,068 to +1,357 up and down (tilt and aiming; 2,425 high). A page of
  1,280 pixels holds neither. Both hands' aims go to their stops in the take.

## What follows for the follower (not yet built, not yet measured)

- He is to be written anew for it, not switched: the hands' sideways by turning the body (keys), their up and down
  by the tilt, and aim only for what is left between the two hands; the pointer brought back by (1) where both
  hands may rest. Whether the route's acts all fit in 1,280 pixels that way is to be measured by node.
- Turning the body to carry the hands turns the way he walks: W, A, S, D give eight ways only. Where an act wants
  a hand far to a side while he walks on (the lantern held out, the idol carried), it costs him his line.
- Two things of engine's decide much (asked, theirs to judge): the degrees a tick the keys turn by (my follower holds
  the take's yaw to the mouse's 0.12 degrees today; a coarse step sets him off the take's line), and whether the
  tilt gets keys too. With keys for the tilt the mouse would aim and nothing else.
