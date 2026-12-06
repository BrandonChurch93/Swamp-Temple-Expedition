# creatures_builder: report

Written 6:32 PM MT, Dec 5, 2026 (clock), for the limit of 6:55 PM MT (the lead's note n3045). No mail goes with it.

## Head

- `agent/creatures`, pushed tip `aa31551a1086cf2f68b270d6ad262c125af3d06e` (main `d10436e5` in). It is my report's text and main's kit text on top of `51ef5f75263edaf2140076ab5aae0e1e1a2927c1`; the four have not run on the tip.
- `agent/creatures-bake` `cf11126af32e54f10b9b3b3fae46c442de4ada67` (never merged; the only place of `bpy`): trial 11's shares of the spider's body as a working take.

## Green or red, and by which lines

GREEN by my four, alone, 4:56:08 to 5:22:05 PM MT, on `51ef5f75263edaf2140076ab5aae0e1e1a2927c1` (MEASURED):
- `npx tsc --noEmit -p .`: exit 0, no output.
- `npm run build`: exit 0; "built in 2.09s".
- `npm test`: exit 0; "Test Files  198 passed (198)"; "Tests  2146 passed | 1 expected fail | 2 skipped (2149)"; "Duration  1496.06s".
- `npm run determinism`: exit 0; PASS; "take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81".
- The performer's whole take on it: 38,788 ticks, sum ce21cbc75faa9254ed824b0e70218bcc512e2dbc2b18a25150bd6d49d18c3696: unmoved against `1cc681d3`, the head the tools hold. It adds one commit over that head: `daa399a3`, trial 7's body on the rig's own pose (`spider.glb` 8,998,516 bytes, `spider.rough.glb` 2,712,832 bytes).
Nothing is red.

FOR THE BATCH: 51ef5f75263edaf2140076ab5aae0e1e1a2927c1 (branch agent/creatures; green by my four; it moves no tick of the performer's whole take)

## Since my last report (the mail of 4:51 PM MT)

- Trial 7's body laid on the rig (`daa399a3`), its four green (above).
- In scratch, each seen beside S08 in the fight at tick 512, film tier: longer legs alone (trial 8); a narrower stand (trial 9, the rig's test red); thinner legs and a narrower body in the bake's own shares (trial 10); those with larger jaws and longer, paler fangs (trial 11), where a face is read for the first time.
- MEASURED in scratch, one run at a time, with `legSpanM` 2.8 and bones of 1.1 and 1.15 (the config has 3.0, 0.9 and 0.85):
  - on the rig's own pose (pitch 35, lift 0.3): the rig's test all 31 green; `tests/creatures/whole-take.test.ts` green, the take UNMOVED (38,788 ticks, sum ce21cbc7...); `src/perform/whole.test.ts` green (48 passed; at each of the four strikes the spider's body and eyes in the performer's frame at 30 of 30 ticks).
  - on the stepped-down pose of my ask A (pitch 55, lift 0.34): the rig's test all 31 green; the whole-take test green, the take MOVES to 38,790 ticks, sum 6d846f9f159fc31720ef160717b2f5df04b4af3e756538ca16e08ae02f71b1b4, which is what that pose gives with the config's legs too; the performer's test green (48 passed; 30 of 30 at each strike).
  - So the longer legs move no tick of the take; the pose alone moves it.
- The rig's test is red, by the rig's own checks, for `legSpanM` 2.6 with bones of 1.1 and 1.2 or of 1.15 and 1.2 (feet missed in the webs, the drop and the fall; the knee's least angle, `kneeMinDegrees` 20, cannot fold long bones to feet near the hip), and for a pitch of 62 to 75 at any lift (the hind body's place in the strike). With bones of 1.0 and 1.05 the only red is my own test's broken-copy probe (no angle from rounding; every foot is reached).
- A lift of 0.7 on the pose reads best (p3); the performer's test was not run with it: UNKNOWN. By an earlier measure a lift of 0.5 with the config's legs put the spider's eyes over the upper edge of his frame at one tick of a strike.

## Pictures (each: S08 on the left, unmarked; on the right the fight at tick 512, film tier, from a scratch camera set back, which is no view of the experience)

- `p1.jpg`: what `51ef5f75` draws (trial 7's body on the rig's own pose): a dark brown shaggy spider on heavy tapered legs, reared a little. Worst fault: squat and broad on short thick legs, no face, where S08 has long thin legs in arches and a small dark fore body with jaws.
- `p2.jpg`: scratch, what I lay next (trial 11's body, `legSpanM` 2.8, bones 1.1 and 1.15, pitch 55, lift 0.34): a narrower spider with two dark jaws and pale fangs, the first pair raised in a low V. Worst fault: the body sits near the floor, where S08's is carried at about half the legs' height.
- `p3.jpg`: scratch, the same on a lift of 0.7: the body carried higher, the first pair raised high. Worst fault: the standing legs go straight out and then down instead of falling in arches; and its lift is not shown to pass the performer's test.

## My worst place by name

The spider in the fight, the hall of roots, tick 512, beside S08. Its three largest gaps as pushed (p1), STATED by my own eye:
1. The stance and the legs: squat, on short thick legs that go straight out and then down; S08 has long thin legs falling in arches from a body carried high.
2. The body and the face: a broad even mound with no face; S08 has a small dark fore body with jaws and a round hind body hanging under it.
3. Tone and light: an even mid brown in a pale hall; S08 is dark with lit hair at its edges, shafts of light and webs. The hall's light and webs are the look's and the scenes' (the lead's look of 4:01 PM MT names them); mine is the coat's tone, which I move only beside a darker hall.

## What comes next

By note n3045, point 2, my asks go by my own recommendation, on my branch, each as a commit of its own that one revert takes back:
1. Ask C: the longer legs (`legSpanM` 2.8, `upperLegM` 1.1, `lowerLegM` 1.15: three numbers of `creatures.spider.build`) with trial 11's body, film and rough files. It moves no tick of the take.
2. Ask A: the stepped-down pose (`rearPitchDegrees` 55, `rearLiftM` 0.34, the raised feet's places). THE TAKE MOVES BY IT: 38,788 to 38,790 ticks, sum ce21cbc7... to 6d846f9f159fc31720ef160717b2f5df04b4af3e756538ca16e08ae02f71b1b4; the tools write the kept take anew when they lay it.
3. My four alone on that head; if green it stands in the next report's FOR THE BATCH line, with the take's move said beside it.
4. Then, in scratch, the lift stepped up from 0.34 as far as the performer's test stays green; the standing feet nearer so that the legs fall in arches; the hind body rounder.

## Asks, one line each, with my recommendation

- A (the pose onto the rig): taken by my recommendation, yes; it moves the take as said above; revert the one commit if you rule against it.
- B (trial 7's body on the rig): taken; it is `51ef5f75`, offered above. I pushed it at 4:56 PM MT, before note n3044 came; so it was not named to the tools until this report.
- C (the legs): taken by my recommendation, 2.8 with bones 1.1 and 1.15 and trial 11's body. The thinner legs read against T-E, where note n2290 asked them thicker: S08 and T-E pull apart here; I follow S08 in the fight; overrule if T-E should hold.
- No new ask.

## Slips (mine; no mail carried them)

- 122: after a cut of my memory at about 4:51 PM MT I went on before reading my brief and notes again: I sent my limit mail, wrote a line of state, restored the scratch tree, read two old commits and laid trial 7's files in my tree, uncommitted. Reread at 4:54 PM MT, before the commit.
- 123: after a cut at about 5:33 PM MT: I laid a trial's numbers in the bake tree, uncommitted, started its bake and the rig's trial, wrote two lines of state and pushed one report entry of text. Reread at 5:34 PM MT.
- 124: after a cut at about 6:00 PM MT: one read of file sizes and old logs, a draft of text, one line of state, one wait that made a pair. Reread at 6:01 PM MT.
- One word of the rule's list stood in report entry 79 for two minutes; mended in a commit of its own; my check now stops a commit that holds one.

## Machine

- Free on the work disk: 3,873 MB (I cleared the builds that a test run writes under `out/work/`; a test run makes them again).
- `/tmp/sound-test-*` folders: 0. `/tmp`: 25G in all, 21G used, 3.8G free (85%).
- The long report: `src/creatures/REPORT.md` on `agent/creatures`, entries 22 to 81.
