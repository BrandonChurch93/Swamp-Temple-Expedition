# Progress

The Builder's memory. Read it at the start of every task and after every compaction. Keep every section. Write `none` where there is nothing.

## Status

- Build: not started. This kit is a draft and on hold.
- Phase: none
- Review stop 1 (Phase 3, holds recording the full film): not reached
- Review stop 2 (Phase 5, holds every further paid ElevenLabs call): not reached
- Review stop 3 (Phase 6, holds the final render and `BUILD COMPLETE`): not reached
- Quality check: not reached
- Wake-up: not set
- Extensions: 0
- Shared rules: `kit/shared/` copied from `studio-workflow` at commit: `f3d58b2`, by the planner on Dec 1, 2026. The Builder's own copy in Phase 0: not copied
- Review page: none
- Live address: none
- Repo: public. MEASURED by the planner, Dec 2, 2026, 5:32 AM MT. It stays public while the build runs (`repo.publicNote`).

The "Build:" line takes one of three values: `not started`, `in progress`, `complete`.

## Opener

none. Phase 0 records here, word for word, the opener that started the build, and checks that it carries every field of the one in `kit/10-KICKOFF.md`, Start the build.

## Latest pictures

none

## Clock

Last tick of `npm run clock`.

none

## Phases

From Phase 2 on, two teams work at the same time and the lead builds nothing (`kit/08-BUILD-ORDER.md`). No phase has an hour box. The only clock is the quality clock.

| Phase | Plain summary (one line) | Brandon receives | Status |
| --- | --- | --- | --- |
| 0 | Ground truth: measure the workspace, pin every version, set up the repo's tools | The first status with his look pick and a still of the heavy test scene | pending |
| 1 | The adventure on paper and the rough cut: the whole route written out step by step, and the film cut from the pictures | The rough cut made from the pictures on the cut list, and the question for the prompt text | pending |
| 2 | Engine and blockout: the whole walk from start to end on grey stand-ins | The whole walk on grey stand-ins at the live address, a preview of the blockout walk, the first motion test clip | pending |
| 3 | The look sample: the boardwalk (`boardwalk`) finished, with the method tests; the parts of `crossing`, `causeway`, `gate` and `landing` that the frames of Review stop 1 have in sight; the alligator, which the two stills show; the hands and the tools the human-motion clip shows | Review stop 1: the look-sample unit as two stills (one beside his look pick, one beside its scene picture), a clip of it, the human-motion test clip | pending |
| 4 | The remaining units: every other place, the alligator (begun in Phase 3), the spider and the things in the walker's hands | Each unit beside its picture as it lands. A unit whose test view stands at no picture's camera (`beside: "none"` in `views`: `alligator` and `hands`) is shown as its still beside its look targets, marked "look targets: what this was made from", not as a camera match. The mark is in the words that go with the pictures, never drawn on a still or on a picture | pending |
| 5 | Sound: the sound list bought by the order of spending and placed in the world. The model test goes to him once, in the first status after it is kept, from Phase 2 once the cap and the credits kept for his notes are each a number | Review stop 2: the whole first pass of the sound list on the model in use, one sampler a group, with the credits spent of the cap; the model test again beside them, with which clip was which. At the end of Phase 5 the stop is delivered; or, where rows of `elevenlabs.order` still wait for his cap, or for the manager's addendum, its line under Status stays `not reached` and one line under Open items says that Review stop 2 is owed and what it waits for (`kit/08-BUILD-ORDER.md`, Phase 5 · Sound (build team)) | pending |
| 6 | The whole piece and the film preview: nothing left as a stand-in, the film recorded at the preview tier, the whole-film preview, then the freeze on the commit the preview was cut from, then Review stop 3 made from that commit | Review stop 3, naming the frozen commit: the whole-film preview, the live address, every unit beside its picture; `alligator` and `hands` beside their look targets, marked as in the row of Phase 4 | pending |
| 7 | Quality finish and delivery: the last judged round on the frozen build, the final render, the review page, the checks | The two final cuts, the review page, the portfolio files, the live address | pending |

## Units

Units and their pictures: `units` in `config/showcase.json`. Judged views: `kit/07-QUALITY-BAR.md`, Judged views.

| Unit | State | Rounds run | Score | Lowest of the five | Commit | What ended its loop |
| --- | --- | --- | --- | --- | --- | --- |
| `landing` | not started | 0 | | | | |
| `boardwalk` (the look sample) | not started | 0 | | | | |
| `crossing` | not started | 0 | | | | |
| `causeway` | not started | 0 | | | | |
| `gate` | not started | 0 | | | | |
| `logrun` | not started | 0 | | | | |
| `roots` | not started | 0 | | | | |
| `flooded` | not started | 0 | | | | |
| `sideroom` | not started | 0 | | | | |
| `heart` | not started | 0 | | | | |
| `escape` | not started | 0 | | | | |
| `alligator` | not started | 0 | | | | |
| `spider` | not started | 0 | | | | |
| `hands` | not started | 0 | | | | |

Score reads a number and its word, for example `6, clear` (`kit/07-QUALITY-BAR.md`, The critics). "What ended its loop" is one of `Accepted by Brandon`, `parked`, or the hours.

### Parts

Parts not built yet, with state and why. The full register is `parts/PARTS.json`.

none

## Sound

- ElevenLabs budget: not set. 0 credits (no budget set). The cap is Brandon's and holds no number yet (`elevenlabs.cap`; his words with their date go in `elevenlabs.capWords`). The credits kept for his notes are the manager's number, set with the cap, and hold no number yet (`elevenlabs.heldForNotes`). Until the cap and the credits kept for his notes are each a number: no call, not even a test [HOUSE-RULES.md rule 17]
- A cap that arrives after the build has started comes in only by the manager's addendum, which quotes Brandon's words with their date and changes the config in the same commit (`elevenlabs.cap`, `elevenlabs.capWords`, `elevenlabs.heldForNotes`). A model he names comes in the same way (`elevenlabs.soundModel`, `elevenlabs.soundModelWords`). If he types a number in the build chat: log his words with their time under "Notes from Brandon", write one `FOR THE MANAGER:` line, edit no config, buy nothing, and keep building. If he names a model in the build chat: log his words and write the line the same way, edit no config, and buy nothing more on rows 2 to 5 of `elevenlabs.order` until the addendum; no other work waits (`kit/12-SOUND.md`, 5. Spending)
- Sound model: `elevenlabs.soundModel`, the manager's pick (Dec 2, 2026). Brandon has named no model (`elevenlabs.soundModelWords`). The model test is bought first, on both models; rows 2 and on of `elevenlabs.order` follow at once on the model in use. The test's clips go to him once, marked A and B, with no model name, and are not put on the `Decision needed:` line. Which clip was which is told at Review stop 2, or sooner if he asks. If a clip on the model in use fails a check that the other model's clip passes: one `FOR THE MANAGER:` line, and buying goes on (`kit/12-SOUND.md`, 5. Spending). A model named by Brandon: none
- Ledger: no calls made, 0 credits spent. The ledger file is `audio/LEDGER.csv` (`kit/12-SOUND.md`, 5. Spending)
- Music: no file yet (`music.file`). Brandon picks it himself
- Waiting for credits: none

## Workspace record

none

## Tool record

none

## Pinned versions

none

## Render budget

none

## Judged list

none

## Look lock

none

## Decisions made by the Builder

none

## Calls by the manager

From planning. The Builder logs later calls under these.

- Dec 1, 2026, 11:59 PM MT: the alligator never sets the walker back and never touches the walker (`settled`, SP6). The crossing's only set-back is a fall off the broken end into the water beside the path, and it sets the walker back to the broken end of the boardwalk. The obstacle name the layout gives the crossing is a name, not a rule.
- Dec 1, 2026, 11:59 PM MT, changed Dec 2, 2026, 3:04 AM MT: no tool can be lost. The crossing is waist-deep and a tool dropped there is within reach, so the crossing is not an unreachable place. The known unreachable places are those of `messages.unreachable`: in the deep pool of the flooded room past its kerb, in the water beside the boardwalk or the causeway away from the path, behind a shut door, under the water of the escape.
- Dec 1, 2026, 11:59 PM MT, changed Dec 2, 2026, 12:33 AM MT: for `escape`, `S13` is the test view and `S14` is judged by its compare still (`kit/07-QUALITY-BAR.md`, Judged views).
- Dec 1, 2026, 11:59 PM MT, changed Dec 2, 2026, 12:33 AM MT: a low view is a test view whose camera stands more than 1 m below the walker's eye. There are three, MEASURED from `world/layout.json`: `roots.test`, `spider.test` and `escape.test`, each 0.28 m over the floor. A low view's test still is judged by R1 only; every other critic judges the unit's walker's still (`roots.walker`, `spider.walker`, `escape.walker`), the same view raised to `walk.eyeHeightM`. Every other test view is judged by every critic, the raised `crossing.test` and `causeway.test` included. The walker's stills are not added to a review stop. No unit is passed on a still alone (`kit/07-QUALITY-BAR.md`, Judged views).
- Dec 1, 2026, 11:59 PM MT: `<unit>.look` is taken at the same tick as `<unit>.test`.
- Dec 1, 2026, 11:59 PM MT: the diagnostic views this kit names are added to the template's four (`ids`, `albedo`, `normals`, `depth`), which stay.
- Dec 1, 2026, 11:59 PM MT: cues `U01` and `U02` in `sound/cues.json` are not bought while `messages.look` is floating words. Their rows stay so that the ids do not shift.
- Dec 2, 2026, 12:33 AM MT: the fourth pass of `world/layout.json` (delivered 12:28 AM MT). The camera of `S02` is held on the deck at the broken end of the boardwalk, so its still shows the broken planks. It does not pass the match; what `S02` is a look target only for is the first line of `differences` in `world/layout.json`. `boardwalk.test` stays that camera. The fifth pass, below, is the file that stands.
- Dec 2, 2026, 12:33 AM MT: `alligator.test` is no longer the camera of `S02`. It is a view at `walk.eyeHeightM` from the walker's stop at the broken end of the boardwalk, looking down at the water just past the end of the deck, at the tick the alligator glides past below. No picture is taken at this camera; `S02` and `T-F` are the look targets for the animal, not for where it swims. The Builder places the view and records the place and the tick under "Decisions made by the Builder" (the config, `views`).
- Dec 2, 2026, 12:25 AM MT: cue `U04` in `sound/cues.json` covers the flood and a fall off the broken end of the boardwalk into the water. Each entry of `danger.causes` names its cue, and `danger.returnCue` names the sound of the return, `U05`. Words only: no count, length or credit changed.
- Dec 2, 2026, 10:24 AM MT: `sound/cues.json` was brought in line with `config/showcase.json`. Its `status` names both numbers a call needs, `elevenlabs.cap` and `elevenlabs.heldForNotes`. Its new `budget_note` marks `proposed_cap`, `held_for_review` and `totals.retake_credits` as the manager's proposed budget of Dec 1, 2026: a record, not a cap and not a limit. `model_proposed` is now `model_picked`, with `model_note`: the model in use is `elevenlabs.soundModel`. No cue, count, length or credit changed.
- Dec 2, 2026, 12:27 AM MT: two lights the pictures leave out of frame are ruled. In `S06` the warm orange on the near left wall and root is the walker's lantern, and the small orange glow low on the left wall is not built; in `S14` the warm light inside the boat is the walker's lantern. No fire stands in the log run, and the light group `lantern` covers both (`kit/04-LOOK.md`, 3. The light).
- Dec 2, 2026, 12:33 AM MT, changed Dec 2, 2026, 6:40 AM MT: a short play holds no gate. The performer's whole play is measured against `walk.minPlayMinutes`. If it runs short, the build first takes the named fallback of `kit/03-METHOD.md`, The performer (more time at what already stands; nothing padded, the walker not slowed, nothing added), and measures again; if it is still short, one `FOR THE MANAGER:` line with the length. The phase's other checks decide whether the phase is done, and the build goes on. The manager answers by addendum (`kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout, and Phase 6 · The whole piece and the film preview).
- Dec 2, 2026, 12:35 AM MT: `hands.test` is the walker's own view, at `walk.eyeHeightM`, of both hands with the tools held up. It is taken in the look-sample unit on the performer's path, on the boardwalk in the shadow of the trunks, where the lantern's light shows. The Builder places it and records the place and the tick under "Decisions made by the Builder" (the config, `views`).
- Dec 2, 2026, 1:33 AM MT: the fifth pass of `world/layout.json` stands (ruled 1:20 AM MT, patched to 1:33 AM MT). Changed in it: the spider fight is at the near end of the hall of roots; the three logs are passed in one go, and their set-back point is just inside the round door, on the sill; the escape has four obstacles, one for each room; the round door follows the walker, not a clock; two alligators scatter in the escape; inside, the escape keeps the last daylight. The measured walk changed with it: the way in is 138.9 m and 273 s, and the whole walk on foot is 211.5 m and 368 s (`walk.measured`). The escape's length and time did not change.
- Dec 2, 2026, 1:52 AM MT: the rising water in the escape (each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`). The water gets the walker when it closes over the walker's eyes. It gains on a walker who stops or turns back, and one who keeps moving toward the way out is not caught, however slowly. The round door never shuts the walker in, and nothing that falls lands on the walker (`kit/02-SUBJECT.md`, How danger works).
- Dec 2, 2026, 1:52 AM MT: the manager's other rulings of this hour make no new settled-point id and are not repeated here. They are in `world/layout.json`, `kit/02-SUBJECT.md`, `kit/07-QUALITY-BAR.md` and the config.
- Dec 2, 2026, 3:04 AM MT, changed Dec 2, 2026, 4:11 AM MT (the manager's call): the walker's body has a width, `walk.bodyWidthM`. It is the upright shape under the walker's head, from the floor to the head, round, seen from above. Walls and solid things stop it, and it is what a log, a creature's strike or a falling piece touches when a file says a thing touches, hits or lands on the walker. The water goes by the eyes, not by this shape. It is never drawn in the world; the `colliders` view shows it. It is the manager's starting number; the Builder may tune it, logged, and it stays narrower than every gap the route asks the walker through (`kit/02-SUBJECT.md`, The app).
- Dec 2, 2026, 3:04 AM MT, changed Dec 2, 2026, 4:11 AM MT (the manager's call): the three logs are passed in one go along a wall, not on the axis. The path points on the axis mark the way through the corridor and are not a rail: the walker and the performer pass along a wall. The piers just past the third log stand 0.15 m proud of each wall (`world/layout.json`), and the walker steps in before them, while still beside the third log, by z -7.0. What counts as passable (`npm run walk`): scripted walkers start from the sill 0.1 s apart through two whole swings and walk at `walk.walkSpeedMps` without stopping along the Builder's logged line. At least five starts in a row reach the far side of the third log untouched. One more list starts outside that run, is hit, and ends on the sill. A log touches the walker when the log or one of its spikes meets the walker's shape; seen from above a log with its spikes is no wider than 0.75 m and no longer than 1.6 m, the manager's starting shape. The three logs keep one swing time. The check is run in Phase 2 on stand-in logs of that shape and again in Phase 4 when `logrun` lands. The Builder tunes the swing's time, phase and width and the walker's line, each logged; phase, width and line come before the swing's time. The logs' places, sizes and spacing, the rope length and `walk.walkSpeedMps` stay. A log never waits for the walker. A cut log drops, stays down and is walked round (`kit/02-SUBJECT.md`, How danger works).
- Dec 2, 2026, 3:04 AM MT, changed Dec 2, 2026, 4:11 AM MT (the manager's call): the round door's last gap, about 0.5 m at x -1.5 to -1.0, stays at least 0.1 m wider than `walk.bodyWidthM` until the walker is through. Its middle, x -1.25, lies in line with the corridor's wall: the walker steps to the side in the 0.7 m between the end of the corridor's walls and the door. A walker who keeps heading for the gap gets through. If a scripted walker comes to a stop there, the Builder holds the door further open, up to 0.8 m, and logs the gap. Whether a person on a headset gets through at the first try is UNKNOWN until one is used. The layout's path point there, [-1.2, 0, 0], marks the gap and is not a rail. A Builder who widens the body widens the gap with it and logs both (`danger.note`; `kit/02-SUBJECT.md`, How danger works).
- Dec 2, 2026, 3:04 AM MT, changed Dec 2, 2026, 4:11 AM MT (the manager's call): a catch does three things and nothing else: the picture flashes for `danger.flashSeconds`, the walker stands at the set-back point, and the obstacle is put back. In the escape a set-back puts the room of the walker's set-back point back as it stood when the walker came into it on the way out: its water at that level, and what falls or breaks there standing again, to fall again as the walker goes. Rooms behind the walker stay as they are, and what was done on the way in stays done. The set-back point is that of the room furthest toward the way out that the walker has come into: a room counts as come into when the walker passes its point going out, it is set as the walker passes that room's point going out, it never moves back, and where the walker stands when caught does not change it. At the start of the escape the room is the first one, the heart. In the escape the obstacle is the room of the walker's set-back point, wherever the walker is caught. The water of a room behind that point does not catch a walker who stands at or beyond it. After any set-back in the escape the idol is in the walker's hand (`kit/02-SUBJECT.md`, How danger works).
- Dec 2, 2026, 3:04 AM MT (the manager's call): a thing cannot be reached when it rests where the walker's hand cannot get to it from the floor the walker is allowed on. The places `messages.unreachable` names are the known ones, not the whole rule. In the escape a thing that has gone under the rising water counts as out of reach whatever the depth: nobody is asked to stop and feel for it. The idol comes back to the walker's hand, not to the ground: the hand that held it, or the other if that one is full (`messages.neededLater`). It is carried only in the escape, where a walker who stops to pick a thing up is caught. The stone disc still comes back on the ground in front of the walker, within reach: it is carried before any water rises. If both hands are full, what the first hand holds goes to its own `returnsTo`, or is let fall if it has none. The thing stays in the hand, with no grip asked of the walker, until that hand next closes and opens (`kit/02-SUBJECT.md`, The pick-up messages).
- Dec 2, 2026, 4:11 AM MT (the manager's call): a thing that cannot be reached gets no dropped words, and words already showing for it go at once. A walker who reaches the shut way forward without a thing the walker picked up and let go sees its dropped words there, at reading distance, in the direction of the thing; one the walker never picked up shows its `leftBehind` words (`kit/02-SUBJECT.md`, The pick-up messages).
- Dec 2, 2026, 6:40 AM MT (the manager's call): the length of the play. The times `world/layout.json` gives (`walk.measured`) are the layout's route at walking and wading speed with the layout maker's planned stops and nothing more: they are not how long a visit is, and they are short of `walk.minPlayMinutes`. MEASURED from the layout: the 368 s are 215 s of walking and wading and 153 s of planned stops, without the side room and without the boat leg, about 232 s short of 600 s. A whole play of at least `walk.minPlayMinutes` minutes is a named unknown, the eleventh row of `method.unknowns`, tested in Phase 2 and again in Phase 6. If it runs short, the build first takes the named fallback of `kit/03-METHOD.md`, The performer (more time at what already stands; nothing padded, the walker not slowed, nothing added), and measures again; if it is still short, one `FOR THE MANAGER:` line with the length. A short play holds no gate. A new room or a changed route is Brandon's, asked once by the manager (`kit/03-METHOD.md`, The performer).
- Dec 2, 2026, 6:40 AM MT (the manager's call): the sound model is the manager's pick, `elevenlabs.soundModel`, and no row of `elevenlabs.order` waits for a pick of Brandon's. STATED in `planning/ElevenLabs Sound Effects - Model and Price Research.md`: `eleven_text_to_sound_v2` is deprecated and is removed on March 1, 2027. The model test is bought first, on both models, once `elevenlabs.cap` and `elevenlabs.heldForNotes` each hold a number; rows 2 and on follow at once on the model in use. Its clips go to Brandon once, marked A and B, with no model name; which clip was which is told at Review stop 2, or sooner if he asks. He may overrule by ear; then the manager's addendum sets the model. `elevenlabs.heldForNotes` is the manager's number, not a slot, and is set with the cap (`kit/12-SOUND.md`, 5. Spending).
- Dec 2, 2026, 6:40 AM MT, changed Dec 2, 2026, 10:22 AM MT and 11:08 AM MT (the manager's call): Review stop 1 is never delivered while a stand-in is left in the look-sample unit or shows in anything the stop shows. A status may show a stand-in, named as a stand-in; a review stop never shows one. "Shows" means in a straight line of sight in a frame of the stop, lit or not: the `standins` view decides. The two stills of stop 1 look down the axis and have in sight the water beyond the broken end with its trunks, its old posts and the fallen head (unit `crossing`), the causeway with its kerbs, its flight, its heads and the vines that close the way (unit `causeway`) and the temple front with its tiers, its door frame, the tree on its roof and the two trunks beside it (unit `gate`), and a clip that looks back has in sight the water, the trunks, the dock and the first run of the boardwalk at the landing (unit `landing`) (MEASURED by the manager on the solids of `world/layout.json`, not in a built scene; the Builder checks it in the scene). So the quality team builds in Phase 3 the parts of those units that a frame of the stop has in sight, to the finish the frames of the stop need, and no further. Each stays a part of its own unit in `parts/PARTS.json`, is `built` when the `standins` view flags none of it in any frame of the stop, carries the mark `sample` there until its unit has finished it, and is finished in Phase 4, with its unit. Each is made in a subfolder `sample/` of its unit's two folders. Until "Look lock" is written the quality team owns those subfolders as it owns the boardwalk's folders, and the rest of each unit's folders stays the build team's; then the subfolders pass to the build team in the same logged line. In Phase 4 the build team finishes each part with its unit and does not start it over: what Phase 3 made is kept and built on, and where the stop had a part only far off it stays as the part's far form. A creature holds stop 1 only if the stop shows it: the alligator is shown. The hands and the tools that the human-motion clip shows are built in Phase 3, by the build team with their surfaces by the quality team, to the finish that clip needs; `hands` stays a unit of Phase 4 for the rest. The `REVIEW` block of stop 1 names, one line each, the settled differences its two stills show (`kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team)).
- Dec 2, 2026, 6:40 AM MT, changed Dec 2, 2026, 10:22 AM MT (the manager's call): pictures are generated with the workspace's own picture generator, the one the build chat has without any account or key of Brandon's. Using it opens no new account and needs no card. It uses the credits of the chat it runs in: how many is UNKNOWN, and what bounds it is `work.takesPerAsset` takes of one asset. Its terms for what it makes are unread, so no picture the build generates is committed to the public repo before Phase 0 has read them and written their row (`kit/06-ASSETS.md`, Terms of the tools). The recipe of each kept picture records the tool and its version as the workspace names them. The skill `reference-derby` is not used: the build puts no round of pictures before Brandon and pushes no draft round. A texture is checked beside the picture it serves by its maker's own eye before it is kept. If the workspace has no picture generator, the Builder says so on one `FOR THE MANAGER:` line and makes surfaces by script and from photographs whose terms allow it (`kit/06-ASSETS.md`, Generated and working pictures, and Terms of the tools).
- Dec 2, 2026, 6:40 AM MT (the manager's call): the two stills of the look sample, `boardwalk.look` beside `LOOK` and `boardwalk.test` beside `S02`. One tick fixes the state of the world for both. The walker's hands and tools are not drawn in them. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The Builder records the tick and the place of the light under "Decisions made by the Builder". A still's take need not be the film's take. The state at that tick: the vine curtain is cut and its pieces lie on the planks. The tick lies within the walker's 8 s stop at the broken end: the alligator, on its line, has passed the deck's end and glides off to the right of the deck, and the Builder picks the tick, through both cameras, at which most of it shows from the camera of `LOOK`. The Builder checks this in the scene and logs what it finds (`kit/07-QUALITY-BAR.md`, Judged views).
- Dec 2, 2026, 6:40 AM MT (the manager's call): in the human-motion test clip of Phase 3 the thing picked up is a loose stone. It is picked up from the deck and thrown into the water, which is also the water test's thrown stone (`kit/03-METHOD.md`, The performer).
- Dec 2, 2026, 6:40 AM MT (the manager's call): unit sheets. Before work on a unit starts, the unit's owner writes its sheet, `kit/sheets/<unit>.md`: the unit's rows of `kit/02-SUBJECT.md`, its views, its keys and pending pictures, its settled points, and its area in `world/layout.json`, each line citing its file and heading. The sheet adds nothing: where the sheet and a kit file differ, the kit file is the plan. It is made again after any addendum that names the unit. It is read at the start of every task on that unit and after a compaction (`kit/00-README.md`, Working protocol).
- Dec 2, 2026, 6:40 AM MT (the manager's call): fog and sun shafts are a part with a method, a test and a fallback. The shafts are not baked. Outside, the fog is a volume that drifts on the fixed clock, lit along each eye ray where the sun reaches it through the canopy; the baked `sun` group holds the sun on surfaces only. The canopy is not in `world/layout.json`: the Builder builds it over areas 1 to 4, places its gaps so that shafts fall where `LOOK` and `S02` show them, and logs each. Of the outdoor areas only area 1 holds a sun-shaft point in the layout. Inside (areas 5, 6, 7, 7a and 8) a shaft is the daylight of one opening, whose point the layout gives in `fires`. It is made the same way with a light of its own, which the Builder aims so that the shaft and its bright patch fall where the unit's picture and the layout's note put them, and logs. The site sun's direction is not used inside. The baked `openings` group holds the same light on surfaces only. Planning tested nothing of it: UNKNOWN, the twelfth row of `method.unknowns` (`kit/03-METHOD.md`, Fog and sun shafts).

Later calls: none

## Notes from Brandon

none

## Blocked turns

none

## Probe results

none

## Declined issues

none

## Open items

none

## Review items not done

none

## For Brandon to decide

none

## Running jobs

none

## Running agents

none

## Rounds

none

## Final scores

none

## QA results

none

## Failed QA items

none

## Last report block

none

## Push log

none

## Session log

none

## From planning (Dec 1, 2026)

Written by the planner. The Builder does not edit this section. What the Builder measures itself goes in the sections above and wins over a line here.

### The hold

- Nothing starts from this kit until Brandon lifts his hold on the final plan in words that name it. His words go in `hold.liftedWords`, with their date, and the start check reads that key. The "Build:" line under Status says where that stands.
- He held the final plan on Dec 1, 2026. 3:29 PM MT: "Hold off on writing the finalize plan". 7:06 PM MT: "let's just hold off on the final plan so all questions have been answered". A yes to the pictures, to the numbers or to the review stops is not the word that lifts it (`hold.note`).
- What Brandon has picked himself is the key `LOOK` alone. He has not approved the plan, given a go, or given his last look at the scene and thing pictures.

### The shared rules

- `kit/shared/` was copied from `studio-workflow` at commit `f3d58b2`. MEASURED Dec 1, 2026: that commit has no `anchors/` folder, so the comparison pictures of quality-bar rule 28 do not exist (`kit/07-QUALITY-BAR.md`, The critics).
- Phase 0 copies `kit/shared/` again and records the commit under Status.

### Measured in planning

One line each. The numbers and their labels are the testers' own, in the file named. All splat test material was a vendor sample room; none of it ships.

- Splats drawn in software, frame by frame: correct, and the same pixel for pixel in two fresh browsers. Median 6.25 s a frame at 1920x1080 with 500,000 splats; 20.83 s with 2,000,000; 26.60 s at 3840x2160 with 2,000,000. MEASURED. `planning/research/spikes/splat-software-render/RESULTS.md`
- Spark inside the headset toolkit: Spark 2.4.0 draws correctly inside an IWSDK 1.1.0 app on a flat screen and in the headset emulator. With the toolkit's movement on and no floor mesh the walker fell 2,691 m in two minutes. The main script with Spark in it is 9.4 MB, against `repo.hostedFileMaxMb`. MEASURED. The multiview path a real Quest uses, and walking, grabbing and collisions inside a splat room: UNKNOWN. `planning/research/spikes/spark-on-iwsdk/RESULTS.md`
- A carried light on splats: a warm pool that follows the light, with no shadows. MEASURED as drawn; how it reads is the tester's own eye. `planning/research/spikes/torch-on-splats/RESULTS.md`
- Water on splats, on stills: scored 7 (waist-deep from above), 7 (under the surface), 6, 5 and 4 by the tester's own eye. The water costs about 1.7 to 2 times a plain frame. MEASURED as drawn. Motion: UNKNOWN. `planning/research/spikes/water-on-splats/RESULTS.md`
- A hero thing from a free picture-to-model route: one bare shape with no surface, scored 3 of 10 by the tester's own eye; the free route then shut. MEASURED. A paid route: UNKNOWN. `planning/research/spikes/hero-mesh-test/RESULTS.md`
- Creature motion from code: a first rig, grey shapes, no surface. The spider scored 5.3 of 10 (the sibling project's scorpion 5.6) by the tester's own eye from frames (it could not watch video); no action reached 7. Feet do not slide (largest slide under 0.001 mm), and the same frame drawn three times is byte-identical. MEASURED. It reads as a puppet, not a machine. `planning/research/spikes/creature-motion/RESULTS.md`
- The tool for splat rooms from a picture (World Labs Atlas): written and run dry against a made-up stand-in. No key, no account, no paid task. The live service answered only that it is up and that every task route asks for a key first. MEASURED. Every price and every answer of the real service: STATED or UNKNOWN. `planning/research/spikes/atlas-runner/RESULTS.md`
- Rooms that break, drawn as splats (reported Dec 1, 2026, 11:17 PM MT): no trick reaches the pass mark of 7, by the tester's own eye from still frames. Best: dust drawn as splats (6), and swapping the room for an "after" room under a dust front (6, with its two half-covered frames at 7). A hero piece that must be seen to fall is a mesh from the start. Pieces cut out of the splat room scored 3 to 4. In software, at 960x540, each trick took 5.3 to 6.6 s a frame against 6.2 to 6.5 s for the plain room, and a second splat mesh over the same 500,000 splats took 11.75 s. The swap took a median of 11.7 s a frame at 1920x1080. MEASURED. A second room file in the frame was not tried: UNKNOWN. Limits: one sample room of 500,000 splats, no motion judged, nothing on a Quest 3. `planning/research/spikes/breaking-splat-rooms/RESULTS.md`
- The length of the walk, three things kept apart. `walk.routeMinutesEstimate`: the outline's estimate of an unhurried first walk. STATED, not a measurement. `walk.measured`: what `world/layout.json` gives, 368 s (6:08) on foot, without the side room and without the boat leg. Of the 95 s of the escape in it, 11 s are planned stops: 2 s at the round door, 3 s getting into the boat, and the 6 s of the last look back, which is made from the boat; on foot alone the escape is 89 s (`walk.measuredNote`). MEASURED from its path points at `walk.walkSpeedMps`, with the layout maker's planned stops, which are choices and not measurements. It is the layout's route at walking and wading speed with the layout maker's planned stops and nothing more: it is not how long a visit is, and it is short of `walk.minPlayMinutes`. Of the 368 s, 215 s are walking and wading and 153 s are planned stops, without the side room and without the boat leg. Against the 600 s of `walk.minPlayMinutes` that is about 232 s short. `walk.minPlayMinutes`: the floor that Brandon's 2:58 PM words set for the performer's whole unhurried play of the route (the manager's call, Dec 1, 2026). Measured in Phase 2 on the blockout and again in Phase 6. If it runs short, the build first takes the named fallback of `kit/03-METHOD.md`, The performer (more time at what already stands; nothing padded, the walker not slowed, nothing added), and measures again; if it is still short, one `FOR THE MANAGER:` line with the length. The manager answers by addendum. A short play holds no gate: the build goes on (the manager's call, Dec 2, 2026).
- STATED by Spark's makers, not measured: "Quest 3: 1 million splats or less" (https://sparkjs.dev/docs/performance/).
- Never measured in planning: anything on a real headset; anything heard by a person; any ElevenLabs price.

How these are used: `kit/03-METHOD.md`, What has been measured before.

### Settled points

Named in `config/showcase.json` (`settled`), each with its id, its point and where it comes from. On these the kit beats the picture. They are the manager's rulings (Dec 1, 2026). They are the manager's calls, not Brandon's approvals. He was told of them on Dec 1, 2026, 11:30 PM MT, and his word changes any of them. Only a point that rests on a pending picture waits for his last look, with that picture: `SP3`, `SP6`, `SP7`, `SP8`, `SP10`, `SP12` and `SP14` (the `from` field of each in `settled`). No other point is pending. `settled` holds `SP1` to `SP16` and the layout entry, whose id is `layout`: it is not an SP point, and it records the layout's rulings and its sha256. The manager's rulings of Dec 2, 2026 made no new id; they are under "Calls by the manager" above.

- `SP1`: a place starts in the state before the walker acts; the picture shows the state after.
- `SP2`: danger is the set-back. No health bar, no score, no game over.
- `SP3`: a carried disc is sized to be carried in two hands; its socket is made to fit it.
- `SP4`: `world/layout.json` wins over an ESTIMATED size read off a picture.
- `SP5`: the crossing is waist-deep through its middle, shallower at the steps.
- `SP6`: the alligator is seen far off, then glides past the broken end just below the walker. Never fought.
- `SP7`: the vines close the causeway and the gate until they are cut.
- `SP8`: hanging roots, not moss, cover the murals in the hall of roots; cut, they show the order of the rings.
- `SP9`: the journal's drawing of the door matches the real gate: one round door.
- `SP10`: inside light is shafts of light through the roof holes, as the pictures show, and the lantern as the walker's own light everywhere else.
- `SP11`: the snapping board is dropped; the broken boardwalk does that job.
- `SP12`: the film ends with only the tree crown above water; the picture shows the flood part-way.
- `SP13`: the flood lifts the boat off its mooring and carries it to the causeway.
- `SP14`: `LOOK` is not the target for its alligator, its vine stems or its carved heads; `S02` and `T-F`, `T-G`, `T-H` show them as built.
- `SP15`: the flooded room: the stair comes down into waist-deep water. A wading ledge runs on three sides. Everything else, out to the left wall, is the deep pool, which is looked into and not walked into. Four rings; the middle head, with no ring, rides on the far door. Every ring, the far door and the side doorway are reached from the ledge. The numbers are in `world/layout.json`. From the manager's rulings on the World Layout, 11:18 PM and 11:29 PM MT.
- `SP16`: the escape: in the log run the logs hang dead or lie fallen and are not a trap. Inside, the water rises room by room. Outside, the swamp's level holds and the temple goes down while the causeway holds. From the same rulings.
- The World Layout is ruled. Its rulings are the settled points above and `world/layout.json`, which is final. The rulings file is `planning/Swamp Temple Expedition - World Layout Rulings.md`. The layout's working files are in `planning/research/spikes/world-layout/`.

### Still Brandon's

Open, each written as a slot in `config/showcase.json` and nowhere in this file. The first five must be filled before a start. The cap alone may stay empty, and empty means no call to ElevenLabs of any kind, not even a test. Where a slot takes a number, the number alone goes in it and his words with their date go in the key named beside it. Before a build has started the manager fills a slot by an edit to the config:

- His word lifting the hold on the final plan: `hold.liftedWords`. Only his own words lift it, in words that name it, quoted with their date (`hold.note`).
- The quality hours: `quality.hours` (the number alone) and `quality.pickedOn` (his words with their date). The start check needs both.
- The final resolution: `film.finalResolution`. His answer may be "Ask before final render".
- His answer on the review stops: `review.words`.
- His last look at the scene and thing pictures in `keysPending`: `keysPendingWords`. Until then `keys` holds his own pick alone. An entry moves from `keysPending` to `keys` by the manager's edit to the config, with his words and the time, before a build has started; by addendum once a build has started.
- The ElevenLabs cap: `elevenlabs.cap` (the number alone) and `elevenlabs.capWords` (his words with their date). A cap that is not a number does not fail the start; it means no call. Once a build has started it changes only by the manager's addendum. The credits kept for his notes (`elevenlabs.heldForNotes`) are not a slot: they are the manager's number, set with the cap.

Asked during the build, not before it:

- The exact prompt text for the With Prompt cut, at the rough cut (Phase 1). It holds the With Prompt cut, and so `BUILD COMPLETE`; no other work waits for it.
- His music file. The final render waits for it.
- The final resolution, before the final render, with the measured numbers, and only if `film.finalResolution` reads "Ask before final render".
- The render host, in a later status, after the final resolution, with the hours and the disk space each way. One question a message (`kit/08-BUILD-ORDER.md`, Phase 7 · Quality finish and delivery).
- Parked units get no question of their own: they are shown together at Review stop 3 or at the quality check, whichever comes first, and his one answer there covers them (the manager's call, Dec 2, 2026; `kit/07-QUALITY-BAR.md`, The critics).
- The walker's own hands, which no picture settles, are among the things to check at Review stop 1; they get no question of their own. Until he says otherwise: plain bare hands, no gloves (the planner's call, Dec 1, 2026).

Picked by the manager, and his to change at any time:

- The sound model: `elevenlabs.soundModel`, the manager's pick (Dec 2, 2026). He hears both models in the model test, marked A and B, and may overrule by ear; then the manager's addendum sets `elevenlabs.soundModel` and `elevenlabs.soundModelWords` (`kit/12-SOUND.md`, 5. Spending).
- The look of the pick-up messages: floating words, warm white, soft shadow, no panel (`messages.look`). The manager's pick from the design study (Dec 1, 2026), shown to Brandon (see "Brandon's words of 11:51 PM MT" below). If he picks another look, the manager changes `messages.look` by an edit to the config before a build has started, by addendum once a build has started.
- The walker's own breath and effort: none is made (the manager's call, Dec 2, 2026; `kit/12-SOUND.md`, 2. The direction).
- Music in the live world: the live world plays no music (the manager's call, Dec 2, 2026; `kit/12-SOUND.md`, 7. Music).

One art item is open for Brandon and has been shown to him: the form of the idol in `S12b`. The manager recommends keeping it.

### Brandon's words of 11:51 PM MT

- Dec 1, 2026, 11:51 PM MT, on the pictures he had been sent one minute before: "These look great!"
- What he had been sent: the floating-words picture of the pick-up messages, which is a Desert Tomb Expedition design study, and Desert Tomb Expedition picture sheet 2 with its two new ending pictures.
- What it covers in this project: the look of the pick-up messages (`messages.look`), as seen by him. This project has no picture of that look.
- What it does not cover: it is not his last look at the scene and thing pictures (`keysPendingWords`), it settles no number, and it does not lift the hold.
