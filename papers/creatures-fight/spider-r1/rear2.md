# The reared spider's raised limbs and abdomen beside S08 (notes n4416, n4422, Dec 12, 2026)

Written 2:54 AM MT, Dec 12, 2026, by the creatures' builder. Nothing here is a score.

## Heads

- The take: `agent/creatures-spider-rear2`, head `6f2c9e27c3de2bcdf8728c453a47df43c95d6ab0` (pushed), one commit on main `0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd` (batch 167).
- Untouched: `agent/creatures-spider-rear-spread` `7414fae1e` (refused by the lead's ruling of 2:38 AM MT; see the last part).

## What the take changes: the drawing alone

- `src/creatures/spider/bend.json`, row 1 (the high pair): `kneeWay [-0.15, 0.2, -1]`, `curlWay [1, 0, 0.85]`, `curlDeg 35`, no `tipM`. Before: `[0.45, 1, -0.5]`, `[0.5, 1, 0]`, 45, `tipM [-0.1, 0.1, 0]`.
- `src/creatures/spider/bend.json`, row 2 (the hooked pair): `kneeWay [-0.05, 1, -0.04]`, `curlWay [0.45, -0.5, -0.73]`, `curlDeg 80`, `tipM [0.42, 1.32, -2.39]`. Before: `[0, 1, -0.5]`, `[1, -1, 0]`, 40, no `tipM`.
- `src/creatures/spider/bend.json`, new `abdomen.hangDeg` 30, and `src/creatures/spider/skin.ts` (`AbdomenHang`, a sixth argument of `spiderSkin`): the abdomen of the reared body is drawn turned down on its joint by that many degrees more than the rig's own, by the share of the reared pitch.
- `tests/creatures/spider-rear-limbs.test.ts`, new, 3 cases, with its line in `tests/QUICK-SET.txt` before `spider-rear`. Red once on six broken copies.
- `parts/PARTS.json`: the kept sum of `src/creatures/spider/skin.ts` (three lines), written by `tools/parts.mjs`.
- No line of `rig.ts`, `system.ts` or `config/showcase.json`. No standing case edited. The strike untouched. The performer's whole take: no input, no state and no tick moves; the reared spider is drawn differently.

One thing to read plainly: the rig's abdomen (its solid, which the standing checks of the body read) stays where it was; the drawn abdomen now hangs up to 30 degrees under it while the body is reared. The drawn tips of the raised legs already stand away from the rig's in the same way (`tipM`, on main since batch 159). The standing line of `tests/creatures/spider-skin.test.ts` that holds the abdomen "as it is without the bend" compares two skins that both carry the hang, and is green unedited: it still proves that the legs' rows do not turn the abdomen.

## MEASURED by code in S08's camera (view `spider.test`, preset `roots.rears`, tick 60, the drawn legs)

Places are shares of the frame: width from the left, height from the top. Before is main `0b1baf1ec`, after is `6f2c9e27c`: `rear2/measure-before.txt`, `rear2/measure-after.txt`, and the new case's own line in `rear2/rear2-quick-6f2c9e27c.log.txt`. The leg named is the one on the frame's right. The S08 column is read by eye from the picture, unmarked: STATED, not measured.

| What | Before | After | S08, by eye |
| --- | --- | --- | --- |
| High pair, knee in the frame | 0.579, 0.334 | 0.595, 0.359 | 0.609, 0.324 |
| High pair, knee beside the hooked pair's thigh, of the frame's height | 0.037 | 0.077 (the other side 0.069) | clear of it |
| High pair, knee and ankle | 118.1 and 164.0 deg | 116.2 and 165.8 deg | one elbow, a straight lower leg |
| High pair, tip in the frame | 0.718, 0.057 | 0.733, 0.077 | 0.725, 0.074 |
| High pair's tips apart, of the frame's width | 0.414 | 0.443 | 0.42 |
| Hooked pair, knee | 41.7 deg | 115.1 deg | an open arch |
| Hooked pair, ankle | 167.9 deg | 122.9 deg | turned over |
| Hooked pair, knee in the frame | 0.559, 0.268 | 0.548, 0.265 | arch's top 0.576, 0.292 |
| Hooked pair, tip in the frame | 0.603, 0.408 (under the face, 0.376) | 0.600, 0.335 (over it) | 0.60, 0.328 |
| Hooked pair, tip from the camera's plane | 2.49 m (hip 3.38 m): toward the camera | 5.11 m (knee 3.82 m): away from it | away |
| Abdomen's skin, lowest point over the floor | 0.203 m | 0.115 m | low over the floor |
| The same through a rear, a strike and a stand-off in the hall | not measured | no lower than 0.087 m | |
| Floor legs: knees, feet across the frame | 52 deg, 0.363 | 52 deg, 0.363 (not in this take) | about 0.465 |

## Pairs (rough tier, 1360 by 765, each from a pushed head with a clean tree, unmarked)

- `rear2/rear2-S08-beside-after-6f2c9e27.jpg`: S08 on the left, the take on the right.
- `rear2/rear2-before-beside-after.jpg`: main `0b1baf1ec` on the left, the take on the right. Same view, same tick.
- How they were drawn: `rear2/rear2-pair.sh.txt`; logs `rear2/rear2-pair-before-6f2c9e27c.log.txt`, `rear2/rear2-pair-after-6f2c9e27c.log.txt`.

## What ran, on `6f2c9e27c`

- `npx tsc --noEmit`: rc 0. `node tools/parts.mjs --check`: rc 0 (after the register was written anew for `skin.ts`).
- The quick list whole: 326 of 326 files, 3232 passed, 1 expected fail, 2 skipped, rc 0, 358 s. The new file: 3 cases, 8.9 s.
- The spider's three slow files: 3 of 3, 36 of 36, rc 0, 178 s: `spider.test.ts` 30 s, `spider-late.test.ts` 95 s, `spider-mercy-person.test.ts` 130 s.
- `tests/core/page.test.mjs`: not run. It builds two sites side by side, which rule 10 does not allow on this machine.
- The new case, red once on each broken copy: a first knee carried straight up (not seen to join the body); the second pair's drawn tip left on the rig's held foot (closed at the knee, ends under the face); its foot curled twice as far (closed at the ankle); its drawn tip carried toward the camera (not bent away); no hang (the abdomen stays 0.203 m up); three times the hang (the abdomen on the floor, at the hold and in the hall).

## What this take does not mend, and why

1. The words "even bars", "fat", "thick and squat", "slim", and the abdomen's width are the body's FORM, which the bake makes (`pipeline/blender/spider/proportions.json` on the bake's branch), not the pose. MEASURED from the build's numbers: the thigh's skin is 0.345 m thick, the shin's 0.246, the foot's part 0.176; a leg is 2.8 m long, the carapace about 1.05 m wide. STATED by eye from unmarked crops of S08: its thigh with fur is about 94 px of 2720 wide, about 0.235 m at the body's distance; its hooked limb about 60 px. So ours is about half again as thick as S08's at the thigh.
2. Two lines read against each other here, and I settle neither. `proportions.json`, `slimNote` (trial 63): "At 1.9 the legs began to read as sticks beside S08's". The reviewer's words of n4416: "Thick and squat", "Short fat". The deputy's note n4317 point 3 gives a thing's own form to the thing sheet (T-E), where the legs are thinner still against their length. A slimmer bake (`legs.radiusThick` under 2.2; about 25 s a bake) is a take of its own on another branch and in another folder: an ask, not built.
3. STATED by eye: S08 stands on six legs and its hooked pair are the short limbs beside the jaws; ours stands on four and hooks its second legs (the standing case of the rear holds four on the floor). The body's own count of limbs is the bake's too.
4. The abdomen: the hang lowers it (0.203 to 0.115 m over the floor; at 45 degrees 0.087 m). It cannot make it round: `body.abdomen` `halfWide01` 0.42 is the bake's.
5. The floor legs ("knees high, feet close") are the stand's radius: the branch refused by the lead's ruling.

## Line 238, the ask (note n4428, point 2)

`tests/creatures/spider.test.ts` line 238 ("plants its feet again in every hold ... set down at its place") runs `plantAgainFaults` of `tests/creatures/checks.ts`, whose line 523 measures every foot that lifts in a hold against `homeOf`: the STAND's place under the body, within 1e-9 m, the same for every hold. The same case asks that feet do lift and plant again in the reared hold. So a hind foot that stands wide while reared must step back to the stand's place the first time it plants again, and the wide stand cannot last through the hold. I see no mend of the feet that keeps them wide and leaves line 238 green as written. The ask: may the place of a reared foot be the reared place (the check's line 523 reading the rig's place for the hold), or do the wide hind feet go?

## Disk

`rear2/disk.txt`. Lowest this turn: work 742 MB, memory 2,579 MB.
