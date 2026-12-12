# n4225: the word the tool does not know, and the two promises of the old hold line

Written 7:12 PM MT, Dec 11, 2026 (read from the clock). /root/tools_builder.
No kit sentence is bent and no standing test line is changed: nothing here waits on a ruling.

## The head

Branch agent/tools-sound-words, head f1a2bcb1fb6f8242bf3f2bb64f7a77d92569e099, tree
da3da279c5f6d4066f16d9893e315ce6dd38efee, pushed. One commit on engine's head
966f09e8031bb24d8f1e9dddeb5c1a4730414081 (agent/core-sound-index-turn), which holds main 13767c9c2; main's head
was still 13767c9c2 when fetched by name, so there was nothing to merge. Not rebased.

Files, lines in and out against 966f09e80 (git diff --numstat), three files and no other:
- pipeline/sound/sound.mjs: 72 in, 0 out
- tests/sound/words.test.mjs: NEW, 230 in (45 cases). For the quick list.
- tests/sound/promises.test.mjs: NEW, 253 in (5 cases). For the quick list.
No standing test file is touched: 0 lines in, 0 out, in every one. No ALLOWED entry. No config number.
No sound piece, no pack, no index: three files of text. The page loads none of them, so page.test.mjs is not
this batch's to run for my part (engine's two files under it are).

## What a player gains

Nothing he sees. The tool that places sound can no longer take a mistyped word for no word and run something
else: the placing is safer to start by hand.

## 1. The tool and a word it does not know

What was: main read the flags and looked only for the ones it knew. `--help` was no flag to it, so it fell to
the last line of main and ran the plain dry run of "all". A misspelt `--place` would have done the same; a
misspelt `--write` beside `--place` would have run the place line dry.

What is: WORDS in sound.mjs names the 23 flags the tool knows, each with what may follow it: nothing (place,
pack, write, placeholders, weigh, prompts, format, account, clip, try), one of a list (dry-run, buy, type, do),
or a word of the caller's own (check, seconds, fix, from, to, crossfade, with, cause, words). wordsNotKnown reads
the line as main does and gives every stranger: a flag not in WORDS, a plain word, a word after a flag that
stands alone, a word of a list that is not on it. It is asked FIRST in main, before the config, the sound list,
the prompts or the ledger are read. On a stranger the tool prints two lines and exits 2:

    no call was made; nothing was charged; no plan was made and nothing was read for one
    STOPPED: npm run sound does not know "--help". It did nothing. The words it knows: --dry-run
    [price|model|bracket|list|all], --prompts, ... --weigh. With no word at all it is the dry run of all.

(the second is one line; cut here for the width). By hand, in the wrapper, MEASURED (n4225-raw/
1-the-tool-by-hand.txt): --help, help, --plcae, "--place --wirte", "--dry-run alll", "--place now": each exit 2
and those two lines alone. --place, "--pack --placeholders", "--dry-run price": their first lines as before.

The test, tests/sound/words.test.mjs, new cases only. The tool is started as by hand, in a child behind the
trap of no-network.test.mjs and a watch that writes down every file the child reads:
- line 85, "an unknown flag: it exits with a code that is not 0, says the word and the words it knows, and
  makes no plan line": --help, --version, "--place --force", "--pack --placeholders --now".
- line 93, "an unknown plain word: ...": help, -h, all, "--place now", --pack=all.
- line 114, "a known word misspelt, %s: ...", ten lines: --plcae; --place --wirte; --pack --placeholder;
  --pack --placeholders --wiegh; --dryrun all; --dry-run alll; --dry-run=modle; --buy prise;
  --fix T01.1 --do up,dwon; --check a.wav --type lop.
  Each of the three asserts: exit code 2; stdout is the two lines; the word is in the second, with every flag
  of WORDS; no plan line (no "DRY RUN", "planned credits", "would be placed" and the like); stderr empty; no
  address asked for; NO PROGRAM STARTED; NO FILE READ (not the config, not the ledger).
- line 118, the control: behind the same trap and watch "--dry-run price" and no word at all exit 0, print
  their plan and are seen reading audio/LEDGER.csv. So the watch can see a read.
- line 162, 29 lines that run today, each "every word of it is known".
- line 166, the order and the once of the strangers; line 183, WORDS is the flags the code reads and no other
  (a flag read by the code and not in WORDS turns it red); line 208, the asking stands first in main.

Every line that runs today, and the test that holds it:
- npm run sound -- --place (dry, the tool as started): tests/sound/no-network.test.mjs line 296, "npm run
  sound -- %s, as it is started in this repo with no --write, asks nothing of the network and changes no file
  git knows" (--place). Its words: words.test line 162.
- --place --write: tests/sound/place.test.mjs line 267, "is dry by default, writes with --write, and is stopped
  where the code or the list is not on main"; line 76; no-network.test.mjs line 200, "by running: both
  commands, dry and with --write, ask nothing of the network and start only git, ffmpeg and ffprobe on files".
  Through main: words.test line 162 (its words pass) and line 208 (main hands flags.place on by the line it
  had). It is NOT started with --write in this repo by any test: that would place on a machine that holds the
  private tree.
- --pack --placeholders (dry, the tool as started): no-network.test.mjs line 296 (--pack --placeholders).
- --pack --placeholders --write: place.test.mjs line 329, "packs the placed takes and no other: ..."; no-network
  line 200. Through main: words.test 162 and 208, as above.
- --pack --placeholders --weigh: tests/sound/weigh.test.mjs lines 28, 60, 76. Through main: words.test 162, 208.
- the plain dry run with a known word: tests/sound/buy.test.mjs line 414 (--dry-run model), "the command, on
  the ledger as it stands, prints the credits of the takes not yet kept and no more"; line 683 (--dry-run list);
  words.test line 118 (--dry-run price, and no word at all).
- --buy and --account with no handle: buy.test.mjs line 255, as before.

One thing changed in what the tool says, named plainly: "--dry-run" or "--buy" with a word that is no kind
used to end "npm run sound: no kind of call is named ..." with exit 1, after the ledger was read (and for --buy
after the handle was asked). Now it stops first, exit 2, with the lines above. No test held the old words for
the command; callsOf still throws them and words.test line 183 holds that.

## 2. The two promises of the old hold line

PROMISE ONE, half one: ORIGINALS OF BOUGHT TAKES UNTOUCHED
- tests/sound/place.test.mjs line 76, "with write: each take copied byte for byte, the takes as bought
  untouched and still there, the mended copy left as it is". Red if broken: line 83,
  expect(filesOf(w.sourceDir)).toEqual(sourceBefore); line 84 (git sees no change in a file it knew); line 85.
- place.test.mjs line 329, the pack line: line 367 (git status of the private tree, known files).
- tests/sound/fix.test.mjs line 68, "leaves the file as bought byte for byte, writes the mended file beside
  it, and puts the fix on the record". Red: line 76, expect(readFileSync(quiet.paths.source).equals(bought)).
- tests/sound/no-network.test.mjs line 200: line 220, expect(filesOf(w.sourceDir)).toEqual(sourceBefore).
- ADDED, tests/sound/promises.test.mjs line 49, "originals untouched: the weighing, the place line with
  --write and the pack line with --write leave every take as bought where it lay, with the bytes it had". After
  each of five steps (weigh, place, weigh, pack, place again): line 68, filesOf(source) as before; line 69, git's
  tracked files, head, changed and staged as before; line 73, every file that stood anywhere still stands with
  its bytes; lines 75 to 80, what is new is the three copies, the stamp, the pack and the index, nothing else.

PROMISE ONE, half two: EDITS ON COPIES ONLY
- fix.test.mjs line 68 (the mended file is written in ship, beside; line 77), line 121 "keeps no mended file
  that fails the same checks, leaves an older mended file where it is, ...", line 139 "writes nothing in a trial".
- place.test.mjs line 136, "a second run copies nothing, writes over nothing and leaves the same bytes" (line
  143); line 186, "a file in ship that is not the take as bought and that the list does not know: nothing is
  written over" (lines 154, 189); line 199, "a stamp in ship that is not the one the run makes: nothing is
  written over".
- tests/sound/weigh.test.mjs lines 28 and 60: the weighing encodes in scratch and leaves nothing (43, 71).
- NONE held that the PACK line with --write leaves the files of ship as they were: in place.test line 367 the
  copies in ship are new to git and are not looked at. ADDED, promises.test.mjs line 83, "edits on copies only:
  the fold and the encoding are in the pack alone; each copy in ship is still the take as bought, and the
  mended copy is as it was". Red: lines 94 and 106, filesOf(ship) as it was after the weighing and after the
  pack; line 109, each copy equals its take as bought; line 110, still two channels.

PROMISE TWO: NOTHING OFF THE ALLOW LIST ... PLACED
- place.test.mjs line 159, "a hash off the list: a take whose bytes are not the bytes the list holds for it"
  (line 161; 154 nothing written).
- line 165, "a hash off the list: a take the list does not name is placed nowhere, and one it names that the
  ledger does not let through stops the run" (lines 170, 171).
- line 177, "a private tree whose head is not the head the list names" (line 180).
- line 192, "a mended copy in ship that has not the sum the list holds for it, or is not there".
- weigh.test.mjs line 96, "weighs nothing from a tree the place line would refuse: another head, or a take
  whose sum is off the list" (lines 100, 101, 106, 107).
- tests/sound/allow-list.test.mjs line 38, "is pinned: its own text has the sum set here, it names the head
  set here, and it holds 57 takes": the list itself cannot change unseen.
- ADDED, promises.test.mjs lines 137 and 159 (below, under FETCHED), through the two commands.

PROMISE TWO: ... PACKED
- place.test.mjs line 329, "packs the placed takes and no other: ..." (lines 342, 350: a file laid in ship by
  hand is refused by name; the index holds the four).
- line 370, "a file of ship changed after the placing has a hash off the list: it is not packed and nothing is
  written" (lines 378, 380).
- line 384, "the packer itself holds each file to the sum it was stamped with, and packs no take the ledger
  does not let through" (line 398).
- line 407, "a stamp made by another allow list than the one the repo holds is not packed by"; line 319, "stops
  where nothing is placed: ..."; line 306, "--pack alone still holds ...".

PROMISE TWO: ... FETCHED. Said plainly.
- The two lines of the placing fetch nothing at all, on the list or off it. Held by no-network.test.mjs line
  135 ("by reading: the files it loads name no module that opens an address, and call nothing that does"),
  line 158 ("no fetch stands in the place line or the pack line, behind a switch or otherwise"), line 200 (by
  running, in the trap) and line 227 (with no network, the same result byte for byte).
- What in the sound code does bring a take from elsewhere, all of it (MEASURED by reading, and counted by the
  new case at promises.test line 224):
  1. The paid call: lib/service.mjs starts curl through the wrapper of the credential, to the service's
     address. It brings the take that was just bought. It is held to the PLAN (the ledger, the cap, the test
     list), not to the allow list: a take is on no list before it is bought. Stopped now by the lead's stop.
  2. Three "git fetch origin" of the PRIVATE SOUND REPO in sound.mjs, all on the paths that buy and mend:
     privatePushed (before a paid run or a fix), afterCue (after a bought cue) and afterFix; the last two are
     followed by "git merge --no-edit @{u}" and a push. Such a fetch and merge bring into the private tree
     whatever the private repo holds, on the list or off it. NOTHING HOLDS THAT FETCH TO THE LIST, and no test
     could: git fetches a branch, not a list of files.
  3. One "git fetch origin" of THIS repo in lib/code.mjs (is the code the branch's): this repo holds no take.
  Nothing clones, pulls or names another address anywhere under pipeline/sound.
- What IS held: what such a fetch brings is neither placed nor packed. ADDED, promises.test.mjs:
  line 137, "a take that came into the private tree after the list was made, as a fetch and a merge bring
  one, is not placed, not weighed and not packed: the tree is not at the head the list names" (line 144; the
  world as before after each line; no stamp, no pack, no index).
  line 159, "and with the head let by, the list still holds each take: other bytes for a take it names stop
  the run, and a take it does not name, in the ledger or not, goes nowhere" (lines 168, 184, 195, 213 to 219).
  line 224, "fetched: what reaches out in the sound code stands in three files that neither line of the placing
  loads, counted here; no other file fetches, clones, pulls or names an address": sound.mjs 3 fetches, 2
  merges, 5 pushes; lib/code.mjs 1 fetch; lib/service.mjs the one address and the one curl; a fourth fetch
  anywhere, or one in placing.mjs, lib/place.mjs, lib/pack.mjs or lib/onmain.mjs, turns it red.
- If the lead means more by "fetched" (that the buy path's fetch of the private repo be held to the list), that
  is a change to the buy path and is his to rule: it is not made here.

## What was run, on the head f1a2bcb1f

Every test with no network and the credential unset, the exact line in front:
env -u SOUND_CREDENTIAL unshare -rn npm test -- <files> (in out/work/water-wt, TMPDIR on the memory disk).
- the two new files: RC 0, 2 files, 50 of 50 (6 s).
- every file of tests/sound (18): RC 0, 349 of 349 (27 s).
- npx tsc --noEmit -p .: RC 0.
- THE QUICK SET WHOLE, the 311 of tests/QUICK-SET.txt and the two new files beside them, 313 files: RC 1.
  307 files green, 6 red; 3,072 cases green, 7 red, 1 expected fail, 2 skipped (3,082); 313 s.
  The six red are the six that were red on this machine at eebfb21aa and before, none of them mine:
  four that need files my sparse tree does not hold (src/scenes/boardwalk/models.test.ts,
  src/scenes/gate/models.test.ts, tests/creatures/alligator-model.test.ts with 2 cases, tests/tools/parts.test.mjs)
  and two that need the loopback, which unshare -rn leaves down (tests/core/capture-lib.test.mjs,
  tests/tools/page-door.test.mjs). Those two the ordinary way (env -u SOUND_CREDENTIAL npm test -- ...): RC 0,
  11 of 11. So on this machine 309 of 313 files can be shown green; the four of the sparse tree are UNKNOWN
  here and are the deputy's machine's to show.
- Breaks on purpose, each in the code alone, the code put back: words.test 5 breaks, each red; promises.test 6
  breaks, each red in the end (two were green at first: one because a second bar says the same, one because the
  case lacked a take of the ledger off the list, which was then added). n4225-raw/breaks.txt.
- NOT RUN: the page test, a build, the slow set, hostcheck, determinism, the gate. No call, nothing bought,
  nothing fetched but the two branches by name (agent/core-sound-index-turn, main).

Slow files: none of mine over 10 s. words.test.mjs 2.6 s, promises.test.mjs 5.2 s, run together.

Free disk: 853 MB at the start of the runs, least 839 MB, 854 MB at the end; floor 600. Memory disk 2,228 MB.
Nothing removed, nothing moved.

Raws: sound/n4225-raw/ on this branch (WHO, HEAD, TREE, COMMAND, the output, RC), status.txt, breaks.txt, and
the script as it ran (s1-run.sh.txt, mode n4225).
