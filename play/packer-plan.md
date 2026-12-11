# A packer for the kept test takes: a plan on paper (n4116)

Dec 11, 2026. Read by code on main 2ef19f1c03712d01b45c7342d2603eef3b01b74b. Nothing was built, no call was
made, the private sound repo was not fetched. Nothing is placed until Brandon says yes.

FOR THE LEAD'S RULING BEFORE ANY OF IT IS WRITTEN: point 1 of "What I cannot know" may bend a kit sentence
("Packs are built from `audio/private/sfx/ship/`"): a take that needed no fix may lie in `sfx/source/` alone.

## What the kit asks (STATED, kit/12-SOUND.md, 4 and 10)

- A pack is several sounds in one file; the index names each sound's start and length.
- No pack holds one sound alone, and none is over `repo.hostedFileMaxMb` (10 in config/showcase.json).
- Packs are built from `audio/private/sfx/ship/`, lie in `audio/private/packs/`, and are copied into
  `public/audio/` at build time. The index is `audio/packs.json`, text in the public repo, imported by the code.
- A loop is proven on what the world plays: its slice of the decoded pack.
- The format the world loads is FLAC (audio/records/FORMAT.md, measured Dec 3; no shift, no extra samples).

## What stands today (MEASURED on that head, by code)

- pipeline/sound: `sound.mjs` and 12 files in `lib/`. tests/sound: 8 test files, all in the quick set.
- audio/LEDGER.csv: 69 rows, all `kept`. 60 are takes named `<cue>.<n>`; 6 are clips of the
  model test and 3 are clips of the bracket test (speech). 169.7 s were asked in all; 6 rows have the loop on.
- audio/records: 11 records name a mended file under `sfx/ship/`; 6 records hold a `FAILED (` line.
- There is no `audio/packs.json`. `audio/private/` is not on this machine. No file of `src/` outside the
  tests decodes sound (no AudioContext, no decodeAudioData): the world has no player yet.
- src/core/config.ts line 298 warns "the world this build makes is silent" while `audio/private/packs/` is
  empty (src/core/config-facts.ts lines 39 to 42). A packer would end that warning; it would not make sound.
- ffmpeg 8.0.1 is on this machine (format.mjs already runs it).

## What it could stand on (all on main)

- `lib/wav.mjs`: `readWav`, `decodeFile` to read each file; `wavBytes` to write the pack's source.
- `lib/format.mjs`: `testPack` (the shape of an index entry: id, type, start and length in frames),
  the FLAC arguments of `CANDIDATES`, `shiftOf`, and `measureFormats` (the browser's own decode).
- `lib/checks.mjs`: `checkSound`, run on a sound's slice of the decoded pack with its cue's numbers.
- `lib/fix.mjs`: `rowOfTake` (a take's cue, kind and seconds), `sourceOf`, `pcmOf`.
- `lib/plan.mjs`: `readCues`, `cueOf`, `formatShape`, `FACTS`. `lib/ledger.mjs`: `parseLedger` (what is kept).
- `lib/code.mjs`: `codeOnBranch`, so that the packer runs only from code that is on main and has a test.
- Config that exists: `elevenlabs.sourceRepo.folders.ship` and `.packs`, `.packIndex`,
  `repo.hostedFileMaxMb`, `budgets.site`. No new number is needed for a first packer.

## What would be new

1. `pipeline/sound/lib/pack.mjs`, with no file reading in it:
   - the plan: which takes go in which pack, in a fixed order (by cue, then by take), so that the same
     takes give the same packs; a group of one is joined to its neighbour; a pack is split before the limit;
   - the laying: sounds end to end with no gap, one rate and one count of channels a pack;
   - the index text: packs in order, each with its file name, bytes, sha256 and frames, and each sound with
     its take, cue, kind, start and length in frames. No date and no path of a machine;
   - the faults of an index: a pack of one sound, a pack over the limit, a gap or an overlap, a sound that
     runs past its pack, a take named twice, a kept take that is missing, the whole over `budgets.site`.
2. `npm run sound -- --pack`: a dry run that prints the plan and writes nothing; with `--write` it writes the
   packs into `audio/private/packs/` and the index into `audio/packs.json`. It changes no sample: FLAC keeps
   every sample, and the run decodes each pack again and holds every slice equal to its file, sample for
   sample, before anything is kept. It makes no call and spends no credit.
3. Not the packer's, and not in this plan: the copy into `public/audio/` at build time and the world's player.

## Its test (tests/sound/pack.test.mjs; node and ffmpeg; no bought sound, no call)

Sounds made by sums with a fixed seed, as format.mjs makes its test pack.
- Every sound's slice of the decoded pack equals its source, sample for sample.
- Starts and lengths: no gap, no overlap, the last sound ends where the pack ends.
- The same input twice gives the same index text, byte for byte.
- No pack of one sound: a lone group is joined; one sound in all is refused, with the reason.
- No pack over the limit: a set over it is split; one sound over it alone is refused.
- A loop between two shots passes the loop checks on its slice of the decoded pack.
- A kept take with no file is refused by name and nothing is written. A dry run writes nothing.
- Shown failing: an index broken each way above is caught by the faults.
- One slow case beside it, for the slow set: the browser's decodeAudioData gives no shift and no extra samples.

## What I cannot know without the files

1. Where each kept take lies. The records name 11 files under `sfx/ship/`; whether the takes that needed no
   fix were copied there, or lie in `sfx/source/` alone, is UNKNOWN. If alone, the packer must either read
   `sfx/source/` or something must copy them first: the lead's ruling (see the top).
2. The real size. FORECAST from FORMAT.md's bytes a second, which were measured on noise and are an upper
   count: 169.7 s come to at most 13.3 MB in FLAC, so two packs at least by that count; real sound is smaller.
3. Each file's true length, rate and channels against its record (the records say 2 channels at 48000 Hz for
   sound effects), and whether each file's bytes are the bytes its record names.
4. Whether the 6 model-test clips and the 3 bracket clips belong in a pack at all (they are tests, not sounds
   of the world), and what became of the takes behind the 6 `FAILED (` lines.
5. Whether a placed sound is packed in one channel or two (kit, 4: "loaded as one channel"); who folds it.
6. Which packs the world wants first (`budgets.site.firstLoadMb`): there is no player to ask.
7. Which takes Brandon has approved: nobody in the build can hear, and the packer judges no sound.
