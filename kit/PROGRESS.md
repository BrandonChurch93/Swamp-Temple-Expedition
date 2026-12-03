# Progress

The Builder's memory. Read it at the start of every task and after every compaction. Keep every section. Write `none` where there is nothing.

## Status

- Build: in progress. Started Dec 2, 2026, 5:30 PM MT, in this chat, on Brandon's paste of the opener (5:28 PM MT) and his answer "Start it here" (5:30 PM MT). The kit is final (Dec 2, 2026): Brandon lifted his hold on the final plan that day (`hold.liftedWords`).
- Phase: 0 · Ground truth, in progress
- Review stop 1 (Phase 3, holds recording the full film): not reached
- Review stop 2 (the sound test, from Phase 2; holds every further paid ElevenLabs call, except the remakes his notes on the test ask for): not reached
- Review stop 3 (Phase 6, holds the final render and `BUILD COMPLETE`): not reached
- Opener hold: none
- Quality check: not reached
- Wake-up: set. One repeating wake-up every 30 minutes (`work.statusMaxGapMinutes`), delivered to this chat, named "Swamp Temple Expedition build wake-up". Set Dec 2, 2026, 5:38 PM MT; first run 6:08 PM MT. MEASURED: this chat's list of wake-ups was empty before it was set
- Extensions: 0
- Shared rules: `kit/shared/` copied from `studio-workflow` at commit: `f3d58b2`, by the planner on Dec 1, 2026. The Builder's own copy in Phase 0: read at commit `7921650` on Dec 2, 2026, 5:39 PM MT. Five files copied (`HOUSE-RULES.md`, `quality-bar.md`, `status.md`, `openers.md`, `closing-blocks.md`); MEASURED: each is byte for byte what `kit/shared/` already held. `PERPLEXITY-FACTS.md` was not copied (addendum 001, Part E): MEASURED, the newer file differs from the copy here in two places only, its date line and one new section about a hosting account, and details of an account do not go into this public repo. The lead reads the newer file in the private repo and follows it; every task goes on reading the copy here. No `anchors/` folder exists at `7921650` (MEASURED)
- Review page: none
- Live address: none
- Repo: public. MEASURED by the planner, Dec 2, 2026, 5:32 AM MT. It stays public while the build runs (`repo.publicNote`).

The "Build:" line takes one of three values: `not started`, `in progress`, `complete`. The "Opener hold:" line reads `not checked` until the opener check of Phase 0 has run, and from then on `none` or what the check holds back (`kit/08-BUILD-ORDER.md`, Phase 0 · Ground truth, step 1). `npm run sound` makes no paid call unless it reads `none`.

## Opener

Pasted by Brandon in this chat on Dec 2, 2026, 5:28 PM MT. Word for word, read back from the chat's own record of his message:

```text
BUILD MODE
Project: Swamp Temple Expedition
Mode: Multi-agent
Repo: https://github.com/BrandonChurch93/Swamp-Temple-Expedition (branch main)
Kit path: AGENTS.md and kit/
Final resolution: 4K only
Render host: Asked before the final render, with the measured numbers. Cloud until then
Music file: None yet. Brandon hand-picks royalty-free music. The cut is made on a marked grid until his file arrives, and the final render waits for it
ElevenLabs budget: 3,000 credits. This is the first cap, for the sound test. The full 15,000 comes only after Brandon has heard the sound test and approved it
Quality clock: 36 hours
Review stops: Three. 1: the first finished area, with the human-motion clip. 2: the sound test. 3: the whole piece
Notes: This chat builds the showcase version only: the world at full quality and the film made from it. The repo is the plan. Read AGENTS.md, then kit/00-README.md, then the kit in its order, and work from start to finish. The hold on the final plan is lifted. The final picture set of this project is approved, and its pictures are the targets. Generated sound files are kept in a private repo that the lead of this chat creates, Swamp-Temple-Expedition-Sound; none is committed to the public repo as a file of its own or published at an address by itself. The prompt text for the With Prompt cut is asked at the rough cut. A message that starts with MANAGER: is from the manager, the Desert/Swamp VR manager, https://www.perplexity.ai/computer/tasks/e3024a60-59ab-4d07-9194-addf68eb2230 (AGENTS.md, The manager).
```

The opener check, Dec 2, 2026, 5:35 PM MT (`kit/08-BUILD-ORDER.md`, Phase 0, step 1; addendum 001, Part C):

- The whole block against the block of `kit/10-KICKOFF.md`, Start the build (lines 23 to 34): MEASURED, 12 lines and 1,548 characters each, the same byte for byte. 0 differences.
- Every field of the BUILD MODE opener is there (`kit/shared/openers.md`): Project, Mode, Repo, Kit path, Final resolution, Render host, Music file, ElevenLabs budget, Quality clock, Review stops, Notes. No placeholder is left in it.
- Final resolution: "4K only" in the opener, "4K only" in `film.finalResolution`. Same.
- ElevenLabs budget: 3,000 credits in the opener, 3000 in `elevenlabs.cap`. Same.
- Quality clock: 36 hours in the opener, 36 in `quality.hours`. Same.
- Review stops: three in the opener (the first finished area with the human-motion clip, the sound test, the whole piece), three in `review.stops` (Phase 3, Phase 2, Phase 6). Same.
- The three sentences of its Notes are all there: "The hold on the final plan is lifted." (`hold.liftedWords`); "The final picture set of this project is approved, and its pictures are the targets." (`keysPendingWords`); the sentence on the private sound repo, which names `Swamp-Temple-Expedition-Sound` (`elevenlabs.sourceRepo`).
- Result: no difference and nothing missing, so nothing is held: "Opener hold: none". No config was changed.
- Words of his outside the block: "Start it here" (5:30 PM MT) and "Start listen to manager" (5:11 PM MT), logged under "Notes from Brandon".

The rule this section follows: Phase 0 records here, word for word, the opener that started the build, and checks that it carries every field of the one in `kit/10-KICKOFF.md`, Start the build. Phase 0 then runs the opener check: it compares the opener with the config, line by line, and logs under "Notes from Brandon" both readings of every line that differs from the config, and of each of the three sentences that is missing from its Notes (`kit/08-BUILD-ORDER.md`, Phase 0 · Ground truth). Where its ElevenLabs line names a smaller number than `elevenlabs.cap`, or no number, or its Notes leave out the sentence on the private sound repo, no paid call is made until the manager's addendum, and the "Opener hold" line under Status says so (the same place).

## Latest pictures

- Dec 2, 2026, 5:51 PM MT, the opening status (Phase 0, step 5). Two files, delivered attached in the chat:
  - `references/approved/Swamp Temple Expedition - R2 A2 - 2720x1530.png`: Brandon's own look pick, the picture `LOOK` of `keys`, as it lies in the repo (sha256 `cf5e2a6bbf6d6eed758d03e5a0a7de0807174f9883d74aaec4c2d1fc52a2b0a6`, MEASURED before it was sent).
  - `Swamp Temple Expedition - Preview 01 - Look Pick Test - 1280x720.mp4`: a test video made from that picture with `ffmpeg`, a slow move in, with nothing drawn on it. MEASURED: 6.0 seconds, 180 frames at 30 a second, H.264, 1280x720, 6.2 MB. The picture is reduced for it and nowhere enlarged (the smallest window it reads is 2305 pixels wide, shown at 1280). It is not committed: it lies in `out/work/opening/`, which git ignores. It is not a frame of the world; nothing of the world is drawn yet.

## Clock

Last tick of `npm run clock`.

- Clock tick, Dec 2, 2026, 6:15 PM MT. 4 minutes added to the build time of Phase 0.
- Quality clock: 0.0 of 36.0 hours used, 36.0 left (not started: it starts when the first scene has no stand-in left in it).
- Kept for the finished film: 18.0 hours. Free before the build team has finished: 18.0 hours.
- Project score: none yet. Lowest scene: none yet (0 of 14 units judged).
- Build time so far, measured only (build work has no hour cap): 0.5 hours (Phase 0: 0.5).

The file is `kit/CLOCK.json`. The kit shipped it with the quality hours and Brandon's words for them; `npm run clock` keeps those keys as they are and adds two of its own, `build` (the phase in hand and the build hours measured for each phase) and `task` (the number of the task and the machine's start mark). A tick adds the time since the tick before; it adds none at the start of a task, after a restart of the machine, or after a gap of more than 60 minutes (twice `work.statusMaxGapMinutes`), and writes down each time it added none. The script decides nothing.

## Phases

From Phase 2 on, two teams work at the same time and the lead builds nothing (`kit/08-BUILD-ORDER.md`). No phase has an hour box. The only clock is the quality clock.

| Phase | Plain summary (one line) | Brandon receives | Status |
| --- | --- | --- | --- |
| 0 | Ground truth: measure the workspace, pin every version, set up the repo's tools, create the private sound repo | The first status with his look pick and a still of the heavy test scene | in progress |
| 1 | The adventure on paper and the rough cut: the whole route written out step by step, and the film cut from the pictures | The rough cut made from the pictures on the cut list, and the question for the prompt text | pending |
| 2 | Engine and blockout: the whole walk from start to end on grey stand-ins. The sound test (row 1 of `elevenlabs.order`) is started at the start of the phase and does not wait for the other steps | The whole walk on grey stand-ins at the live address, a preview of the blockout walk, the first motion test clip. Review stop 2, the sound test, in the first status after row 1 of `elevenlabs.order` ends, in Phase 2 or in whatever phase the build then is. It holds further paid ElevenLabs calls and never the gate of the phase; while rows 2 to 5 wait for his approval, the final render and `BUILD COMPLETE` wait for them | pending |
| 3 | The look sample: the boardwalk (`boardwalk`) finished, with the method tests; the parts of `crossing`, `causeway`, `gate` and `landing` that the frames of Review stop 1 have in sight; the alligator, which the two stills show; the hands and the tools the human-motion clip shows | Review stop 1: the look-sample unit as two stills (one beside his look pick, one beside its scene picture), a clip of it, the human-motion test clip | pending |
| 4 | The remaining units: every other place, the alligator (begun in Phase 3), the spider and the things in the walker's hands | Each unit beside its picture as it lands. A unit whose test view stands at no picture's camera (`beside: "none"` in `views`: `alligator` and `hands`) is shown as its still beside its look targets, marked "look targets: what this was made from", not as a camera match. The mark is in the words that go with the pictures, never drawn on a still or on a picture | pending |
| 5 | Sound: rows 2 to 5 of `elevenlabs.order` are bought once Brandon has approved the sound test (`elevenlabs.soundTest.approvedWords`), in whatever phase the build then is, and the sounds are placed in the world. No review stop | The samplers of everything kept, in the first status after row 5 of `elevenlabs.order` ends, with the credits spent of the cap. It is not a stop and nothing waits for an answer (`kit/08-BUILD-ORDER.md`, Phase 5 · Sound (build team)) | pending |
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

- ElevenLabs budget: 3,000 credits, the first cap, for the sound test (`elevenlabs.cap`, `elevenlabs.capWords`); 600 of them kept for his notes (`elevenlabs.heldForNotes`). 0 credits spent. The full cap, 15,000 (`elevenlabs.capAfterSoundTest`), comes only by the manager's addendum, after Brandon has heard the sound test and approved it
- From Dec 2, 2026, 5:31 PM MT the first cap, 3,000 credits, is Brandon's own number: his words of that minute, in the manager's chat, name it outright (addendum 002, Part B; Notes from Brandon). It was in force already, and no number changed
- His words on the budget and the sound test. Brandon, Dec 2, 2026, 10:42 AM MT: "I think I'm OK with a 15,000 budget each. But I think we need to have a sound test upfront probably wants the first like a couple thousand tokens are spent. They can put together videos of the sound effects and I can listen to them before proving more budget spend so I think we need like a beginning cap of like two or 3000 and then once that sounds good and as approved then they get access to the full 15,000 to finish the project." He named no single number for the first cap. 3,000 is inside his words and is what the manager told him on Dec 2, 2026; it is not his number. The opener he pastes names it, and he may change it there before he pastes (`kit/10-KICKOFF.md`, Start the build). The 15,000 is his own number (`elevenlabs.capWords`)
- While the cap or the credits kept for his notes holds no number: no call to ElevenLabs of any kind, not even a test [HOUSE-RULES.md rule 17]
- The sound test (`elevenlabs.soundTest`), row 1 of `elevenlabs.order`: not bought. Its planned credits and its limit are in `elevenlabs.soundTest.credits`. Brandon's approval of it: not given (`elevenlabs.soundTest.approvedWords`). Until the manager's addendum puts his words there, rows 2 to 5 are not bought
- The private sound repo (`elevenlabs.sourceRepo`): created Dec 2, 2026, 6:10 PM MT, by the lead, on the word of the opener's sentence that names it, as a private repo of Brandon's account: https://github.com/BrandonChurch93/Swamp-Temple-Expedition-Sound (MEASURED: GitHub reports it private). `.gitignore` held both lines before the clone. It is cloned at `audio/private/`, and `git status` in the public repo lists nothing under `audio/` (MEASURED). The lead's test push went through at the first try (commit `4163b91`: its six folders and a README, no sound file). A helper on a machine of its own cloned it and pushed a branch of its own to it (`agent/sandbox-test`, commit `94fbacf`, an empty commit; MEASURED by the helper, and read back from GitHub by the lead at 6:11 PM MT). No paid call has been made (`kit/12-SOUND.md`, 10. Where the sound files live)
- The account, read at no cost with the saved credential "ElevenLabs" for `api.elevenlabs.io` (Dec 2, 2026, 6:10 PM MT, by the lead, one read of the subscription; the key was never printed or written): the plan is Creator and it is active (MEASURED), and the account holds more credits than the cap in force (MEASURED; the account's own count is not written in this repo). A helper on a machine of its own made the same read with the same saved credential, and no approval was asked of it (MEASURED by the helper, Dec 2, 2026, 6:12 PM MT: the read answered, plan Creator, active). So a helper can be the buyer: it can read the account, and it can clone and push the private sound repo
- The cap is raised only by the manager's addendum, which quotes Brandon's own words approving the sound test, with their date, puts them in `elevenlabs.soundTest.approvedWords`, and in the same commit sets `elevenlabs.cap` to `elevenlabs.capAfterSoundTest`, or to another number if he names one, and with it `elevenlabs.capWords` and `elevenlabs.heldForNotes`. A model he names comes in the same way (`elevenlabs.soundModel`, `elevenlabs.soundModelWords`). If he types an approval of the sound test or a number in the build chat: log his words with their time under "Notes from Brandon", write one `FOR THE MANAGER:` line, edit no config, buy nothing on it, and keep building. If he names a model in the build chat: log his words and write the line the same way, edit no config, and buy nothing more on rows 2 to 5 of `elevenlabs.order` until the addendum; no other work waits (`kit/12-SOUND.md`, 5. Spending)
- Sound model: `elevenlabs.soundModel`, the manager's pick (Dec 2, 2026). Brandon has named no model (`elevenlabs.soundModelWords`). The model test is part of the sound test (row 1 of `elevenlabs.order`), on both models. No row of buying waits for Brandon to choose a model. Rows 2 to 5 wait for one thing: his approval of the sound test (Review stop 2). The test's clips go to him at Review stop 2, marked A and B, with no model name. The stop asks him one thing, to approve the sound test or send notes, and the model is not a question to him. Which clip was which is told once he has answered Review stop 2, or sooner if he asks. If a clip on the model in use fails a check that the other model's clip passes: one `FOR THE MANAGER:` line, and buying goes on (`kit/12-SOUND.md`, 5. Spending). A model named by Brandon: none
- Ledger: no calls made, 0 credits spent. The ledger file is `audio/LEDGER.csv` (`kit/12-SOUND.md`, 5. Spending)
- Music: no file yet (`music.file`). Brandon picks it himself. When it arrives it is kept, unchanged, in the private sound repo (`music.sourceDir`)
- Waiting for credits: none

## Workspace record

Measured by the Builder in Phase 0. Each line is MEASURED unless it says otherwise. More lines join as the steps of Phase 0 measure them.

- The lead's machine, Dec 2, 2026: 2 CPUs, 7 GB of memory, a 20 GB disk with 5.8 GB free at 6:00 PM MT (under `work.freeDiskGb`: Session log), no graphics card. node v20.20.2, npm 10.8.2, `ffmpeg` and `ffprobe` 8.0.1-3ubuntu2 on the path, Chromium of Playwright build 1255 (and its headless shell) in `~/.cache/ms-playwright`.
- Blender: not on the path. Blender 4.5.17 LTS is installed in `.tools/blender-4.5.17-linux-x64/` (1.2 GB, ignored by git); the sha256 of the download matched the release's own list. It runs with no window: a script made a cube and drew it with Cycles on the CPU, 128x72 at 4 samples, in 0.4 seconds (`out/work/blender-check/`). Its Python is 3.11.15.
- A helper's machine (a fresh machine of its own, Dec 2, 2026, 5:53 PM MT): 4 CPUs, 7,957 MB of memory, a 25 GB disk with 18 GB free, no graphics card. The same node, npm, `ffmpeg` and Chromium build as the lead's machine. A clone of the repo took 15.8 seconds and is 1.4 GB on disk.
- Whether helpers on their own machines work: yes. One was made, cloned the repo, made a video with `ffmpeg`, sent it back, and pushed a branch (`agent/sandbox-test`, commit `20903c9`, an empty commit; `main` was untouched).
- How files travel:
  - To Brandon, attached to a delivered message: a picture of 8.0 MB and a video of 6.2 MB were delivered with the opening status. The largest file this way carries is not measured yet.
  - From a helper to the lead, attached to a message: one file of at most 50 MiB. A video of 6.2 MB arrived whole (same sha256). Files of 60 MB and 250 MB were refused, the error reading "Attachment is larger than 50 MiB".
  - From the lead to a helper, attached to its brief: five pictures arrived.
  - By git: a helper can push its own branch. The repo's own limit is `repo.maxFileMb` MB a file.
- The same `ffmpeg` command on the two machines gives two different files (6,198,953 bytes here, 6,203,259 bytes there; PSNR between them 44.5 dB): the H.264 encoder is not the same from machine to machine. So a take or a frame is never compared across machines as an encoded video, only as drawn frames.
- The largest picture a reviewer sees unscaled: 1568 pixels wide is seen as it is, and 2048 pixels wide is not. How it was measured: five plain dark pictures, each with seven lines of random letters in falling sizes and nothing else, were opened by a helper with its own viewer, with no crop and no code. At 1024 and at 1568 pixels wide the helper read the same lines (down to letters about 5 pixels tall, with one letter in fifteen missed); at 2048 that line was gone; at 2720 and 3840 it lost a further line or more. The viewer gave no notice that a picture had been made smaller. So a reviewer's crop is cut at 1568 pixels or less on its long side, never reduced to fit, and a whole frame shown reduced is named as reduced. Where between 1568 and 2048 the limit lies is UNKNOWN.

## Tool record

What the build's own tools are and what was measured of them. Each line is MEASURED on the lead's machine unless it says otherwise.

- The browser every drawing tool starts: `tools/lib/browser.mjs`. It starts the workspace's own Chromium 159.0.8154.6 (Playwright build 1255), the headless shell by default and the full browser on request, with one fixed list of flags. WebGL2 is there and is drawn in software: the renderer reads "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)". Largest texture 8192, 4 samples at most, 31 extensions, colour buffers of float and half float present. A drawing buffer of 3840x2160 was made, cleared and read back right (Dec 2, 2026, 6:05 PM MT). The full list is written by `npm run caps` once that tool is in.
- The clock: `npm run clock` (`tools/clock.mjs`, `tools/lib/clock-core.mjs`), which keeps `kit/CLOCK.json`.
- The config reader of the tools: `tools/lib/config.mjs`.
- The commands of `kit/05-ARCHITECTURE.md` are named in `package.json`; those not yet written are being written on the branches `agent/core` and `agent/tools` (Running agents).

## Pinned versions

Pinned Dec 2, 2026, 6:00 PM MT, with a lockfile (`package-lock.json`, 148 packages; `npm ci` with the workspace's npm 10.8.2 installs from it: MEASURED). A version moves only for a fix this build needs, logged here.

| What | Version | Note |
| --- | --- | --- |
| `@iwsdk/core` | 1.1.0 | As `kit/05-ARCHITECTURE.md`, Stack, names it |
| `three` | `npm:super-three@0.185.0` | The build the SDK is pinned to; it reports revision 185 (MEASURED) |
| `typescript` | 7.0.2 | |
| `vite` | 8.4.1 | Needs node 20.19 or newer; the workspace has 20.20.2 |
| `vitest` | 4.1.12 | Not 5.1.2, the newest: 5 needs node 22 and the workspace's node is 20.20.2. A first test ran green on it (MEASURED) |
| `playwright-core` | 1.65.1 | The driver. It downloads no browser |
| Chromium | Playwright build 1255 | The workspace's own, in `~/.cache/ms-playwright/`; its version string is read by `npm run caps` |
| Blender | 4.5.17 LTS | In `.tools/`, the one step 4 confirmed to run with no window |
| `ffmpeg`, `ffprobe` | 8.0.1-3ubuntu2 | On the path |
| node, npm | v20.20.2, 10.8.2 | The workspace's own |

- Installing: `npm ci` at the repo root. MEASURED: npm 10.8.2 fails while it works out a new tree with `vitest` in it ("Cannot read properties of null (reading 'edgesOut')"); the lockfile was first written with npm 11 through `npx` and then written again by npm 10.8.2 for `vitest` 4.1.12, and `npm ci` reads it without that fault. A package is added with care for this: if npm 10 fails the same way, `npx -y npm@11 install` writes the lockfile.

## Render budget

none

## Judged list

none

## Look lock

none

## Decisions made by the Builder

- Dec 2, 2026, 5:30 PM MT: the chat's title is not changed by the Builder. It read "Swamp Temple Expedition (Planning)" when Brandon pasted the opener here. The house rules give the stage mark in a chat's title to Brandon, and `kit/10-KICKOFF.md`, which names the title "(Building)", is not a file the Builder acts on. The manager made the same call at 5:34 PM MT (Calls by the manager, Later calls) and is telling him.
- Dec 2, 2026, 5:35 PM MT: the build works in a fresh clone of `main` in a new folder of the workspace, taken at commit `2423ffb`. Nothing from the planning-era folders is copied into it, and none of them is deleted (the manager's call of 5:34 PM MT).
- Dec 2, 2026, 5:40 PM MT: the mark for a build on Vercel (addendum 001, Part A, rule 24). It is one whole line of the commit's message: `Deploy-To-Vercel: swamp-temple-expedition <the full sha of the commit's first parent>`. Why the parent's sha is in it: a message copied onto another commit (a cherry-pick, a squash, a revert) then holds a line that no longer fits, so no other commit can carry the mark by accident. A marked commit is made on top of a pushed commit and needs to change no file of the world. The lead never writes that line by itself in any other message.
- Dec 2, 2026, 5:40 PM MT: the two locks in `vercel.json`. Lock 1: `git.deploymentEnabled` is `false`, which switches every branch off (STATED: https://vercel.com/docs/project-configuration/git-configuration). Lock 2: `ignoreCommand`, written inline so that no missing file can make it fail open. It ends 0 unless the branch Vercel names is `main` and the commit's message, read by git and from the value Vercel hands it, holds the mark as a whole line; every failure on the way ends 0. For a marked commit lock 1 is opened by `"deploymentEnabled": {"main": true, "*": false, "**": false}` (STATED by the same page: where a branch fits several rules, one `true` is enough) and the commit after it sets `false` again. Neither lock has been seen at work on Vercel: UNKNOWN until a project is connected.
- Dec 2, 2026, 5:41 PM MT: the hand runs of the skip step, MEASURED before the first push, in a clone made as Vercel makes its own (`git clone --depth=10`), with the values Vercel hands the step (`VERCEL_GIT_COMMIT_REF`, `VERCEL_GIT_COMMIT_MESSAGE`). The two endings the addendum asks for: a commit of `main` with no mark ends 0 (skipped); a commit of `main` with the mark ends 1 (built), under `sh` and under `bash`. Eight more ways, each ends 0 unless said: the marked commit on a branch `agent/x`; the branch value missing; the mark's line copied onto another commit; the mark quoted inside a longer line; no git folder; git not installed; the first commit of a repo, which has no parent; and the message value holding only the first line, where git still reads the whole message and it ends 1.
- Dec 2, 2026, 5:41 PM MT: the start check is logged (Session log) with each of the five long keys as its opening sentence, its length and its sha256, and the two short keys in full. Each long key is about 1,700 characters, and seven whole copies would be read again at every task. The whole values are in `config/showcase.json` at commit `2423ffb`.
- Dec 2, 2026, 6:02 PM MT: no file is ever attached to a message from a tracked folder, and none from `references/` in any way but as a copy. Why: attaching writes into the file (Session log, 6:02 PM MT). A file to be shown is first copied to `out/work/share/`, which git ignores, and the copy is attached. Before every commit the lead reads the list of staged files, and a file under `references/`, `world/` or `sound/` in that list stops the commit; the lead's clone refuses such a commit by itself (a local check that runs before each commit). Every helper's brief carries the same rule.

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
- Dec 2, 2026, 12:15 PM MT: `sound/cues.json` was made final with the kit. Its `status` no longer says draft and names the first cap and the full cap; the new field `sound_test` holds the manager's test list for Brandon's sound test and its counted credits, the same as `elevenlabs.soundTest` in the config, which wins if the two differ; `budget_note` names the cap in force. No cue, count, length or credit changed.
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
- Dec 2, 2026, 6:40 AM MT, changed Dec 2, 2026, 1:59 PM MT (the manager's call): the sound model is the manager's pick, `elevenlabs.soundModel`. No row of buying waits for Brandon to choose a model. Rows 2 to 5 wait for one thing: his approval of the sound test (Review stop 2). STATED in `planning/ElevenLabs Sound Effects - Model and Price Research.md`: `eleven_text_to_sound_v2` is deprecated and is removed on March 1, 2027. The model test is part of the sound test (row 1 of `elevenlabs.order`): the same three sounds on both models, bought once `elevenlabs.cap` and `elevenlabs.heldForNotes` each hold a number and the private sound repo exists. Its clips go to Brandon at Review stop 2, marked A and B, with no model name; which clip was which is told once he has answered Review stop 2, or sooner if he asks. He may overrule by ear; then the manager's addendum sets the model, and the first pass is bought on it. The takes of the test list already kept are made again on it only where he asks, from the credits of row 7. `elevenlabs.heldForNotes` is the manager's number, not Brandon's, and is set with the cap (`kit/12-SOUND.md`, 5. Spending).
- Dec 2, 2026, 6:40 AM MT, changed Dec 2, 2026, 10:22 AM MT and 11:08 AM MT (the manager's call): Review stop 1 is never delivered while a stand-in is left in the look-sample unit or shows in anything the stop shows. A status may show a stand-in, named as a stand-in; a review stop never shows one. "Shows" means in a straight line of sight in a frame of the stop, lit or not: the `standins` view decides. The two stills of stop 1 look down the axis and have in sight the water beyond the broken end with its trunks, its old posts and the fallen head (unit `crossing`), the causeway with its kerbs, its flight, its heads and the vines that close the way (unit `causeway`) and the temple front with its tiers, its door frame, the tree on its roof and the two trunks beside it (unit `gate`), and a clip that looks back has in sight the water, the trunks, the dock and the first run of the boardwalk at the landing (unit `landing`) (MEASURED by the manager on the solids of `world/layout.json`, not in a built scene; the Builder checks it in the scene). So the quality team builds in Phase 3 the parts of those units that a frame of the stop has in sight, to the finish the frames of the stop need, and no further. Each stays a part of its own unit in `parts/PARTS.json`, is `built` when the `standins` view flags none of it in any frame of the stop, carries the mark `sample` there until its unit has finished it, and is finished in Phase 4, with its unit. Each is made in a subfolder `sample/` of its unit's two folders. Until "Look lock" is written the quality team owns those subfolders as it owns the boardwalk's folders, and the rest of each unit's folders stays the build team's; then the subfolders pass to the build team in the same logged line. In Phase 4 the build team finishes each part with its unit and does not start it over: what Phase 3 made is kept and built on, and where the stop had a part only far off it stays as the part's far form. A creature holds stop 1 only if the stop shows it: the alligator is shown. The hands and the tools that the human-motion clip shows are built in Phase 3, by the build team with their surfaces by the quality team, to the finish that clip needs; `hands` stays a unit of Phase 4 for the rest. The `REVIEW` block of stop 1 names, one line each, the settled differences its two stills show (`kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team)).
- Dec 2, 2026, 6:40 AM MT, changed Dec 2, 2026, 10:22 AM MT (the manager's call): pictures are generated with the workspace's own picture generator, the one the build chat has without any account or key of Brandon's. Using it opens no new account and needs no card. It uses the credits of the chat it runs in: how many is UNKNOWN, and what bounds it is `work.takesPerAsset` takes of one asset. Its terms for what it makes are unread, so no picture the build generates is committed to the public repo before Phase 0 has read them and written their row (`kit/06-ASSETS.md`, Terms of the tools). The recipe of each kept picture records the tool and its version as the workspace names them. The skill `reference-derby` is not used: the build puts no round of pictures before Brandon and pushes no draft round. A texture is checked beside the picture it serves by its maker's own eye before it is kept. If the workspace has no picture generator, the Builder says so on one `FOR THE MANAGER:` line and makes surfaces by script and from photographs whose terms allow it (`kit/06-ASSETS.md`, Generated and working pictures, and Terms of the tools).
- Dec 2, 2026, 6:40 AM MT (the manager's call): the two stills of the look sample, `boardwalk.look` beside `LOOK` and `boardwalk.test` beside `S02`. One tick fixes the state of the world for both. The walker's hands and tools are not drawn in them. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The Builder records the tick and the place of the light under "Decisions made by the Builder". A still's take need not be the film's take. The state at that tick: the vine curtain is cut and its pieces lie on the planks. The tick lies within the walker's 8 s stop at the broken end: the alligator, on its line, has passed the deck's end and glides off to the right of the deck, and the Builder picks the tick, through both cameras, at which most of it shows from the camera of `LOOK`. The Builder checks this in the scene and logs what it finds (`kit/07-QUALITY-BAR.md`, Judged views).
- Dec 2, 2026, 6:40 AM MT (the manager's call): in the human-motion test clip of Phase 3 the thing picked up is a loose stone. It is picked up from the deck and thrown into the water, which is also the water test's thrown stone (`kit/03-METHOD.md`, The performer).
- Dec 2, 2026, 6:40 AM MT (the manager's call): unit sheets. Before work on a unit starts, the unit's owner writes its sheet, `kit/sheets/<unit>.md`: the unit's rows of `kit/02-SUBJECT.md`, its views, its keys and pending pictures, its settled points, and its area in `world/layout.json`, each line citing its file and heading. The sheet adds nothing: where the sheet and a kit file differ, the kit file is the plan. It is made again after any addendum that names the unit. It is read at the start of every task on that unit and after a compaction (`kit/00-README.md`, Working protocol).
- Dec 2, 2026, 6:40 AM MT (the manager's call): fog and sun shafts are a part with a method, a test and a fallback. The shafts are not baked. Outside, the fog is a volume that drifts on the fixed clock, lit along each eye ray where the sun reaches it through the canopy; the baked `sun` group holds the sun on surfaces only. The canopy is not in `world/layout.json`: the Builder builds it over areas 1 to 4, places its gaps so that shafts fall where `LOOK` and `S02` show them, and logs each. Of the outdoor areas only area 1 holds a sun-shaft point in the layout. Inside (areas 5, 6, 7, 7a and 8) a shaft is the daylight of one opening, whose point the layout gives in `fires`. It is made the same way with a light of its own, which the Builder aims so that the shaft and its bright patch fall where the unit's picture and the layout's note put them, and logs. The site sun's direction is not used inside. The baked `openings` group holds the same light on surfaces only. Planning tested nothing of it: UNKNOWN, the twelfth row of `method.unknowns` (`kit/03-METHOD.md`, Fog and sun shafts).
- Dec 2, 2026, 1:59 PM MT (the manager's call): the sound test and Review stop 2. The sound test is Brandon's own (`elevenlabs.capWords`), and it is the first thing bought: row 1 of `elevenlabs.order`. In this order: the price test, the model test, the bracket test, one take of file 1 of every cue of the test list (`elevenlabs.soundTest.cues`) on `elevenlabs.soundModel`, then, after the free fixes, one remake of each take of the test list that failed a check. It is bought inside the first cap less the credits kept for his notes (`elevenlabs.cap`, `elevenlabs.heldForNotes`). It is started at the start of Phase 2, once the private sound repo exists. The test list is the manager's (Dec 2, 2026): one file of each cue named, chosen so that every group and every kind of sound is heard. No cue leaves the sound list because of the test. A take of the test on the model in use, at its row's own length, that passes the checks counts as that row's file and is not bought again. When row 1 ends, the test goes to Brandon as Review stop 2, in the first status after, in Phase 2 or in whatever phase the build then is. The numbers of the stops are names and not an order: stop 2 is likely to reach him before stop 1. The stop shows the model test, marked A and B, with no model name; the bracket test, named as what it is; one sampler for each group of the test list; and the credits spent of the first cap. They are videos in the sampler's format, 1280x720, plain text on a plain dark ground, with nothing drawn on a picture. The stop asks one thing: approve the sound test, or send notes. His notes on the test are worked at once from what is left under the cap in force (row 7), and the stop is delivered again with what changed. What waits at stop 2 is everything after the sound test: rows 2 to 5 of `elevenlabs.order`, and the full cap (`elevenlabs.capAfterSoundTest`); and while those rows wait for his approval, the final render and `BUILD COMPLETE` wait for them. His approval reaches the config only by the manager's addendum (`elevenlabs.soundTest.approvedWords`). Then rows 2 to 5 are bought, in whatever phase the build is. Phase 5 has no review stop: it buys rows 2 to 5 once he has approved, places the sounds in the world and sends the samplers of row 6 (`kit/12-SOUND.md`, 5. Spending; `kit/08-BUILD-ORDER.md`, The three review stops).
- Dec 2, 2026, 1:59 PM MT (the manager's call): the bracket test (`elevenlabs.bracketTest`). It is in the sound test because of his words. Brandon, Dec 2, 2026, 10:42 AM MT: "For the sound on 11 labs, don't forget on model v4 were able to put brackets and explain the sounds like [this]" Voice-typed; read as: on ElevenLabs' v4 model a sound can be described in square brackets. STATED on ElevenLabs' own pages, read by the manager Dec 2, 2026: `eleven_v4` is a speech model, and it takes tags in square brackets; the sound-effects generator has its own two models and takes a plain description. So the same three sounds as the model test are each asked once of `eleven_v4`, with a text that holds bracket tags only and no word to be spoken. It is part of row 1 of `elevenlabs.order`. Brandon hears each beside the same sound from the sound-effects model, each named plainly as what it is. If the first call is charged more than `elevenlabs.bracketTest.stopIfFirstCallOverCredits` credits, the other two are not made and the manager is told in one `FOR THE MANAGER:` line. It is the only use of a speech model in the build: its clips are heard in the sound test and nowhere else, and none ships in the world or in the film. If the account refuses the model or the call, the test is skipped with one `FOR THE MANAGER:` line and the rest of the sound test goes on. Whether `eleven_v4` gives a usable sound from tags alone is UNKNOWN. If Brandon likes the bracket way better, that is a note of his at Review stop 2, and the manager answers it by addendum (`kit/12-SOUND.md`, 1. What Brandon said).
- Dec 2, 2026, 1:59 PM MT (the manager's call): where the sound files live, until Brandon has answered the question of where generated sound may live. No generated sound is committed to this repo as a file of its own, and none is published at an address by itself. The kept files are in the private sound repo (`elevenlabs.sourceRepo`). The lead creates it in Phase 0, on the word of the opener's sentence that names it, and clones it at `audio/private/`, which this repo ignores. No paid call is made until it exists and a test push to it has succeeded. If it cannot be made, the lead writes one `FOR THE MANAGER:` line, makes no paid call, and builds everything that costs nothing. After each cue the ledger row and the record are committed and pushed to this repo, and the kept files to the private one, before the next cue is started. The live world loads packs, several sounds in one file and none of one sound alone, copied into `public/audio/` at build time; this repo ignores `public/audio/` too. The pack index, `audio/packs.json`, is text in this repo and names each pack and each sound in it. The live address is deployed from the lead's workspace, so it carries the packs. A deploy made from this repo alone builds a silent world, and that is not a failure. Samplers, the videos of the sound test, stems and the mixed soundtrack as files of their own reach Brandon as attachments in the chat. This repo keeps text only: `audio/records/`, `audio/LEDGER.csv`, the rows of `ASSETS.md` and the pack index. How Brandon's own hosting gets the packs waits on his answer (`host.note`; `kit/12-SOUND.md`, 10. Where the sound files live).
- Dec 2, 2026, 1:59 PM MT (the manager's call): the opener check. The opener is Brandon's to paste, and he may change a line before he pastes. Compare the opener with the config, line by line: the final resolution (`film.finalResolution`), the ElevenLabs budget (`elevenlabs.cap`), the quality clock (`quality.hours`), the review stops (`review.stops`), and the three sentences of its Notes on the hold, the pictures and the private sound repo (`hold.liftedWords`, `keysPendingWords`, `elevenlabs.sourceRepo`). A field of the opener that is missing is the first-minute check of `kit/shared/openers.md`: stop and ask for it. Where a line differs from the config, or one of the three sentences is missing from its Notes, log both as they read under "Notes from Brandon" in `kit/PROGRESS.md`, write one `FOR THE MANAGER:` line, change no config, and keep building from the config. Two things follow at once, because they only ever lower a spend: where the opener's ElevenLabs line names a smaller number than `elevenlabs.cap`, or no number, no paid call is made until the manager's addendum, which, where the line names a number, sets the cap to it and with it the credits kept for his notes and the test list; and where the sentence on the private sound repo is missing, the repo is not created and no paid call is made until the manager's addendum. Either is a hold of the opener check. Write the result of the check on the "Opener hold" line under Status in `kit/PROGRESS.md`: `none`, or what is held back. `npm run sound` makes no paid call unless that line reads `none`, and a hold written there is changed to `none` only on the manager's addendum. Where the sentence on the pictures is missing, the pictures of `keys` stay the targets by the manager's call, and no message to him says that Brandon approved the set until the manager's addendum brings his words on it: where a message would say "its approved picture", it says "its picture" (`kit/08-BUILD-ORDER.md`, Phase 0 · Ground truth).
- Dec 2, 2026, 1:59 PM MT (the manager's call): how a stop is shown. At a review stop no picture or video sent is taller than about 1.5 times its width. The `REVIEW` block, with its one question, is the first message of the stop; where one message cannot carry every file, the rest follow at once in the next (`kit/08-BUILD-ORDER.md`, The three review stops; `AGENTS.md`, Showing the work).

Later calls:

- Addendum 001, Dec 2, 2026, 3:54 PM MT (`kit/addenda/001-hosting-pushes-opener.md`), in force from the first step of the build. How each part was applied:
  - Part A (where things are hosted): `vercel.json` with both locks shut is in the first commit this build pushes, the mark is chosen and the skip step was run by hand both ways (Decisions made by the Builder). The working address and the working review page stay private for the whole build, and a look without an account that is refused is the pass. `README.md` names no Perplexity address. Nothing goes up on Vercel before Brandon's go, asked once after Review stop 3. `BUILD COMPLETE` never waits for Vercel.
  - Part B (a failed push): no paid call is made while the newest push to the private sound repo has not gone through; `npm run sound` will check that before each paid call; two failed pushes in a row to either repo go to the manager at once and the paid calls rest. No paid call has been made.
  - Part C (an edited opener): the whole pasted block was compared with `kit/10-KICKOFF.md`, lines 23 to 34. No difference (Opener), so the "Opener hold" line reads `none`.
  - Part D (the first cap, clock times): 3,000 stands, as his paste names it. A time of day without a zone is read as Mountain Time.
  - Part E (the copy of the shared rules): five files copied, `PERPLEXITY-FACTS.md` left as it stands here, the newer one read in the private repo at `7921650` (Status, Shared rules). Nothing of its new section is written in this repo.
- The manager's mail of Dec 2, 2026, 5:34 PM MT, the first to the build. It starts no work: the start is Brandon's paste of 5:28 PM MT and his "Start it here" of 5:30 PM MT. Its five parts:
  - Part 1, "Brandon's words in my chat since your start": named here by its heading only, as the mail asks. It changes nothing in what is bought or when. Addendum 002 carries it (Parts B and C), in the repo since commit `ba4152e` (Dec 2, 2026, 6:12 PM MT).
  - Part 2, "This chat is the build chat": where the kit says that the build chat is new, or titled "Swamp Temple Expedition (Building)", read: this chat. The Builder does not rename the chat. The repo is the plan, and what this chat and its helpers remember from planning is not; where they differ the repo holds. The manager's mails from before 5:28 PM MT are spent. The build works in a fresh clone of `main` in a new folder (done, 5:35 PM MT). Nothing from the planning-era disk goes into the repo and none of it is deleted; a file of it that seems needed is named to the manager in one line first. The picture targets are the files `keys` names, read from the fresh clone, and no picture file of the planning-era disk is opened. Helpers are made new for the build and briefed from the repo with the rule on grids word for word; the helpers of the picture rounds are left idle and not reused. Addendum 002, Part A, is the record of these calls and holds where it and the mail differ.
  - Part 3, "The rest of the hosting note (addendum 001, Part E, rule 3)": named here by its heading only. It is kept in the chat, and nothing of it is written in this repo.
  - Part 4, "How I hear you": every `FOR THE MANAGER:` line is mailed to the manager's chat as well; one line by mail when a phase ends and when a review stop is shown, with the commit, and it is never waited on.
  - Part 5, "What stays his": a review stop is released only by Brandon's own words. A new cap, his approval of the sound test, or a sound model he names reaches the build only by the manager's addendum.

- Addendum 002, Dec 2, 2026, 6:11 PM MT (`kit/addenda/002-this-chat-first-cap-compilation.md`, commit `ba4152e`, merged into the lead's clone at 6:12 PM MT and read whole at 6:13 PM MT). It starts no work and stops none. How each part was applied:
  - Part A (this chat builds): this chat is the build chat and has not changed its title. The build works in a fresh clone in a new folder (5:35 PM MT) and from the repo alone. Nothing from the folders of the planning days has gone into the repo and none of it is deleted. No picture file of those days has been opened; the picture targets are the files of `keys` in the fresh clone. The helpers are new (Running agents) and the helpers of the picture rounds are idle. Rule 8, what is read after a compaction: two compactions have taken place, at about 6:00 PM MT and at about 6:15 PM MT. The second came after this addendum was first read, and the 6:16 PM MT status named only the first: corrected in the status after it. After the second, between 6:17 and 6:19 PM MT, read again from disk, whole: `kit/PROGRESS.md`, addendum 001, this addendum, `kit/addenda/README.md` and the six files of `kit/shared/`. Each later compaction and its whole re-read is one line in the Session log.
  - Part B (the first cap is his own number): no number changed. From now on a status, a record or a ledger gives the first cap as Brandon's own number, with the date and time of his words (Sound; Notes from Brandon).
  - Part C (the sound test as one audio file): nothing to do yet. It is done in the step that makes the videos of Review stop 2: the compilation and its time list are made at no cost in credits, checked by machine, pushed to the private sound repo, and one `FOR THE MANAGER:` line goes to the manager by mail. It goes into the brief of the owner of `pipeline/sound/`.
  - Part D (a file is attached as a copy): rule 1 has been the Builder's own rule since 6:02 PM MT and is in the brief of both build helpers. Rule 4: the lead reads the list of staged files before each commit, and its clone refuses a commit that changes a file lying under `references/`. Rule 5 was met before the addendum came: the look pick was put back from commit `eeafc4f` (Session log, 6:02 PM MT). Rule 6, checked Dec 2, 2026, 6:13 PM MT: no file under `references/` shows as changed in the lead's clone, and all 26 pictures of `keys` match the config and `references/approved/MANIFEST.sha256` (`keysPending` holds none).
- The manager's mail of Dec 2, 2026, 6:13 PM MT, on addendum 002. It starts no work and stops none. It asked for a pull with a rebase; the addendum had by then come in by a merge (commit `9f31ce5`), as `AGENTS.md` has it (Push: merge, never rebase), and the kit holds over a mail. On the disk: the Builder's call holds (stills and short tests on the lead's machine, longer renders on helpers' machines, the folders of the planning days stay); if a step is refused for disk, or free space falls under about 4 GB, the manager gets one line with the folders by size before anything is removed.
- The manager's mail of Dec 2, 2026, 6:16 PM MT, a correction: the words "pull with a rebase" in the mail of 6:13 PM MT were a mistake and not a call. `AGENTS.md`, line 210, holds as written: fetch and merge, never rebase. The merge `9f31ce5` was right.
- The manager's mail of Dec 2, 2026, 6:16 PM MT, a fact: Partner read addendum 002 whole in both repos and passed it at 6:14 PM MT with no change. No addendum follows from its check.

## Notes from Brandon

- Dec 2, 2026, 5:11 PM MT, in this chat, before the opener: "Start listen to manager". Applied: his words went to the manager at once, and the chat took its work from the manager's mail.
- Dec 2, 2026, 5:28 PM MT, in this chat: the BUILD MODE opener (Opener, above). The chat was titled "Swamp Temple Expedition (Planning)" at that minute. The manager's mail of 4:57 PM MT had asked for one question to him if he pasted the block here, so the lead asked whether he wants the build started in this chat.
- Dec 2, 2026, 5:29 PM MT, in the manager's chat (https://www.perplexity.ai/computer/tasks/e3024a60-59ab-4d07-9194-addf68eb2230), whole, as addendum 002 gives it: "They should be working now in the already existing chats". Applied: read by the manager as his word that the build runs in the chat the project was planned in (addendum 002, Part A).
- Dec 2, 2026, 5:30 PM MT, in this chat, his answer to that question: "Start it here". Applied: the build started here at 5:30 PM MT. His words and their time were mailed to the manager.
- Dec 2, 2026, 5:31 PM MT, in the manager's chat (https://www.perplexity.ai/computer/tasks/e3024a60-59ab-4d07-9194-addf68eb2230), whole, as addendum 002 gives it: "Sound cap for 11 land 3000 each provide audio file here for me to review the sounds complication". Voice-typed; the manager reads it as: the first cap for ElevenLabs is 3,000 credits for each of the two projects, and the sound test is to reach him as an audio file too, one compilation of its sounds, in the manager's chat. Applied: 3,000 is his own number for the first cap from that minute, and no number changed (addendum 002, Part B); the compilation is made with Review stop 2 (addendum 002, Part C).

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

Every agent goes here when it starts (AGENTS.md, Working rules). Each works on a machine of its own, was briefed from the repo with the rule on marked pictures word for word, has `work.agentWaitMinutes` (120) minutes and returns what it has at the limit, pushes to its own branch at least every `work.heartbeatMinutes` (20) minutes, and never pushes to `main`.

| Agent | Started | Limit | Branch | Work | State |
| --- | --- | --- | --- | --- | --- |
| `engine_builder` | Dec 2, 2026, 6:08 PM MT | 8:08 PM MT | `agent/core` | Phase 0, step 8: the config loader, seeded random, the fixed clock, the sampler, the frame interface, the modes, the heavy test scene, and `build`, `test`, `still`, `budget`, `determinism` | working |
| `tools_builder` | Dec 2, 2026, 6:08 PM MT | 8:08 PM MT | `agent/tools` | Phase 0, steps 6, 8 and 12: `caps`, `world`, `gate`, `status`, `look` | working |
| `sandbox_tester` | Dec 2, 2026, 5:52 PM MT | done 5:56 PM MT; two short tests more from 6:10 PM MT | `agent/sandbox-test` (an empty commit in each repo) | Phase 0, step 7: what a helper on its own machine can do | finished 6:12 PM MT, all three tests passed; idle |

The helpers of the picture rounds of planning are left idle and are not used by the build (Calls by the manager, Dec 2, 2026, 5:34 PM MT).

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

- Dec 2, 2026, 5:43 PM MT: `fa59f4d` to `main`, taken at the first try. The first push of the build. It carries `vercel.json` with both locks shut; its message holds no mark, and the skip step run by hand on it ends 0.
- Dec 2, 2026, 5:51 PM MT: `eeafc4f` to `main`, taken at the first try. The clock and the opening status.
- Dec 2, 2026, 6:01 PM MT: `0629182` to `main`, taken at the first try. The pinned packages and the lockfile. It also carries the changed file of the look pick (Session log, 6:02 PM MT).
- Dec 2, 2026, 6:02 PM MT: `20fe259` to `main`, taken at the first try. The look pick put back as approved.
- Dec 2, 2026, 6:06 PM MT: `8dd0175` to `main`, taken at the first try. The browser launcher and the commands named.
- Dec 2, 2026, 6:12 PM MT: `9f31ce5` to `main`, taken at the first try. A merge: the manager's addendum 002 (`ba4152e`) had come in while `8531306` (the private sound repo, the account read, the helpers) was being committed.
- Dec 2, 2026, 6:15 PM MT: `b086ae7` to `main`, taken at the first try. Addendum 002 logged, step 7 done.

## Session log

- Dec 2, 2026, 5:30 PM MT: the build starts in this chat (Notes from Brandon). Stop condition 1 checked first, MEASURED: all 26 files that `keys` names exist and each matches its sha256 in the config and in `references/approved/MANIFEST.sha256`; `keysPending` is empty.
- Dec 2, 2026, 5:33 PM MT: the start check (`kit/08-BUILD-ORDER.md`, Before Phase 0, in every task). Pass. The kit does not say draft: the "Build:" line read "not started. The kit is final (Dec 2, 2026)", and the kit lies in `kit/`, not under `planning/kit-draft/`. The seven keys as they read at commit `2423ffb`:
  - `hold.liftedWords` (1,758 characters, sha256 `6ffc9ca2f8bddd2e6fed7a58aa4dea4c96faf7396a984742470dacf10b65c1ca`) opens: Brandon, Dec 2, 2026, 10:50 AM MT: "Awesome, yeah everything you just said sounds great to me. Let's get the models to work on this as soon as you're done with the plan."
  - `quality.hours`: 36
  - `quality.pickedOn` (1,634 characters, sha256 `a279ac746a77bf2f0a7f34fad5839e46d9bf2a15c5bd29ac9c57d4989b7be689`) opens with the same words of his, of the same minute.
  - `film.finalResolution`: "4K only", one of the four answers of the opener.
  - `film.finalResolutionWords` (1,683 characters, sha256 `f86bef96d7089cf1fccc70eca62ef97415215708944ab17fc7ea2bcc8e359446`) opens with the same words of his.
  - `review.words` (1,779 characters, sha256 `a5d83b19b9b3fd7fcbce06b9195802d3a342627d31f473f3d93f3175463bc2c0`) opens with the same words of his.
  - `keysPendingWords` (2,327 characters, sha256 `f39bd8048e17ec7138cebd022f6521de4b40e8e8e9a51292af5250909fec2c84`) opens with the same words of his.
- Dec 2, 2026, 5:35 PM MT: Phase 0, step 1. The opener is recorded and checked: no difference (Opener). A fresh clone of `main` at `2423ffb` is the working copy.
- Dec 2, 2026, 5:38 PM MT: the wake-up is set, every 30 minutes, to this chat (Status).
- Dec 2, 2026, 5:39 PM MT: Phase 0, step 2. The shared rules were read at `7921650`; five files copied, none of them changed by it (Status, Shared rules).
- Dec 2, 2026, 5:42 PM MT: Phase 0, step 3. `vercel.json` written with both locks shut and the skip step run by hand (Decisions made by the Builder). "Build:" reads `in progress`. First push of the build: see Push log.
- MEASURED on the lead's machine, Dec 2, 2026, 5:37 PM MT: 7.3 GB of disk free of 20 GB, under `work.freeDiskGb` (10). About 3.7 GB of it is planning-era folders, which stay (the manager's call). Renders check free disk before they start; the long renders are planned for helper machines. One `FOR THE MANAGER:` line goes with the opening status.
- Dec 2, 2026, 5:44 PM MT: Phase 0, step 4, begun. MEASURED: `ffmpeg` and `ffprobe` 8.0.1 are on the path (`/usr/bin`). Blender is not on the path. Blender 4.5.17 LTS for Linux was fetched from a mirror the Blender site lists (https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/), with the release's sha256 list from the same folder, because download.blender.org answered this machine with a challenge page (MEASURED, HTTP 403). It goes into `.tools/`, which git ignores, once its sha256 has been checked. Why 4.5 LTS and not the newer 5.x the mirror also lists: it is the long-term release, and its scripting interface is the one the pipeline scripts are surest of.
- Dec 2, 2026, 5:47 PM MT: `npm run clock` built and run (Clock). Its arithmetic was tried on made-up times before the first real tick, MEASURED: a first tick adds 0; ten minutes later adds 600 seconds; a tick with the quality clock running adds to both; a restart of the machine, the start of a task, a three-hour gap and a clock that ran backwards each add 0; hours added with no number add 12.
- Dec 2, 2026, 5:51 PM MT: Phase 0, step 5. The opening status is delivered with Brandon's look pick and one test video made from it (Latest pictures). `npm run look` and `npm run caps`, the check of Blender with no window, and the measuring of the largest file each hand-off way carries follow it.
- Dec 2, 2026, 5:54 PM MT: the opening status was delivered (Latest pictures), and its `FOR THE MANAGER:` lines went to the manager's chat by mail at the same minute.
- Dec 2, 2026, 5:52 to 5:56 PM MT: Phase 0, step 7, first part. A helper on a machine of its own ran the test of what such a helper can do (Workspace record): clone, video, a file back, a push to its own branch, and the picture-size test. All passed. The limit for a file attached to a helper's message is 50 MiB.
- Dec 2, 2026, 5:55 PM MT: Phase 0, step 4. Blender 4.5.17 LTS runs with no window (Workspace record).
- Dec 2, 2026, 6:00 PM MT: Phase 0, step 6, first part. The packages are pinned with a lockfile (Pinned versions).
- Dec 2, 2026, 6:02 PM MT: a fault of the Builder's, found and mended. At 5:54 PM MT the step that attaches a file to a message wrote into the file it was given: it added one block of 12,733 bytes (a PNG chunk named `caBX`, a record of where a picture comes from) to `references/approved/Swamp Temple Expedition - R2 A2 - 2720x1530.png`, the picture `LOOK`. Its pixels did not change (MEASURED: the decoded pixels of the two files are the same, and the picture Brandon received is the picture he picked), but its sha256 did, and the changed file went into commit `0629182` (6:01 PM MT) with the packages. Found at 6:02 PM MT, on reading that commit's list of files. Mended in the commit after it: the file is put back from commit `eeafc4f`, its sha256 is again `cf5e2a6bbf6d6eed758d03e5a0a7de0807174f9883d74aaec4c2d1fc52a2b0a6`, and all 26 pictures of `keys` match the config and `references/approved/MANIFEST.sha256` again (MEASURED, 6:02 PM MT). Commit `0629182` stays in the history with the changed file, because pushed history is never rewritten. Nothing was built from it: the one helper that had cloned by then cloned `eeafc4f`. The rule that follows is under Decisions made by the Builder.
- Dec 2, 2026, 6:04 PM MT: the cause of the 6:02 PM MT fault is confirmed by a second file (MEASURED): the test video attached in the same message, `out/work/opening/`, changed in the same second, 5:54:03 PM MT, from 6,198,953 to 6,211,808 bytes. Attaching a file to a message writes a record into the file itself.
- Dec 2, 2026, 6:05 PM MT: Phase 0, toward steps 8 and 13. The browser starts and draws WebGL2 in software at 3840x2160 on the lead's machine (Tool record). The commands of the architecture are named in `package.json`.
- Dec 2, 2026, 6:08 PM MT: two build helpers started, each on a machine of its own (Running agents). The lead keeps `package.json`, `tools/lib/browser.mjs`, the clock and the records; each helper owns the files its brief names, so that no two write the same file. The two meet at one module, `tools/lib/capture.mjs`, whose three calls are fixed in both briefs.
- Dec 2, 2026, 6:10 PM MT: Phase 0, step 7, second part. The private sound repo is created, cloned at `audio/private/`, and takes a push from the lead and from a helper (Sound). The ElevenLabs account was read at no cost: the plan is Creator (Sound).
- Dec 2, 2026, 6:12 PM MT: the manager's addendum 002 came in (commit `ba4152e`) and was merged (`9f31ce5`). Read whole at 6:13 PM MT and logged as its last section asks (Calls by the manager, Notes from Brandon, Sound).
- Dec 2, 2026, 6:13 PM MT: addendum 002, Part D, rule 6, checked once: no file under `references/` shows as changed in the lead's clone, and all 26 pictures of `keys` match the config and the manifest.
- Dec 2, 2026, 6:12 PM MT: Phase 0, step 7, third part. A helper on its own machine read the ElevenLabs account with the saved credential, at no cost (Sound). Step 7 is done.
- Dec 2, 2026, 6:14 PM MT: `tools_builder` pushed `agent/tools` (`4454338`): it reports `npm run caps` working on its machine, with drawing buffers of 1280x720, 2720x1530 and 3840x2160 read back right. Not yet checked by the lead.
- Dec 2, 2026, 6:15 PM MT: the status of the 6:08 PM MT wake-up was written. It went out a minute later (next line). Nothing new was attached: no picture of the build exists yet.
- Dec 2, 2026, 6:16 PM MT: the status went out, and its six `FOR THE MANAGER:` lines went to the manager's chat by mail (mail `bf5deb04-02bf-56a8-9139-bdefddf3ab6f`).
- Dec 2, 2026, 6:16 PM MT: two mails from the manager, a correction and a fact, each logged in one line (Calls by the manager).
- Dec 2, 2026, 6:19 PM MT: the whole re-read after the compaction of about 6:15 PM MT is done (addendum 002, Part A, rule 8): `kit/PROGRESS.md`, both addenda, `kit/addenda/README.md` and the six files of `kit/shared/`, each read whole from disk. The steps of Phase 0 were read again in `kit/08-BUILD-ORDER.md` before the work went on.
- Dec 2, 2026, 6:18 PM MT: `tools_builder` pushed `agent/tools` again (`c5b13ee`): it reports `npm run world` working, 44 of 44 checks, 17 tests green. Not yet checked by the lead.

## From planning (Dec 1, 2026)

Written by the planner, and brought up to date by the manager on Dec 2, 2026, when the kit was made final. The Builder does not edit this section. What the Builder measures itself goes in the sections above and wins over a line here.

### The hold

- Brandon held the final plan on Dec 1, 2026. 3:29 PM MT: "Hold off on writing the finalize plan". 7:06 PM MT: "let's just hold off on the final plan so all questions have been answered".
- He lifted the hold on Dec 2, 2026. Brandon, Dec 2, 2026, 10:50 AM MT: "Awesome, yeah everything you just said sounds great to me. Let's get the models to work on this as soon as you're done with the plan." His words answered the manager's reply of about 10:47 AM MT to his message of 10:42 AM MT. His words, and what they answer, are in `hold.liftedWords`; the whole exchange of that morning is in `hold.exchange`, in order. The manager made the kit final on Dec 2, 2026, after that word.
- What his words of Dec 2, 2026 settled, each with the key that holds the words: the hours of the quality clock, 36 (`quality.hours`, `quality.pickedOn`); the final resolution, 4K only (`film.finalResolution`, `film.finalResolutionWords`); and the three review stops (`review.stops`, `review.words`). He named no number of hours, no resolution and no number of stops himself: his words are his yes to the manager's reply, which, by the manager's own account (`hold.exchange`), listed them. The final picture set, every picture of it a key (`keys`, `keysPendingWords`), is not settled by those words alone: by the same account the reply offered him words for the pictures, and he did not use them. The manager read all of this back to him between 10:50 and 10:53 AM MT. He has not answered the read-back, and silence is not his yes. So the opener he pastes names the hours, the resolution and the stops and says that the final picture set is approved, and his paste is his word for it (`kit/10-KICKOFF.md`, Start the build).
- The start check stays as a rule: nothing starts from a kit whose `hold.liftedWords` does not hold his words with their date. Only his own words lift a hold of his. A yes to the pictures, to the numbers or to the review stops is not that word (`hold.note`; `kit/08-BUILD-ORDER.md`, Before Phase 0, in every task). The "Build:" line under Status says where the build stands.
- Among the pictures, what Brandon picked himself is the key `LOOK` alone. Every other picture in `keys` is a key of the final picture set (`keysPendingWords`).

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

Named in `config/showcase.json` (`settled`), each with its id, its point and where it comes from. On these the kit beats the picture. They are the manager's rulings (Dec 1, 2026). They are the manager's calls, not Brandon's approvals. He was told of them on Dec 1, 2026, 11:30 PM MT, and his word changes any of them. These points rest on keys of the final picture set (`keysPendingWords`): `SP3`, `SP6`, `SP7`, `SP8`, `SP10`, `SP12` and `SP14` (the `from` field of each in `settled`). No point waits for a word of his. `settled` holds `SP1` to `SP16` and the layout entry, whose id is `layout`: it is not an SP point, and it records the layout's rulings and its sha256. The manager's rulings of Dec 2, 2026 made no new id; they are under "Calls by the manager" above.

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

Nothing is open before a start. The five lines that had to be filled before a start are filled ("The hold", above): four by his words of Dec 2, 2026, and the fifth, on the final picture set, by those words together with the opener he pastes, which says that the set is approved (`keysPendingWords`). The cap in force is the first cap, for the sound test (`elevenlabs.cap`). The opener names each of them and is his to paste. He may change a line before he pastes; Phase 0 then runs the opener check (`kit/10-KICKOFF.md`, Start the build; `kit/08-BUILD-ORDER.md`, Phase 0 · Ground truth).

Still his, from the start on:

- The paste of the opener. A message from the manager never starts a build.
- His approval of the sound test, at Review stop 2. It reaches the config only by the manager's addendum, which puts his words with their date in `elevenlabs.soundTest.approvedWords` and raises the cap to the full cap (`elevenlabs.capAfterSoundTest`). Until then rows 2 to 5 of `elevenlabs.order` are not bought.
- His answer to the question of where generated sound may live. Until he has answered, the files are in the private sound repo (the manager's call, Dec 2, 2026; `kit/12-SOUND.md`, 10. Where the sound files live). How his own hosting gets the sound packs waits on that answer (`host.note`).

Rules that stay, though nothing triggers them now:

- A cap that is not a number does not fail the start; it means no call to ElevenLabs of any kind, not even a test. The same holds for the credits kept for his notes (`elevenlabs.heldForNotes`), which are the manager's number, set with the cap.
- Once a build has started, six keys change only by the manager's addendum: `elevenlabs.cap`, `elevenlabs.capWords`, `elevenlabs.heldForNotes`, `elevenlabs.soundModel`, `elevenlabs.soundModelWords` and `elevenlabs.soundTest.approvedWords` (`kit/addenda/README.md`).
- A picture the manager adds later, by addendum, goes in `keysPending`, which is empty now. Its entry moves to `keys` only by addendum, with Brandon's words and their time.
- The final resolution is asked before the final render, with the measured numbers, only if `film.finalResolution` reads "Ask before final render". It reads "4K only" (`film.finalResolutionWords`), so it is not asked.

Asked during the build, not before it:

- The exact prompt text for the With Prompt cut, at the rough cut (Phase 1). It holds the With Prompt cut, and so `BUILD COMPLETE`; no other work waits for it.
- His music file. The final render waits for it.
- The render host, before the final render, with the measured hours and the disk space each way. One question a message (`kit/08-BUILD-ORDER.md`, Phase 7 · Quality finish and delivery).
- Parked units get no question of their own: they are shown together at Review stop 3 or at the quality check, whichever comes first, and his one answer there covers them (the manager's call, Dec 2, 2026; `kit/07-QUALITY-BAR.md`, The critics).
- The walker's own hands, which no picture settles, are among the things to check at Review stop 1; they get no question of their own. Until he says otherwise: plain bare hands, no gloves (the planner's call, Dec 1, 2026).

Picked by the manager, and his to change at any time:

- The sound model: `elevenlabs.soundModel`, the manager's pick (Dec 2, 2026). He hears both models in the model test, which is part of the sound test (Review stop 2), marked A and B, and may overrule by ear; then the manager's addendum sets `elevenlabs.soundModel` and `elevenlabs.soundModelWords` (`kit/12-SOUND.md`, 5. Spending).
- The look of the pick-up messages: floating words, warm white, soft shadow, no panel (`messages.look`). The manager's pick from the design study (Dec 1, 2026), shown to Brandon (see "Brandon's words of 11:51 PM MT" below). If he picks another look, the manager changes `messages.look` by an edit to the config before a build has started, by addendum once a build has started.
- The walker's own breath and effort: none is made (the manager's call, Dec 2, 2026; `kit/12-SOUND.md`, 2. The direction).
- Music in the live world: the live world plays no music (the manager's call, Dec 2, 2026; `kit/12-SOUND.md`, 7. Music).
- The number of the first cap: 3,000 (`elevenlabs.cap`). He named no single number. 3,000 is inside his words and is what the manager told him on Dec 2, 2026 (`elevenlabs.capWords`). The opener names it, and he may change it there before he pastes.
- Where the generated sound files live: the private sound repo (`elevenlabs.sourceRepo`), until he has answered the question of where generated sound may live (the manager's call, Dec 2, 2026; `kit/12-SOUND.md`, 10. Where the sound files live).

The one art item that was open for Brandon, the form of the idol in `S12b`, is closed (`world.openArt`): `S12b` is a key of the final picture set, which the opener he pastes approves (`keysPendingWords`), so the form is kept as the picture shows it, as the manager recommended. A note of his at a review stop can still change it.

### Brandon's words of 11:51 PM MT

- Dec 1, 2026, 11:51 PM MT, on the pictures he had been sent one minute before: "These look great!"
- What he had been sent: the floating-words picture of the pick-up messages, which is a Desert Tomb Expedition design study, and Desert Tomb Expedition picture sheet 2 with its two new ending pictures.
- What it covers in this project: the look of the pick-up messages (`messages.look`), as seen by him. This project has no picture of that look.
- What it does not cover: it is not his last look at the scene and thing pictures (`keysPendingWords`), it settles no number, and it does not lift the hold.
- What Dec 2, 2026 changed: his own words of that day, and not this message, settled the hours, the resolution, the review stops and the hold, as each key tells it (`quality.pickedOn`, `film.finalResolutionWords`, `review.words`, `hold.liftedWords`). The final picture set is not settled by those words alone: the opener he pastes says that it is approved and that its pictures are the targets, and his paste is his word for it (`keysPendingWords`).
