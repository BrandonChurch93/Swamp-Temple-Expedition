# hands_quality_builder_two: notes

Branches (mine alone): `agent/hands-quality-two` (code), `agent/hands-quality-two-report` (pictures, papers), `agent/hands-quality-two-bake` (Blender scripts, never merged, never handed in).
Cut from: code `cd121b2a` (round 2's head, agent/hands-quality), report `6653406e`, bake `87cf192d`.

## Done

- Dec 12, 5:17 to 5:20 PM MT, setup proofs at `cd121b2a`, each alone, room read before each (all measured):
  - `npx tsc --noEmit -p .`: exit 0, 2.7 s.
  - `npx vitest run tests/hands/flame-row.test.mjs`: 2 of 2, 1.1 s.
  - `npm run build`: exit 0, 7.7 s.
  - `npm run still -- --scene world --view hands.test --tier preview --width 1280 --height 720`: exit 0, 119.7 s, sha256 `354e37120e20a2a8be704415b48d2fc3229c281881939f6a7fd47ab8a127d468`, mean 60.2 of 255 (not black).
- Blender 4.5.17 LTS fetched from the kit's mirror into the git-ignored `.tools/`, tarball's sum checked.

## Next

- Round 3 (the lead's mail 59, point 3 a): the mauve cast and flatter tin first, then rust too orange, the brass under the globe, the pitting and the tank's sheen, the flame a little too large. Round 2's shapes stay.
- Waiting on the deputy's word before any bake (asked 5:21 PM MT): which sheets may be handed in; the steel sheet of the carried tool is held, round 2's bytes stay.
- Then (59.3 b): the lesser turn of the hand on the lantern's ring, a pair of its own on round 3's head, on a side branch.

## 6:15 PM MT, Dec 12, 2026: the round's step handed in

- Done: one bake on `agent/hands-quality-two-bake` (head `67e394c05`), handed into `agent/hands-quality-two` (head `e08179883`); six files taken, four sheets kept as round 2's bytes; a second take for the lid's red. Paper: `PAPER.md`. Stills: `singles/` (the key is with the deputy).
- For the lead's ruling: the branch named in the hands' records (deputy's note n4751, way A); see the paper.
- Next: the lesser turn of the hand on the lantern's ring, a pair of its own, on a side branch from the round's head (`agent/hands-quality-two-turn`), never mixed into the round.
- Machine: a second checkout of `cd121b2a` stands at `/home/user/workspace/ste-r2` (for round 2's stills); scratch in `/home/user/workspace/hq2-takes`. Nothing removed.

## 6:33 PM MT, Dec 12, 2026: the lesser turn, a pair of its own

- Done: side branch `agent/hands-quality-two-turn` at `8d648f5d2` (one commit on the round's head, one file); pair and paper in `turn/`; PNGs and records now beside every single still.
- Next: wait on the deputy's word (the readers' lines; the lead's ruling on the record rewritten). Nothing lands before.
- Scratch kept: `/home/user/workspace/hq2-takes` (takes, counts, keys, the probe), `/home/user/workspace/ste-r2` (round 2's checkout). The code tree stands on the turn's branch; `git switch agent/hands-quality-two` for the round.
