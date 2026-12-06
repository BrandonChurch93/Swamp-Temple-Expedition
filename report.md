# creatures_builder: report

Written 8:26 PM MT, Dec 5, 2026 (clock), for the limit of 8:55 PM MT (the lead's note n3045). No mail goes with it.

## Head

- `agent/creatures`, pushed tip `f9ee8a2fb2b376040bc193884f85de473a73dd9b` (main `5f08191d` in). It is my report's text on top of `b139a93d49cba346d97b3cc6127c4854740f4a7f` (trial 15's body, a drawing alone, laid at 8:18 PM MT on `96089cfd05161892d467c642a745fa03bf5134d8`). The four have not run on `b139a93d` or on the tip; on `b139a93d`: tsc exit 0, my six near test files green (53 tests).
- `agent/creatures-bake` `515fe61ad043f552791e4cf4ff1178f3dfc60ff9` (never merged; the only place of `bpy`).

## Green or red, and by which lines

Two heads, each GREEN by my four, alone on the machine (MEASURED). Nothing is red.

`1ee88a9b486a35a5e8732b19403b0b39d7ccd845` (the longer legs with trial 13's body; the take unmoved), 6:56:41 to 7:21:45 PM MT:
- `npx tsc --noEmit -p .`: exit 0, no output.
- `npm run build`: exit 0; "built in 1.47s".
- `npm test`: exit 0; "Test Files  198 passed (198)"; "Tests  2147 passed | 1 expected fail | 2 skipped (2150)"; "Duration  1446.92s".
- `npm run determinism`: exit 0; PASS; "take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81".
- The performer's whole take on it: 38,788 ticks, sum ce21cbc75faa9254ed824b0e70218bcc512e2dbc2b18a25150bd6d49d18c3696: unmoved against `51ef5f75` and `1cc681d3`.

`96089cfd05161892d467c642a745fa03bf5134d8` (on top of it: trial 14's body, a drawing alone, and the reared pose), 7:38:36 to 8:03:43 PM MT:
- `npx tsc --noEmit -p .`: exit 0, no output.
- `npm run build`: exit 0; "built in 1.65s".
- `npm test`: exit 0; "Test Files  198 passed (198)"; "Tests  2147 passed | 1 expected fail | 2 skipped (2150)"; "Duration  1445.38s".
- `npm run determinism`: exit 0; PASS; "take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81".
- THE PERFORMER'S WHOLE TAKE MOVES ON IT, by the pose alone (commit `96089cfd`, three numbers of `creatures.spider.build`: `rearPitchDegrees` 35 to 55, `rearLiftM` 0.3 to 0.34, the raised feet's places `rearFeetM`): 38,788 to 38,790 ticks, sum ce21cbc7... to 6d846f9f159fc31720ef160717b2f5df04b4af3e756538ca16e08ae02f71b1b4. The tools write the kept take anew if they lay it.

FOR THE BATCH: 1ee88a9b486a35a5e8732b19403b0b39d7ccd845 (branch agent/creatures; green by my four; it moves no tick of the performer's whole take)

Beside it, not in that line because notes n3043 and n3044 hold what moves the take for the lead's word: `96089cfd05161892d467c642a745fa03bf5134d8`, green as above, the take's move said above. My recommendation: take it. From the 10:55 PM MT report on I put the newest green head that holds the pose into the FOR THE BATCH line, by note n3045, point 2, unless a note says no.

## Since my last report (6:32 PM MT)

- The longer legs laid (`1ee88a9b`: `legSpanM` 2.8, `upperLegM` 1.1, `lowerLegM` 1.15, with trial 13's body: jaws, pale fangs, thinner legs). One line of my own test `tests/creatures/spider-skin.test.ts` changed with it: the fight no longer has a leg stretched to its end, since the longer legs reach at every tick; the rule is now held on a made leg in a test of its own, with its broken copy seen red once. No bound loosened.
- Trials 11 to 15 of the body on the bake branch, each seen in clay beside T-E and, from 13 on, in the fight beside S08. Trial 14 (legs thicker and shaggy, hair on the jaws) is on the rig (`0dcf6010`, a drawing alone): `spider.glb` 8,882,680 bytes, 114,251 points, 91,952 triangles, 27,080 hairs; the rough tier's file 2,688,424 bytes.
- The reared pose laid (`96089cfd`), the take's move as above.
- MEASURED in scratch: a lift of 0.42 and of 0.47 on that pose are both red in the performer's own test (`src/perform/whole.test.ts`: at the fourth strike, tick 22,060, the spider's eyes stand in his frame at 29 of 30 ticks). So the lift stays 0.34.
- MEASURED in scratch: the hind body turned at the waist in the rear until it hangs under the fore body (one line of the rig) is red in my own test of the rig: it holds that the hind body has come back in line by the rear's end. Not laid; see Asks. MEASURED further by a probe (8:20 PM MT): as that one line has it the drawn turn of the hind body jumps (held at nought by the floor's rule through the rise, then about 28 degrees at once at the rise's end; about 35 to 40 degrees back in one tick as the strike begins). So it is not laid before the jump is mended.
- Trial 15 of the body is on the rig (`b139a93d`, a drawing alone, one revert takes it back; bake branch `515fe61a`): the fur lies along the limb where trial 14's stood off like a brush, the hind body narrower, the fangs dark, the hairs' tips less pale. MEASURED: `spider.glb` 8,664,308 bytes, 111,415 points, 89,825 triangles, 26,371 hairs; the rough tier's file 2,632,456 bytes, 35,651 points, 33,002 triangles, 7,430 hairs. No number of the config moves by it, so the take stays as `96089cfd` has it (STATED from that; its own test runs with the next four).
- Trial 16 (trial 15 with the jaws' hair dark at its tips) seen beside trial 15 and S08: no difference I can see; not taken, its key is out again.

## Pictures (unmarked)

- `p1.jpg`: S08 left; right the spider as pushed (`b139a93d`: trial 15's body, the reared pose) in the fight at tick 512, film tier, from my scratch camera set back (a scratch, not a judged view). Worst fault: the stance: broad and low, the standing legs go out sideways and then down, where S08's rise in high arches over a body carried high.
- `p2.jpg`: S08 left; right the same from the walker's eyes, tick 512, film tier. Worst fault: it fills the lower half of the frame with no face: the fore body, jaws and fangs are one even brown (S08's spider stands about twice as far off: see Asks).
- `p3.jpg`: S08 left; right a scratch that is NOT on my branch: the same body with the hind body hanging under the reared fore body, set back camera, tick 512, film tier. Worst fault: the stance still broad and low; and the hang jumps in the rise and at the strike (above), so it is not laid.

## My worst place by name

The spider in the fight, the hall of roots, tick 512, beside S08. Its three largest gaps as pushed, STATED by my own eye:
1. The stance: a broad low mound with the first pair raised to a low V; S08's stands tall and narrow, the fore body near upright, the legs in high arches over it.
2. The face and the hind body: with trial 15 the fore body is one even brown, the jaws and fangs not set off; S08 has dark jaws and near black fangs under a paler fore body. The hind body lies behind in line (narrower since trial 15); S08's hangs round and dark under the fore body.
3. Tone and light: an even mid brown in a pale hall; S08 is dark with lit hair at its edges, shafts of light and webs. The hall's light and webs are the look's and the scenes' (the lead's look of 4:01 PM MT); mine is the coat's tone.

## What comes next

1. The face: the jaws and fangs set off from the fore body again by tone and shape, on the bake branch, as a drawing alone.
2. The stance by the pose's own numbers: the first pair higher and wider, the second pair bent with its knees up beside the face. It moves the take once more; said with its head.
3. The hind body hanging in the rear (see Asks).
4. One four alone on the head that holds the newest work, ended before 10:55 PM MT.

## Asks, one line each, with my recommendation

- The pose (`96089cfd`): take it; it moves the take as said. I go by it (n3045, point 2); one revert takes it back.
- The legs follow S08 over T-E (long and thin in the fight, where n2290 asked them thicker beside T-E): I go on so; overrule if T-E should hold.
- A rear carried higher than a lift of 0.34 needs the performer's look to follow the spider's eyes up at the fourth strike (tick 22,060): that is the performer's file, not mine. Recommendation: ask `perform_builder`; until then 0.34 stands.
- The hind body hanging in the rear changes what my own test of the rig holds (in line again by the rear's end). Recommendation: yes, I change my test to hold the hang with a broken copy of its own, and lay it as a commit of its own; it may move the take. I go by it unless a note says no, once the jump named above is mended.
- S08's picture has the spider about 5 m off (STATED, my estimate from its size in the frame); the fight stands 2.5 m off (kit/02-SUBJECT.md, line 82). So from the walker's eyes ours fills far more of the frame than S08's. The judged view needs the set-back row at the fight that n3030 asked of the tools; until then I judge by my scratch camera set back.
- The hall at the rear too bright and without webs (the lead's look of 4:01 PM MT): the light and the webs are the look's and the scenes'; nothing of mine changes them.

## Slips (mine; no mail carried them)

Ten times in this stretch, after a cut of my memory, I went on before reading my brief and notes again; each time the reread was then done whole, and no step of those went to the lead by mail or ran beside a four:
- 125 (about 6:31 PM MT): two lines of state, small reads, the bake branch's three leg numbers committed and pushed, trial 11's bake started.
- 126 (about 6:39 PM MT): the jaws' numbers edited in the bake tree and trial 12 baked, a report entry pushed, my own clay pair viewed, the bake branch pushed, an uncommitted lay taken out of my tree.
- 127 (about 6:47 PM MT): the near tests read, one comment of my test mended, commit `1ee88a9b` made and pushed.
- 128 (about 6:59 PM MT): a report entry written and pushed, the rig's file read.
- 129 (about 7:05 PM MT): small reads, a report entry pushed, a wait started.
- 130 (about 7:34 PM MT): main merged and pushed with the body's commit under it, the pose laid in my tree uncommitted, tsc and the near tests run.
- 131 (about 7:42 PM MT): four small reads, one of them my own pair viewed.
- 132 (about 7:56 PM MT): one ask of the wait on the four's status.
- 133 (about 8:12 PM MT): one word of a report entry mended and the entry pushed, a lay's script written under my work folder, three asks of a still's status.
- 134 (about 8:22 PM MT): this report and its three pictures committed and pushed to the report branch as first written, one line of state, two stretches of the rig and the spider's build numbers read.

## Machine

- Free on the work disk: 2,195 MB. I cleared 1,364 MB of the builds that a test run writes under `out/work/` at 7:22 PM MT; a test run makes them again.
- `/tmp/sound-test-*` folders: 0. `/tmp`: 2202 MB free.
- The long report: `src/creatures/REPORT.md` on `agent/creatures`, entries 22 to 92.
