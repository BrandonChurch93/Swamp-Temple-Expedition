# The packer: hand-in of /root/tools_builder on n4120

Written Dec 11, 2026, 6:54 AM MT. Labels: MEASURED, STATED, DEDUCED, FORECAST, NOT RUN, UNKNOWN.

## Waiting on the lead's ruling (nothing bent; three readings named)

1. "Nothing from a FAILED line", read strictly: a take is left out when its own as-bought part of the record
   holds a FAILED line, also if a free fix mended it later. Today no such take exists (MEASURED: A04.1, M02.1 and
   M06.1 are FAILED and have no fix), so the reading changes nothing now. Whether a mended one may enter is his.
2. The hold is a line of code: `PLACING_HOLD` in pipeline/sound/lib/pack.mjs. While it is a text the command
   lists and stops. It is lifted by changing that line on main, on his word of Brandon's yes.
3. tests/QUICK-SET.txt grew by one line (tests/sound/pack.test.mjs), since a file in neither list fails the gate.

No check, case or expect of an existing file was changed. No word a player reads was written. No config number
is new; no word went into config.

## The branch

- Branch agent/tools-sound-packer, head dd5b0fb7f39ec56b1ab30814e1c2498809b1078c (MEASURED, pushed).
  It is main ad22a5e4e merged in (not rebased) over the commit 1611bb963.
- What a player gains: nothing yet. The world stays silent until placing is allowed and the player is in.
- Against main, additions only (MEASURED, git diff --stat origin/main HEAD):
  - pipeline/sound/lib/pack.mjs: 334 lines in, 0 out (new)
  - pipeline/sound/sound.mjs: 47 in, 0 out (the help lines, one import, packCommand, one line in main())
  - tests/sound/pack.test.mjs: 547 in, 0 out (new; 49 cases)
  - tests/QUICK-SET.txt: 1 in, 0 out

## What it does

- `npm run sound -- --pack`: dry. `--pack --write`: keeps packs and the index. No call, no credit.
- Under the hold (now): reads audio/LEDGER.csv and audio/records/*.md of this repo only, prints the takes that
  may go in a pack and those left out with why, then "HELD". `--write` is refused with exit code 2.
- With the hold lifted (tested on tones only): reads `<store>/sfx/ship/<take>.wav` and nothing else of the
  store; a take with no file there is named and nothing is made. Folds each sound to one channel (the mean of
  its channels, whole 16-bit steps): THE PACKER FOLDS. Plans packs in the sound list's order: each two sounds or
  more, each at most repo.hostedFileMaxMb, the fewest packs, the earlier ones fullest. Encodes FLAC (the format
  audio/records/FORMAT.md chose) with ffmpeg, decodes each pack again, holds every slice equal to what was
  laid, sample for sample, and runs the machine checks of the cue on each slice (a loop's among them). Only
  when all passed are the packs copied to `<store>/packs/` and audio/packs.json written.
- Refusals, each in words, nothing written: a take missing in ship; one sound alone; a sound alone over the
  limit; no split by the rule; two rates; a file that does not read; a slice that fails its checks; an index
  with a fault; an older pack in the packs' folder that the new index would not name (nothing is removed).
- The index, as mailed to the deputy and engine (mail 183):
  `{"sampleRate":48000,"packs":[{"file":"pack-01.flac","channels":1,"frames":N,"bytes":N,"sha256":"<64 hex>",`
  `"sounds":[{"id":"E07.1","cue":"E07","type":"shot","start":0,"length":60000,"seconds":1.25}]}]}`
  start and length are whole frames; seconds = length / sampleRate. Engine's reader changes one read:
  start = start / sampleRate in place of startSeconds.

## The listing on this repo's text today (MEASURED, raw-packer/5-the-listing-under-the-hold.txt)

- 69 rows of the ledger: 57 takes may go in a pack; 12 left out: 6 clips of the model test, 3 of the bracket
  test, and A04.1, M02.1, M06.1 (a FAILED line each).
- Of the 57: 1 loop, 56 shots; 106.7 s asked (MEASURED from sound/cues.json).
- By the records, 10 of the 57 name a file under sfx/ship/ (a kept free fix). The other 47 reach ship by the
  recorded copy the lead ruled, which waits on his yes (DEDUCED from the records; no file of the store was read).
- FORECAST, from asked seconds and not from files: 106.7 s at 48000 Hz in one channel is about 10.2 MB as bare
  samples, over the 10 MB of one pack by that upper count, so two packs. The real FLAC bytes are UNKNOWN.

## What was run, on the head dd5b0fb7f (MEASURED, raw logs in play/raw-packer/)

| log | command | result | wall | rc |
|---|---|---|---|---|
| 1-pack-alone | npm test -- tests/sound/pack.test.mjs | 1 file, 49 of 49 green | 10 s | 0 |
| 2-tests-sound | npm test -- the 9 files of tests/sound | 9 files, 200 of 200 green | 18 s | 0 |
| 3-quick-list-whole | npm test -- every file of tests/QUICK-SET.txt | 298 files: 294 green, 4 red | 357 s | 1 |
| 5-the-listing | npm run sound -- --pack | the listing, HELD | | 0 |
| 6-write-refused | npm run sound -- --pack --write | HELD, nothing written | | 2 |

The quick list whole: 2,887 cases: 2,879 green, 5 red, 1 expected fail, 2 skipped. The 5 red are in 4 files and
each names a file my sparse tree lacks (MEASURED, raw-packer/4-the-five-red-...txt). DEDUCED, not run: main's
head fails the same four here, since each failure names such a file and the branch adds four files of sound:

- tests/creatures/alligator-model.test.ts, 2 cases: pipeline/generated/alligator/alligator-hide.generated.png
  is in the head and not in my tree (my sparse patterns keep no picture under pipeline/).
- src/scenes/boardwalk/models.test.ts, 1 case: swamp-trunk-bark.generated.png, the same.
- src/scenes/gate/models.test.ts, 1 case: hanging-moss.generated.png, the same.
- tests/tools/parts.test.mjs, 1 case: "a record is missing: no kept record lists the stand-ins of roots": the
  record is a tracked .json under out/, and my tree leaves out/ out (171 such files in the head, 1 here).

These four files are NOT RUN green by me: the lead's clone, which holds the whole tree, can.

Mutations (MEASURED, each tried once on the library and put back; the test file then failed, cases red of 49):
the fold takes one channel only 2; FAILED not looked at 1; test clips let in 4; the hold gone 2; a pack of one
allowed 3; the limit not looked at 5; a gap laid 8; a missing file passed over 1; the checks on the slice not
run 1; a dry run that makes a folder 1; an older pack passed over 1.

- Seconds: tests/sound/pack.test.mjs 6.1 s of tests alone (10 s wall), 8.3 s beside the other files of sound.
  It is in the quick list. No slow file is new.
- Free disk: 729 MB at the start, least 661 MB in the quick list, 728 MB at the end.
- tests/core/page.test.mjs: this change touches nothing the page loads (no file under src/ or public/, and
  audio/packs.json is not written). My machine cannot run that file above the disk floor (it builds a site).

## What the tests hold (tests/sound/pack.test.mjs, tones made by code in scratch folders)

- Each sound's slice of the decoded pack equals its source folded, sample for sample; starts and lengths.
- The same input twice gives the same index text and the same pack bytes.
- No pack of one (joined, or refused); none over the limit (split, or refused).
- A loop between two shots passes the loop checks on its slice; a loop that does not join is refused.
- The fold: the mean of two channels that differ; one channel unchanged; a sound the fold empties is refused.
- A take missing in ship is refused and named; the same take in another folder of the store is not taken.
- A dry run, and every refusal, leaves every file as it was.
- Test clips and FAILED takes are left out, on made-up records and on this repo's own ledger and records.
- 19 faults of an index, each a case of its own and shown failing, the whole over the site's budget and an index
  that is none in one more; a good index, and one a run wrote, pass.
- The hold: on this repo, and on a made-up store with every file there, the command stops and writes nothing.
- FORMAT.md's choice names FLAC and the pack's format is that one.

## Not built, and why

- The slow case in a real browser (decodeAudioData on a pack, the loop's join heard by code): NOT built. The
  format's own measurement did that for FLAC (audio/records/FORMAT.md); the player's tests are engine's.
- No pack of a bought take and no audio/packs.json: held.
- The recorded copy of an unmended take into ship: not in this batch; it waits on the lead's yes.
- No file of the private sound repo was read by the command or by any test (audio/private/ is absent here).
