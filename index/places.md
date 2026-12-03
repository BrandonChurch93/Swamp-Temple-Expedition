# Places: where files of the kit read against each other

Written Dec 2, 2026, 9:14 PM MT, by the helper on `agent/index-a`, for the lead. It is a reading and a note: it changes no file of the kit and is never the plan. The kit was read at `origin/main`, commit `f4036b4`.

What it holds: the 58 places that the seven indexes name under "Reads as a contradiction", each read again in both files, and 1 place the indexes missed, at the end.

- Numbers: 1 to 9 are items 1 to 9 of the index of `kit/03-METHOD.md`; 10 to 15 are `kit/12-SOUND.md` 1 to 6; 16 to 23 are `kit/01-BRIEF.md` 1 to 8; 24 to 30 are `kit/09-QA-GAUNTLET.md` 1 to 7; 31 to 41 are `kit/08-BUILD-ORDER.md` 1 to 11; 42 to 50 are `kit/02-SUBJECT.md` 1 to 9; 51 to 58 are `kit/04-LOOK.md` 1 to 8.
- An entry has four lines: its number and index item; the lines of the first side; the lines of the other side; then the rule and what holds, or why it is no contradiction, or my reading.
- Quotes are word for word, a whole sentence or a whole table cell, with " ... " only in the middle. A list number or a dash at the head of a line is left off. Each quote was checked by script against the named line of the named file as it stands at that commit (MEASURED). Where an index item names more lines than an entry can quote, the last line of the entry names the others.
- Counts (MEASURED by the script): (a) 35, (b) 20, (c) 3, which is 58; new places 1, of which 1 in (c).
- The places that touch Phase 1 or Phase 2: 1, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 22, 23, 26, 27, 29, 30, 33, 38, 39, 40, 42, 44, 45, 46, 47, 48, 49, 50, 59. Each says what it touches in its first line.
- Which rule is named for a place, and every line that begins "My reading", is the helper's, STATED, and is not a call of the manager's.

## (a) Settled

Place 1. Index item: 03-METHOD 1. Touches Phase 1 and Phase 2 (every status).
- `kit/03-METHOD.md` L382: "Attach generated working pictures as files in delivered status messages (`kit/shared/HOUSE-RULES.md`, Seeing the work, rule 4)."
- `kit/addenda/002-this-chat-first-cap-compilation.md` L133: "No file is attached to a message from where it lies. It is copied into a folder that git ignores, under `out/work/`, and the copy is attached."
- Settled by addendum 002, Part D, rule 1 (its line 143 lists L382). Holds: 002 L133. The pictures are still attached, each as a copy from `out/work/`.

Place 2. Index item: 03-METHOD 2.
- `kit/03-METHOD.md` L373: "Never draw a grid, cells, rulers or lines on a picture or a render, and never open one that has them (`AGENTS.md`, Blocked turns)."
- `AGENTS.md` L77: "So: never draw a grid, cells, numbered squares, rulers or lines across a picture or a render, and never open one that has them. ... Compare pictures side by side, unmarked."
- Settled by Which file wins, the table (`kit/00-README.md` L33: rules of work, blocked turns, are `AGENTS.md`). Holds: `AGENTS.md` L77, the fuller wording.

Place 3. Index item: 03-METHOD 3.
- `kit/03-METHOD.md` L60: "Nothing ships that a script cannot rebuild from the repo. The one exception is a splat file, and only if that addition is switched on (Scenery from the pictures, below)."
- `kit/03-METHOD.md` L329: "The kept sound files themselves are in the private sound repo and not in this one (`kit/12-SOUND.md`, 10. Where the sound files live)."
- Settled by Which file wins, the table (`kit/00-README.md` L43: how sounds are made, paid for, checked and placed is `kit/12-SOUND.md`) and the manager's call of Dec 2, 2026, 1:59 PM MT (`kit/PROGRESS.md` L297). Holds: L329, and L327 for his music; L60 holds for everything that is not sound.

Place 5. Index item: 03-METHOD 5.
- `kit/03-METHOD.md` L117: "The way of working that passes there is the way every other unit is made."
- `kit/03-METHOD.md` L119: "Phase 4 goes on meanwhile (the manager's call, Dec 2, 2026)."
- Settled by the manager's call named in L119, read with Which file wins, the table (`kit/00-README.md` L45: what happens in which phase is `kit/08-BUILD-ORDER.md`): `kit/08-BUILD-ORDER.md` L111: "The build team goes on with the blockouts and mechanisms of Phase 4 meanwhile." Holds: both; what goes on is blockouts and mechanisms. That the surfaces of the other units wait for the way that passes is my reading of the two together.

Place 8. Index item: 03-METHOD 8. Touches Phase 1 (the unit of moment 2 on the cut list).
- `kit/03-METHOD.md` L84: "Vines, root curtains, webs, the spiked logs and their ropes, the door and socket, the rings | `causeway`, `gate`, `logrun`, `roots`, `flooded`"
- `config/showcase.json` L121: `the plank walk over black water between giant trunks, the first vine curtain, and the broken end with open water beyond.`
- Settled by Which file wins, the table (`kit/00-README.md` L32: any number, id, name or file path is the config). Holds: `units.boardwalk.what`. The first vine curtain is `boardwalk`'s, and the row of L84 is read with `boardwalk` added.

Place 9. Index item: 03-METHOD 9.
- `kit/03-METHOD.md` L346: "See `kit/shared/HOUSE-RULES.md`, Repos (deploy check)."
- `kit/addenda/001-hosting-pushes-opener.md` L89: "The deploy check of the house rules is run as `kit/09-QA-GAUNTLET.md` has it. Vercel builds only a marked commit of a connected project."
- Settled by addendum 001, Part A, rule 26, which holds against that house rule (001 L14). L346 is on none of its lists and is read the same way. Holds: 001 L89.

Place 10. Index item: 12-SOUND 1. Touches Phase 2 (the cap the sound test is bought under).
- `kit/12-SOUND.md` L14: "3,000 is inside his words and is what the manager told him on Dec 2, 2026; it is the upper of the two and the manager's recommendation, and it is not his number."; `kit/12-SOUND.md` L83: "3,000 is inside his words and is what the manager told him on Dec 2, 2026; it is not his number (section 1)."
- `kit/addenda/002-this-chat-first-cap-compilation.md` L66: "From 5:31 PM MT on Dec 2, 2026, the first cap of this project, 3,000 credits, is Brandon's own number."
- Settled by addendum 002, Part B, rules 1 and 2 (its line 82 lists L14 and L83). Holds: 002 L66. The older lines tell how the number stood until 5:31 PM MT and are not rewritten.

Place 11. Index item: 12-SOUND 2. Touches Phase 2 (the sound test).
- `kit/12-SOUND.md` L102: "It is Brandon's own (section 1): the first thing bought, and the first sound he hears, as videos."; `kit/12-SOUND.md` L229: "They reach Brandon as attachments in the chat."
- `kit/addenda/002-this-chat-first-cap-compilation.md` L92: "Added to it: the sound test compilation, one audio file that plays what the videos of the stop play."
- Settled by addendum 002, Part C, rules 1, 2, 7 and 8, and Part D, rule 1 (its line 118 lists L229; L102 is read the same way). Holds: 002. The videos stay and go as copies; one audio file is added, pushed to the private sound repo, and the manager brings it to him.

Place 12. Index item: 12-SOUND 3. Touches Phase 2 (buying the sound test).
- `kit/12-SOUND.md` L226: "After each cue the ledger row and the record are committed and pushed to the public repo, and the kept files to the private one, before the next cue is started."
- `kit/addenda/001-hosting-pushes-opener.md` L138: "Where `kit/12-SOUND.md` has the ledger row and the record pushed before the next cue is started, that is read so: the push is made before the next cue, and where it fails, rules 1 and 3 say what waits."
- Settled by addendum 001, Part B, rule 5 (its line 145 lists L118 and L226). Holds: 001 L138. One failed push to the public repo does not rest the buying; the private repo's newest push must have gone through.

Place 13. Index item: 12-SOUND 4. Touches Phase 2 (the live address).
- `kit/12-SOUND.md` L227: "The live address is deployed from the lead's workspace, so it carries them."
- `kit/addenda/001-hosting-pushes-opener.md` L74: "No pack is in anything sent to Vercel, and no deploy to Vercel is made from a workspace: Vercel builds from the public repo, which holds no generated sound."
- Settled by addendum 001, Part A, rules 3, 15 and 17 (its line 126 lists L227). Holds: 001. Before delivery "the live address" is the private working address, which carries the packs; the world on Vercel is silent.

Place 16. Index item: 01-BRIEF 1. Touches Phase 2 (the cap the sound test is bought under).
- `kit/01-BRIEF.md` L38: "He named no single number for the first cap: 3,000 is inside his words and is what the manager told him on Dec 2, 2026, and it is not his number."; `kit/01-BRIEF.md` L160: "It is named in the opener he pastes, and it is not his number (`elevenlabs.capWords` holds his words; `kit/12-SOUND.md`, 1. What Brandon said)."
- `kit/addenda/002-this-chat-first-cap-compilation.md` L66: "From 5:31 PM MT on Dec 2, 2026, the first cap of this project, 3,000 credits, is Brandon's own number."
- Settled by addendum 002, Part B, rules 1 and 2 (its line 78 lists L38 and L160). Holds: 002 L66.

Place 17. Index item: 01-BRIEF 2. Touches Phase 2 (the sound test).
- `kit/01-BRIEF.md` L163: "The first sound he hears is the sound test, at Review stop 2 (`review.stops`)."
- `kit/addenda/002-this-chat-first-cap-compilation.md` L98: "How it reaches him. He asked for it in the manager's chat, so the manager brings it."; `kit/addenda/002-this-chat-first-cap-compilation.md` L133: "No file is attached to a message from where it lies."
- Settled by addendum 002, Part C, rules 1, 2, 7 and 8, and Part D, rule 1, which hold over kit lines (002 L18); 002 lists no line of this file. L163 goes on "It comes as videos, attached in the chat". Holds: 002. The videos stay, as copies; the one audio file is added and comes through the manager.

Place 18. Index item: 01-BRIEF 3.
- `kit/01-BRIEF.md` L175: "The film's public review page, made new at the end from `review/`, with the final film at the top, opened signed out before it is reported."; `kit/01-BRIEF.md` L191: "The Live link goes to the world's live address and its button reads "Try it out"."
- `kit/addenda/001-hosting-pushes-opener.md` L58: "The look signed out that must open is run once, at the two Vercel addresses, at delivery. No gate before `BUILD COMPLETE` waits for Vercel."
- Settled by addendum 001, Part A, rules 3, 7, 14 and 21 (its line 119 lists L175, L177 and L191). Holds: 001. Until a route is ruled the review page is opened from the workspace; at delivery both buttons go to the Vercel addresses.

Place 19. Index item: 01-BRIEF 4. Touches Phase 2 (the live address).
- `kit/01-BRIEF.md` L170: "Along the way: statuses with the live address, screenshots and the newest finished preview [HOUSE-RULES.md rules 2 to 7, 5a], ... and the three review stops (`kit/08-BUILD-ORDER.md`, The three review stops)."; `kit/01-BRIEF.md` L202: "The card's files and words go out with the portfolio package at delivery, ... (`kit/08-BUILD-ORDER.md`, Phase 7 · Quality finish and delivery)."
- `kit/addenda/001-hosting-pushes-opener.md` L48: "Where the kit names the live address or the deployed address before delivery, it means the working address."; `kit/addenda/001-hosting-pushes-opener.md` L103: "The portfolio package is never sent with a Perplexity address in it. It waits for the Vercel pass."
- Settled by addendum 001, Part A, rules 3, 14 and 34. None of L59, L170, L202 is on its lists; 001 L14 has `kit/addenda/001-hosting-pushes-opener.md` L14: "A line not listed that says the same is read the same way." Holds: 001. A status gives the working address, and the package waits.

Place 21. Index item: 01-BRIEF 6.
- `kit/01-BRIEF.md` L168: "The final resolution is not asked again: `film.finalResolution` reads "4K only", settled by Brandon's words of Dec 2, 2026 (`film.finalResolutionWords`), and that question is put only where the key reads "Ask before final render"."
- `kit/shared/HOUSE-RULES.md` L27: "The final resolution is still asked per project before the final render: a single 4K film, a single 1080p film, or both, with the 1080p one for the portfolio."
- Settled by Which file wins, the order (`kit/00-README.md` L23: Brandon's words come first, before the house rules). Holds: 01 L168. His words of Dec 2, 2026 are the answer for this project, so the question is not put twice.

Place 22. Index item: 01-BRIEF 7. Touches Phase 1 (the film's moments and the cut list).
- `kit/01-BRIEF.md` L97: "| 2 | The first vine curtain is cut and the swamp opens up. | `boardwalk`, `hands` | `LOOK`, `S02`, `T-A` |"
- `kit/03-METHOD.md` L84: "Vines, root curtains, webs, the spiked logs and their ropes, the door and socket, the rings | `causeway`, `gate`, `logrun`, `roots`, `flooded`"
- Settled as place 8, by Which file wins, the table (`kit/00-README.md` L32). Holds: 01 L97, which agrees with `units.boardwalk.what` (config L121).

Place 23. Index item: 01-BRIEF 8. Touches Phase 1 (the name of the rough cut and the previews).
- `kit/01-BRIEF.md` L170: "Previews are named `Swamp Temple Expedition - Preview NN - <What> - 1280x720.mp4`."
- `config/showcase.json` L1328: `"preview": "Swamp Temple Expedition - Preview <NN> - <What> - 1280x720.mp4",`
- Settled by Which file wins, the table (`kit/00-README.md` L32). Holds: `export.files.preview`, read by code, with `<NN>` as the place of the number.

Place 24. Index item: 09-QA-GAUNTLET 1.
- `kit/09-QA-GAUNTLET.md` L26: "Each row is run at the live address unless it says otherwise."; `kit/09-QA-GAUNTLET.md` L102: "A sign-in wall or a bare `auth_required` means it is not public, and the build fixes the publishing itself."
- `kit/addenda/001-hosting-pushes-opener.md` L58: "Every gate, check and "Done when" that names the live address, the deployed address or a look signed out is met at the working address, looked at signed in."; `kit/addenda/001-hosting-pushes-opener.md` L54: ""Fix the publishing yourself", in the kit and in the house rules, no longer applies to anything on the build chat's hosting. (the manager's call)"
- Settled by addendum 001, Part A (its line 124 lists L15, 26, 30, 44, 93, 102, 104, 109, 113, 114, 125). Holds: 001, rules 3, 6, 7, 14, 21 and 26. The rows are run at the working address, signed in; the look signed out is run once, at delivery.

Place 25. Index item: 09-QA-GAUNTLET 2.
- `kit/09-QA-GAUNTLET.md` L105: "The portfolio package went to the portfolio chat with the manager and Partner both copied (`kit/08-BUILD-ORDER.md`, Phase 7 · Quality finish and delivery; `kit/shared/HOUSE-RULES.md`, Portfolio Live link)."
- `kit/addenda/001-hosting-pushes-opener.md` L103: "The portfolio package is never sent with a Perplexity address in it. It waits for the Vercel pass."
- Settled by addendum 001, Part A, rules 32 and 34, which hold over kit lines (001 L14); L105 is not on its list. Holds: 001. The package is made ready and not sent, and `BUILD COMPLETE` does not wait for it.

Place 26. Index item: 09-QA-GAUNTLET 3. Touches Phase 2 (the sound test).
- `kit/09-QA-GAUNTLET.md` L93: "Samplers and the videos of the sound test reached Brandon as attachments in the chat (`kit/12-SOUND.md`, 10. Where the sound files live)."
- `kit/addenda/002-this-chat-first-cap-compilation.md` L133: "No file is attached to a message from where it lies. It is copied into a folder that git ignores, under `out/work/`, and the copy is attached."
- Settled by addendum 002, Part C, rules 7 and 8, and Part D, rule 1 (its line 116 lists L93). Holds: 002. They reach him as copies, and the audio file through the manager.

Place 27. Index item: 09-QA-GAUNTLET 4. Touches Phase 2 (the sound test).
- `kit/09-QA-GAUNTLET.md` L92: "The sound test, row 1 of `elevenlabs.order`, was bought first, ... and went to Brandon as Review stop 2: the model test marked A and B, with no model name, the bracket test named as what it is, one sampler for each group of the test list, and the credits spent of the first cap."
- `kit/addenda/002-this-chat-first-cap-compilation.md` L92: "Added to it: the sound test compilation, one audio file that plays what the videos of the stop play."
- Settled by addendum 002, Part C, rule 2, which holds over kit lines (002 L18); L92 is not on its list. Holds: 002 L92. The stop has the one audio file as well.

Place 28. Index item: 09-QA-GAUNTLET 5.
- `kit/09-QA-GAUNTLET.md` L76: "If he asked for both sizes, each cut exists at each size and no two files share a name."
- `kit/01-BRIEF.md` L181: "If he asks for both sizes, the 1080p film for the portfolio is `Swamp Temple Expedition - Portfolio Video - 1920x1080.mp4` (`export.files.portfolioVideo`) [HOUSE-RULES.md rule 14]."
- Settled by Which file wins, the table (`kit/00-README.md` L34: what Brandon receives is `kit/01-BRIEF.md`). Holds: 01 L181, one 1080p film for the portfolio. It rules nothing now: `film.finalResolution` reads "4K only".

Place 29. Index item: 09-QA-GAUNTLET 6. Touches Phase 1 (the cut list and the rough cut).
- `kit/09-QA-GAUNTLET.md` L77: "Length by `ffprobe`: the With Prompt cut is at most `film.maxSeconds`; the body is at most `film.bodySeconds`; the Without Prompt cut is the same film without the prompt opening."
- `kit/01-BRIEF.md` L115: "The body is `film.bodySeconds` seconds at `film.fps` frames a second (the planner's numbers, Dec 1, 2026)."
- Settled by Which file wins, the table (`kit/00-README.md` L34: how the film plays and cuts is `kit/01-BRIEF.md`). Holds: 01 L115, the body is that long. A body of that length also meets the "at most" of 09 L77 and of 08 L76.

Place 30. Index item: 09-QA-GAUNTLET 7. Touches Phase 1 and Phase 2 (the length of the walk, `npm run walk`).
- `kit/09-QA-GAUNTLET.md` L9: "Report remaining failures and what was tried; a failed required check stays open and blocks a finished claim."
- `kit/09-QA-GAUNTLET.md` L51: "A short play holds no gate: the other checks decide whether the phase is done, and the build goes on."
- Settled by the manager's call of Dec 2, 2026, 12:33 AM MT, changed at 6:40 AM MT (`kit/PROGRESS.md` L276 and L287). Holds: 09 L51. Row 22 is the one row of that list that blocks nothing.

Place 31. Index item: 08-BUILD-ORDER 1.
- `kit/08-BUILD-ORDER.md` L175: "No unit is marked finished while quality hours remain [quality-bar.md, rule 54]."
- `kit/08-BUILD-ORDER.md` L257: "That is meant: approving stop 3 ends the quality work, and the hours left go unused (the manager's call, Dec 2, 2026)."
- Settled by the manager's call named in L257, which rests on house rule 3c (`kit/shared/HOUSE-RULES.md` L17; the house rules come before the kit, `kit/00-README.md` L24). Holds: 08 L257.

Place 35. Index item: 08-BUILD-ORDER 5.
- `kit/08-BUILD-ORDER.md` L29: "Read `AGENTS.md`, `kit/00-README.md`, `kit/PROGRESS.md`, `kit/addenda/` and `kit/shared/`."
- `kit/addenda/004-the-card-second-version.md` L135: "`AGENTS.md`, line 86 (Memory), and `kit/08-BUILD-ORDER.md`, lines 29 and 32 (Before Phase 0, in every task, steps 1 and 4): after a compaction, what is read and done is what Part A says."
- Settled by addendum 004, Part A, the newest; its line 5 has it stand in the place of Part A of addendum 003, which the index names. Holds: 004. After a compaction the card of its Part A is read; the whole readings come with a phase.

Place 36. Index item: 08-BUILD-ORDER 6.
- `kit/08-BUILD-ORDER.md` L42: "Compare the opener with the config, line by line: the final resolution (`film.finalResolution`), ... and the private sound repo (`hold.liftedWords`, `keysPendingWords`, `elevenlabs.sourceRepo`)."
- `kit/addenda/001-hosting-pushes-opener.md` L151: "Compare the whole pasted block with the block of `kit/10-KICKOFF.md`, Start the build (lines 23 to 34 at the commit named above), line by line."; `kit/addenda/001-hosting-pushes-opener.md` L153: "Any difference is told to the manager at once, in one `FOR THE MANAGER:` line that gives both readings. Both are logged. No config is changed."
- Settled by addendum 001, Part C (its list names L42). Holds: 001. The whole block is compared, not five things, and a deleted sentence on the hold stops everything after Phase 0 (rule 7) where L42 has "keep building from the config".

Place 37. Index item: 08-BUILD-ORDER 7.
- `kit/08-BUILD-ORDER.md` L43: "Copy `HOUSE-RULES.md`, `PERPLEXITY-FACTS.md` and the four files inside the `shared/` folder of studio-workflow (`repo.sharedRulesUrl`), all six flat into `kit/shared/`, replacing the six files there."
- `kit/addenda/001-hosting-pushes-opener.md` L182: "So Phase 0 copies the other five files as the kit says and leaves `kit/shared/PERPLEXITY-FACTS.md` as it stands here."
- Settled by addendum 001, Part E, rule 2 (its list names L43 and L63). Holds: 001 L182. Five of the six are copied.

Place 38. Index item: 08-BUILD-ORDER 8. Touches Phase 2 (pushes and the buying of the sound test).
- `kit/08-BUILD-ORDER.md` L15: "Publish or push: done, or the failure logged; after Phase 0 neither holds the build."
- `kit/addenda/001-hosting-pushes-opener.md` L136: "When pushing to one of the two repos has failed twice in a row, at two commits one after the other, the manager gets one line about it at once, and the paid calls rest until that repo takes a push again."
- Settled by addendum 001, Part B, rules 1 and 3 (its list names L15). Holds: 001. A failed push holds the paid calls as those rules say, and nothing else of the build.

Place 39. Index item: 08-BUILD-ORDER 9. Touches Phase 1 and Phase 2 (what is attached to a status; the videos of the sound test).
- `kit/08-BUILD-ORDER.md` L46: "It carries Brandon's own look pick, the picture `LOOK` (`keys`), and one short test video made from it with `ffmpeg`, which proves that a delivered message carries attached pictures and video."; `kit/08-BUILD-ORDER.md` L231: "The videos reach him as attachments in the chat (`kit/12-SOUND.md`, 10. Where the sound files live)."
- `kit/addenda/002-this-chat-first-cap-compilation.md` L133: "No file is attached to a message from where it lies. It is copied into a folder that git ignores, under `out/work/`, and the copy is attached."
- Settled by addendum 002, Part D, rule 1 (its line 147 lists L46 and L55; L231 stands on the list of Part C; L83 and L192 say the same and are read the same way). Holds: 002 L133. Every file goes as a copy.

Place 40. Index item: 08-BUILD-ORDER 10. Touches Phase 2 (the live address, the blockout).
- `kit/08-BUILD-ORDER.md` L106: "the blockout plays from the deployed address"; `kit/08-BUILD-ORDER.md` L221: "the world opens from the deployed address signed out."
- `kit/addenda/001-hosting-pushes-opener.md` L58: "Every gate, check and "Done when" that names the live address, the deployed address or a look signed out is met at the working address, looked at signed in. ... No gate before `BUILD COMPLETE` waits for Vercel."
- Settled by addendum 001, Part A, rules 3, 7 and 32 (its line 123 lists L51, 96, 105, 106, 214, 220, 221, 232, 268 to 270, 272, 273, 275, 276, 281, 288; L5, L21 and L177 say the same and are read the same way, 001 L14). Holds: 001. Every gate before `BUILD COMPLETE` is met at the private working address, signed in.

Place 42. Index item: 02-SUBJECT 1. Touches Phase 2 (the sizes of the blockout).
- `kit/02-SUBJECT.md` L450: "The causeway's length and step count: ESTIMATED 25 m and 3 steps in scene 04; under 8 m and 6 steps in scenes 02 and 03."
- `kit/02-SUBJECT.md` L550: "The picture draws the causeway about 23 m long; the layout has 16 m."
- Settled by Which file wins, the table (`kit/00-README.md` L37: where a thing is and how big it is, `world/layout.json`, settled point SP4). Holds: the layout's 16 m (its line 8051 says the same of picture 02). Both lines of 02 are readings off a picture.

Place 49. Index item: 02-SUBJECT 8. Touches Phase 1 (the pick-up messages, the log run) and Phase 2 (the sizes of the blockout).
- `kit/02-SUBJECT.md` L42: "Every size in this file is an ESTIMATED one from the World Inventory, read off a picture. `world/layout.json` wins over it (SP4)."; `kit/02-SUBJECT.md` L155: "The machete and the lantern rows say "to be settled" for the start message and the shut way forward. That is now told in The pick-up messages, below."
- `kit/02-SUBJECT.md` L283: "That sentence is the layout's. It holds for a walker along the side, not for one on the axis."; `kit/PROGRESS.md` L283: "The layout's path point there, [-1.2, 0, 0], marks the gap and is not a rail."
- Settled, as the file says itself: the sizes of the table cells by Which file wins, the table (`kit/00-README.md` L37, SP4), the layout holds; the rows of L144 and L145 by L155; the three sentences of the layout by the manager's calls named in L294 and L309 and the manager's figures of L284, the rule of 02 holds; the gap's middle of L310 against the path point by the manager's call in `kit/PROGRESS.md` L283.

Place 50. Index item: 02-SUBJECT 9. Touches Phase 2 (the live address).
- `kit/02-SUBJECT.md` L347: "See `kit/shared/HOUSE-RULES.md`, Seeing the work (rule 5a: a status carries the live address with screenshots for the world, and preview videos for the film)."; `kit/02-SUBJECT.md` L373: "The live page runs at `rough`, the tier that runs live, unless the address asks for another."
- `kit/addenda/001-hosting-pushes-opener.md` L48: "Where the kit names the live address or the deployed address before delivery, it means the working address."
- Settled by addendum 001, Part A, rule 3; 001 lists no line of this file, and a line not listed that says the same is read the same way (001 L14). Holds: 001 L48. Before delivery both lines mean the private working address.

Place 56. Index item: 04-LOOK 6.
- `kit/04-LOOK.md` L62: "The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan."
- `kit/04-LOOK.md` L48: "One warm orange flame behind glass, carried in the hand or riding on the belt hook, and it lights from where it is."
- Settled by the manager's call of Dec 2, 2026, 6:40 AM MT (`kit/PROGRESS.md` L291; L62 names it). Holds: 04 L62 for the two stills of the look sample, where one tick has the light at two places; 04 L48 for the walk and the film.

## (b) Not a contradiction on a second reading

Place 4. Index item: 03-METHOD 4.
- `kit/03-METHOD.md` L9: "If the lead cannot read that repo, the numbers below stand."
- `kit/03-METHOD.md` L15: "The build measures again before it relies on a number."
- Why not: L9 says which numbers the build starts from, L15 says each is measured before the build rests on it. A number can stand as the starting one and still be measured.

Place 6. Index item: 03-METHOD 6. Touches Phase 1 (the length of the walk is the one fallback the build takes itself).
- `kit/03-METHOD.md` L97: "A fallback is taken only when the planned technique fails `work.tries` tries, or when a unit has 2 rounds in a row with no gain and changing how it is made requires stepping down [quality-bar.md, rule 16]."
- `kit/03-METHOD.md` L103: "Whether a fallback is taken is the manager's to decide when asked; the build does not wait for the answer (`AGENTS.md`, The manager)."
- Why not: L97 says when a fallback may be taken, L103 says who decides once that is so. Neither denies the other.

Place 7. Index item: 03-METHOD 7. Touches Phase 2 (the sound test).
- `kit/03-METHOD.md` L330: "The first mix he hears is the whole-film preview at Review stop 3."
- `kit/12-SOUND.md` L214: "It is the first mix he hears; the samplers are single sounds, not a mix."
- Why not: the sound test of Review stop 2 (03 L326) and its one audio file (addendum 002 L92) play single sounds one after another, not a mix. The first mix is still the preview of stop 3.

Place 14. Index item: 12-SOUND 5. Touches Phase 2 (buying the sound test).
- `kit/12-SOUND.md` L86: "`npm run sound` buys row 1 of the order only once the config holds the cap and the credits kept for his notes, each a number, and the private sound repo exists (section 10)"; `kit/12-SOUND.md` L225: "No paid call is made until the private sound repo exists and a test push to it has succeeded."
- `kit/addenda/001-hosting-pushes-opener.md` L134: "As long as the newest push to the private sound repo, `Swamp-Temple-Expedition-Sound` (`elevenlabs.sourceRepo`), has not gone through, the build makes no paid call."
- Why not: each line names part of one list and none says the rest is not needed. All hold together: the cap and the credits kept each a number, the repo there, a test push through, no opener hold (12 L89), and the newest push through (addendum 001, Part B, rule 1).

Place 20. Index item: 01-BRIEF 5. Touches Phase 1 (the walk).
- `kit/01-BRIEF.md` L75: "The outline's estimate (`walk.routeMinutesEstimate`): about 22 minutes (STATED: the route's minutes add to 22; the outline's total line says about 21)."
- `config/showcase.json` L773: `"routeMinutesEstimate": 22,`
- Why not: one line that gives the outline's two figures and says itself that they differ. The number that holds is the config's (`kit/00-README.md` L32), and it is an estimate, not a gate.

Place 32. Index item: 08-BUILD-ORDER 2.
- `kit/08-BUILD-ORDER.md` L9: "Nothing in this file is a reason to wait."; `kit/08-BUILD-ORDER.md` L228: "None of them pauses the build."
- `kit/08-BUILD-ORDER.md` L249: "The wait for his answer (`AGENTS.md`, Waits): when every step that does not need an answer of Brandon's is done and the answer has not come, post one status that says so and names what is held, with a `FOR THE MANAGER:` line, pause the wake-up and end the turn."
- Why not: the wake-up is paused only once no step is left that can be done without his answer, so no work waits. `AGENTS.md` L141 and L147 have both in one place. The index names L216 too; the words "pause the wake-up" stand in L249 only (MEASURED by search).

Place 34. Index item: 08-BUILD-ORDER 4.
- `kit/08-BUILD-ORDER.md` L111: "Who: the quality team. The build team goes on with the blockouts and mechanisms of Phase 4 meanwhile."
- `kit/08-BUILD-ORDER.md` L121: "The hands and the tools that the human-motion clip shows: by the build team, with their surfaces by the quality team, to the finish that clip needs."
- Why not: L111 itself has the build team at work during the phase, and L121 says for one thing which team makes what. A line for the phase and a line for one task.

Place 41. Index item: 08-BUILD-ORDER 11.
- `kit/08-BUILD-ORDER.md` L178: "a comparison image for every picture in `keys` and `keysPending`"
- `kit/07-QUALITY-BAR.md` L141: "A unit with more than one scene picture gets one compare still from the camera of each further picture, taken from `world/layout.json`."; `kit/07-QUALITY-BAR.md` L142: "A thing with a sheet (`T-A` and on) gets a still of the thing alone on plain grey, laid out as its sheet."
- Why not: the other file says where the rest get theirs. MEASURED from the config: 26 ids in `keys`; 13 stand beside a view in `views`, 3 are further scene pictures (`S10`, `S12b`, `S14`) and 10 are sheets, and 13 + 3 + 10 = 26.

Place 43. Index item: 02-SUBJECT 2.
- `kit/02-SUBJECT.md` L509: "They share one camera, which stands 0.28 m over the floor (from `world/layout.json`), because that is where the picture's camera sits."
- `world/layout.json` L8052: `Where the camera of picture 07 (and 08 and 13) really stands: five fixed points only. The solve puts it 0.3 m over the floor.`
- Why not: one number at two roundings. MEASURED from `world/layout.json`: the camera of pictures 07, 08 and 13 stands at y 0.275 over a floor at y 0. Code reads the layout's number.

Place 45. Index item: 02-SUBJECT 4. Touches Phase 1 (the walk and its state table: the set-back of the spider).
- `kit/02-SUBJECT.md` L268: "| The spider (area 6) | A strike | The cut webs, where the fight starts: [0, 0, -25.6] |"
- `kit/02-SUBJECT.md` L292: "The fight itself is 9.6 m back up the hall from the cut webs, the walker at z -16.0 and the spider at z -18.5."
- Why not: the fight starts at the cut webs, where the spider drops, and is fought 9.6 m back up the hall. The layout's own note for the obstacle has both sentences (`world/layout.json` L4169), and the set-back point is the cut webs.

Place 46. Index item: 02-SUBJECT 5. Touches Phase 1 (the walk and its state table: what a set-back keeps).
- `kit/02-SUBJECT.md` L245: "Nothing the walker has done is undone, except by the ending."
- `kit/02-SUBJECT.md` L292: "Hits landed before do not count."
- Why not: L302 says which is which: `kit/02-SUBJECT.md` L302: "After a set-back, what the walker has already done stays done: a thing that was cut, lit, opened or taken stays so. ... A fight starts again with the creature whole."

Place 47. Index item: 02-SUBJECT 6. Touches Phase 1 (the state table: the bats).
- `kit/02-SUBJECT.md` L483: "Point 23, added (the manager's call, Dec 2, 2026): the bats."
- `kit/02-SUBJECT.md` L484: "Point 24, added (the manager's call, Dec 2, 2026): the things under the water in the crossing."
- Why not: points 23 and 24 (L483, L484) stand after the numbered list, which ends at point 22 (L464), and each says it was added by the manager's call. An addition, named as one; nothing in the list is denied.

Place 48. Index item: 02-SUBJECT 7. Touches Phase 1 (the walk).
- `kit/02-SUBJECT.md` L21: "`walk.routeMinutesEstimate`: the outline's estimate of an unhurried first walk, about 22 minutes with the side room (STATED by the outline: its route minutes add to 22, and its total line says about 21)."
- `config/showcase.json` L773: `"routeMinutesEstimate": 22,`
- Why not: as place 20. The file names the outline's own two figures (L463 as well); the config's number holds (`kit/00-README.md` L32).

Place 51. Index item: 04-LOOK 1.
- `kit/04-LOOK.md` L38: "What the walker's own hands and arms look like is not settled by any picture (`kit/02-SUBJECT.md`, Points the pictures do not settle)."
- `kit/02-SUBJECT.md` L157: "The walker's own hands and arms: no picture shows them, so no picture settles how they look."
- Why not: the two lines say the same. Only the pointer is off: the sentence stands under "Things the walker holds or picks up" (02 L140), not under the heading that L38 names.

Place 52. Index item: 04-LOOK 2.
- `kit/04-LOOK.md` L60: "In `capture` the view is `formats.captureFovDegrees` wide."
- `kit/04-LOOK.md` L61: "A unit's test view, `<unit>.test`, is the camera of its first scene picture as `world/layout.json` gives it: where it stands, where it looks and how wide it sees (`views`)."
- Why not: L60 is the walker's own view; a test view is its picture's camera, width and all, as L61 says in so many words, and L63 gives the walker's still the config's width by name. The manager's mail of Dec 2, 2026, 9:00 PM MT (`kit/PROGRESS.md` L332) has the config's number as the width of the view, 43.0 high at 16:9; the layout's 16 cameras are 23.98 to 58.84 high (`vfov_deg`, MEASURED).

Place 53. Index item: 04-LOOK 3.
- `kit/04-LOOK.md` L60: "The camera is the walker's eyes, at `walk.eyeHeightM` above the floor the walker stands on."
- `kit/04-LOOK.md` L62: "In this project the cameras are those of `S02`, at [0.508, 0.55, 42.6], and of `LOOK`, at [-0.032, 0.55, 46.0], both 1.25 m over the deck (`world/layout.json`); the deck ends at z 40 and the vine curtain hangs at z 44.5."
- Why not: as place 52. The two stills of the look sample stand at their pictures' cameras (L61), not at the walker's eyes; L60 is the view of the walk and of the film.

Place 54. Index item: 04-LOOK 4.
- `kit/04-LOOK.md` L63: "In this project there are three low views, `roots.test`, `spider.test` and `escape.test`: one camera, 0.28 m over the floor (`world/layout.json`)."
- `world/layout.json` L8070: `07 (weak pass): look target only for the camera height. The solve puts it 0.3 m over the floor with a wide lens; held at eye height it does not pass.`
- Why not: as place 43, one number at two roundings; the layout's camera stands at y 0.275 (MEASURED), and code reads that.

Place 55. Index item: 04-LOOK 5.
- `kit/04-LOOK.md` L61: "A camera whose match is weak or fails is still the view's camera, and what its picture is not a target for is listed in `kit/06-ASSETS.md`, Settled differences."
- `kit/02-SUBJECT.md` L505: "What its picture is not a target for is listed in `world/layout.json` under `differences`."
- Why not: one list in two places. `kit/06-ASSETS.md` L80: "The list below repeats `differences`, one line for each entry and in the layout's order, and its numbers are the layout's, in metres. If the two lists differ, `world/layout.json` wins."

Place 57. Index item: 04-LOOK 7.
- `kit/04-LOOK.md` L18: "The same holds for a picture that stands in `keysPending`."
- `kit/04-LOOK.md` L118: "For a unit whose picture stands in `keysPending`, "its picture", "the approved image" and "the approved composition" in this section mean that pending picture, shown as pending."
- Why not: a rule for a case that does not exist now. MEASURED: `keysPending` in the config holds 0 entries, so the two lines rule nothing and deny nothing.

Place 58. Index item: 04-LOOK 8.
- `kit/04-LOOK.md` L111: "After 2 rounds in a row with no gain on a scene, stop tuning and change how it is made [quality-bar.md, rule 16]."; `kit/04-LOOK.md` L111: "After 2 more rounds with no gain following that change, the unit is `parked` and the work moves to the next lowest scene [quality-bar.md, rule 17]."
- `kit/07-QUALITY-BAR.md` L24: "In this project a "scene" is a unit (`units`), and "the whole film" is the view `whole.film`: the whole-film preview of Phase 6 (`kit/08-BUILD-ORDER.md`, Phase 6 · The whole piece and the film preview)."
- Why not: the two words name one thing in this project, as `kit/07-QUALITY-BAR.md` L24 says; L111 uses the word of the shared rule where it gives that rule and the kit's word where it gives the state.

## (c) Left: nothing settles it

Place 15. Index item: 12-SOUND 6. Touches Phase 2 (who buys the sound test).
- `kit/12-SOUND.md` L67: "If the first call shows that a helper cannot use the credential, the lead is the buyer."
- `kit/shared/quality-bar.md` L177: "The lead builds nothing."
- Left: rule 49 (lines 177 and 178) goes on to name what the lead does, and buying is not among it; `kit/00-README.md` L28 lists no departure from rule 49 for the buyer, and no kit line says in so many words that this departs from it. My reading: buying with `npm run sound` is the run of a command and makes no part, so the lead may buy and still builds nothing; the manager should say so in a line.

Place 33. Index item: 08-BUILD-ORDER 3. Touches Phase 2 (who buys the sound test).
- `kit/08-BUILD-ORDER.md` L89: "From this phase on two teams work at once; the lead builds nothing (quality-bar.md, rules 46 to 49)."
- `kit/08-BUILD-ORDER.md` L48: "If a helper cannot clone or push it, the lead is the buyer (the manager's call (Dec 2, 2026))."; `kit/08-BUILD-ORDER.md` L261: "Who: the quality team and the lead."
- Left, as place 15: L48 names whose call it is but not that it departs from rule 49, which `kit/00-README.md` L28 asks for. My reading: buying is the run of a command, not building, and L261 (Phase 7) has the lead merge, check and deliver, which rule 49 gives it; so nothing is broken, but no line says so.

Place 44. Index item: 02-SUBJECT 3. Touches Phase 1 (the walk and its state table: what moves the walker).
- `kit/02-SUBJECT.md` L368: "The walker is moved only by their own walking and by the set-back (How danger works). Two more things move the walker here: the boat that brings the walker to the dock at the start, and the boat at the end."
- `kit/02-SUBJECT.md` L311: "A torrent through a wall may hit the walker and push; it does not set him back."
- Left: both lines stand in the file that wins on what moves (`kit/00-README.md` L35), and no call under "Calls by the manager" names the torrent (MEASURED by search). `kit/01-BRIEF.md` L145 and `kit/09-QA-GAUNTLET.md` L49 read as L368; `kit/03-METHOD.md` L253 and `danger.note` read as L311. My reading: the torrent's push is a fifth thing that moves the walker, in the escape only; it moves the body, never turns the view and is no set-back, and the state table of the walk needs a state for it.

## New: a place the indexes missed

Group (c) Left.

Place 59. Index item: new, in no index. Touches Phase 1 (the cut list, the rough cut, the grid of the music).
- `kit/08-BUILD-ORDER.md` L76: "For each shot: its moment, the unit, the picture it is drawn from (by id), what the performer does in it, and its length in whole bars of the grid (`music`)."
- `kit/01-BRIEF.md` L134: "Every cut and every hit lands on a beat of that grid."; `kit/01-BRIEF.md` L129: "| 9. The run out | 19 | the temple goes under |"
- New, and left. MEASURED from the config: a bar of the grid is 2 s (`music.grid`), moment 9 is 19 s, which is 9.5 bars, and the body is 165 s, which is 82.5 bars. The table gives how the film cuts to `kit/01-BRIEF.md` (`kit/00-README.md` L34) but commands to `kit/05-ARCHITECTURE.md` (L41), whose L213 has `npm run cut` check "whole bars". My reading: until his file arrives cuts land on beats, as 01 L134 has it, and the seconds of 01 stand; whole bars come with the re-timing of 01 L135.
