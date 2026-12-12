# Thin water over the hall's floor (the deputy's note n4545, Dec 12, 8:18 AM MT)

A reader beside S13 said of the escape's floor water: "No floor stones show through; p3's water is thin over slabs";
it reads "deep, still as a pond with a swell". This mend is that fault alone. I do not score it.

Head **2b21255fb3f6b47d972aa267ac998dc9828c35b6** on `agent/roomwater-thin-water`: one commit on
63780517dc6f0c3d61ea8b346cfb1ad504fd3521 (take 2 of the churn's place with main 1b9ffa497 merged in; that branch
stands still). Main 1b9ffa497 is its ancestor. `config/look.json` only, eight lines, `water.risen` alone.

## What changed

| number | before | take | what it is |
|---|---|---|---|
| sightOverM | 0.15 | 0.4 | how far the eye over the flood sees down into it |
| seeIntoM | 0.25 | 0.4 | the length of flood water that lays the water's hue on the floor once |

Each note says so, with the reason (`thin-water/thin-notes.py` is the script that wrote them).

**What it turns back, plainly:** n4305 set sightOverM low ("mud, so the floor is lost a hand's depth down") so the
sheet reads as water at phone size. The floor is no longer lost.

READ, why two numbers do it: the hall's floor is y 0 and the flood at the view's state stands at 0.197, so the water
is 20 cm deep. The sheet (src/world/pool.ts, look's file, not touched) lets the floor through by
exp(-way / sightOverM) times the hue once for each seeIntoM of the way, times what the mirror leaves; the way under
the water is 0.36 to 0.39 m at this eye. RECKONED share of the floor that comes through, bottom row / 1 m / the
feet: before 5% / 2% / 1%; at 0.4 and 0.4, 27% / 13% / 5%; at 0.8 and 0.8, 48% / 24% / 9%.

## The two trials (local, not pushed) and the choice

| trial | sightOverM, seeIntoM | what it showed |
|---|---|---|
| t1 518ca3c1b | 0.4, 0.4 | slabs and their joints show in the lowest fifth of the picture under the brown of the water; from there up the sheet is as before. **Chosen.** |
| t2 428869f0c | 0.8, 0.8 | the slabs near the eye come out paler than the water round them, with straight edges, and at phone size the bottom of the picture reads as a wet floor under a shine, not as water |

`thin-water/take-beside-other-trial.png`: the take beside t2.

## MEASURED (by code; no number qualifies the mend, the reading does)

Places of the sheet the mend changes (by more than 8 of 255 against the still of the build before), by rows far to
near, x 0.1 to 0.9:

| | 0.75-0.80 (the feet) | 0.80-0.84 | 0.84-0.91 | 0.91-0.98 (nearest) | whole |
|---|---|---|---|---|---|
| take (t1) | 5.6% | 13.7% | 27.9% | 40.7% | 24.5% |
| t2 | 11.8% | 23.0% | 50.3% | 75.7% | 45.0% |

Mean luma / darkest tenth by the same rows: before 128.6/88.1, 119.5/60.1, 95.7/52.8, 70.5/51.1; take 128.2/88.5,
120.1/64.1, 99.7/51.0, 74.9/48.2. The four of n4505 (rows 0.80 to 0.98): before pale 5.9%, middle piece 659, run
13.0, mean 90.9, darkest tenth 50.5; take 7.3%, 656, 13.1, 94.4, 48.8. The foam is not touched: it lets nothing
through.

## The frame's time

Three stills drawn alone, one after the other, same machine, nothing else running (8:20 to 8:29 AM): the page's own
call (to tick 900, the models, the draw, the read of the pixels) took 164.7 s on t1, 162.9 s on t2 and 163.6 s on the
build before (63780517d). Main's own still of this view (d8275c992, drawn at 7:2x AM; whether alone, I did not
note) took 163.3 s. Draw calls 2,034 and triangles 22,339,806 on all
three. No line of code changes: two numbers handed to the same lines of the sheet. No frame-by-frame timing tool was
run; the still's time is the measure I have.

## Tests

- The deputy's list on 2b21255fb: 82 files, 724 cases, green; `tests/world/risen-water.test.ts` 12 of 12 (my own
  cases); tsc rc 0. No test file touched. No standing case holds either number beyond "over 0" (lines 100 and 217).
- The head touches none of walk, creatures, config/showcase.json, the engine, the layout or the colliders.

## Pictures (unmarked, 640 wide each half)

- `thin-water/before-beside-take.png`: the build before (63780517d) beside the take, drawn on 2b21255fb (sha256
  2664d0414833756f717b4393e8db423e4501f528fe37ff6f2a91a5e292535760, the same file as t1's to the byte).
- `thin-water/take-beside-s13.png`: the take beside S13.

## What a reader may still say

The slabs under the water are not bent by the ripples (the sheet multiplies what lies behind it; it does not shift
it), so their joints run straight under a rippled top. That is in pool.ts and not mine.
