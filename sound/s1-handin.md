# Batch S1, sound placeholders: the hand-in of tools

Time: 1:01 PM MT, Dec 11, 2026 (read from the clock). Notes n4180, n4182, n4184, n4189, n4191.
Branch `agent/tools-sound-placing`, head `8164ac8cada5ce47e23f932bd179f17bb9927e7c`, two commits on main
`d67d8569092bb61f3da1780f36d3dcb621ba5464` (main fetched by name at 12:52 PM and at 1:01 PM: unchanged, nothing to merge).
The first commit is `9d53d4ad5615869f56daa67fec9fa2898d230b2c`; the second answers n4191.
Code and text alone. NOTHING IS PLACED. Nothing about sound is marked approved, passed or complete.
Nobody in the build can hear: no line here says how a piece sounds.

## What waits for the lead's ruling (it bends a sentence or changes what a test proves)

1. Line 464 of `tests/sound/pack.test.mjs` turned, with `PLACING_HOLD` (asked by n4180). Out:
   `expect(PLACING_HOLD).toContain('Until his yes: nothing fetched or cloned from the private sound repo,`
   `nothing placed, no bought take touched, no call.');` In: `expect(PLACING_HOLD).toContain('Nothing is packed`
   `but a placeholder the allow list lets through; nothing about sound is marked approved, passed or complete;`
   `no call.');` numstat 1 in, 1 out. Every other test change is an addition.
2. Plain `--pack` stays HELD on every machine. The one way past the hold is a new flag: `--pack --placeholders`.
3. The pack line no longer fetches. On main, `--pack --write` with the hold lifted asked `codeOnMain`, which
   fetches (sound.mjs line 320 on main). Now it asks `lib/onmain.mjs`, which holds no fetch (n4189, n4191).
   The check that the code is main's still stands; it is asked of `origin/main` as this machine last fetched
   it. So whoever runs the two lines fetches main by hand beforehand, in another process.
4. The ten takes that stood in ship already are stamped `mended before the placing`, not `unfixed`: their
   bytes are not the take's bytes (mended Dec 3). The 46 copied are stamped `unfixed`. All 56 `placeholder`.
5. L01.1 (ledger row 12) is on the list and is NOT placed: folded to one channel, as the world loads it, it
   fails the machine check "not silent" of its cue. Its cue stays silent and is listed. No check was loosened.
6. `tests/QUICK-SET.txt` grows by 5 lines (303 to 308 files).
7. `vite.config.ts` gains a plugin, so `tests/core/page.test.mjs` is touched by this batch. NOT RUN by me (it is
   not mine to run). A build with packs that disagree with the index, or with a stray in `public/audio`, STOPS
   with the reason; a build with no packs is a silent world and does not fail. If a build should rather go on
   silent than stop, that is one line, on the lead's word.
8. The place line, the pack line and their question moved, word for word, out of `sound.mjs` into a file of
   their own, `pipeline/sound/placing.mjs` (n4191 (2)). `sound.mjs` hands `--place` and `--pack` to it.
9. Two files of the quick list, neither of sound, cannot run under `unshare -rn` (below). Not run another way.

## No network at all (n4191 (1))

The exact line, in front of every test and every line of the rehearsal, at my machine:

    env -u SOUND_CREDENTIAL unshare -rn npm test -- <the files>

run in `out/work/water-wt`, with `TMPDIR=/dev/shm/s1-scratch/tmp` set (the tests' scratch on the memory disk).
No sudo, no hosts line, nothing configured. That it was so, MEASURED inside that line (log `0b`):
`SOUND_CREDENTIAL` unset; one interface, `lo`, and it is down; no route; node sees no interface;
`getent hosts` for github.com and for api.elevenlabs.io rc 2; `git ls-remote origin` rc 128; a connect to
127.0.0.1 and to an outside address both answer ENETUNREACH. (Log `0` holds two flaws of my first probe line,
named in `0b`: `/sys/class/net` shows the outer machine, and the rc printed for ls-remote was the rc of head.)

WHICH CANNOT RUN THAT WAY, AND WHY: two files of the quick list, neither an S1 test and neither touched:

- `tests/core/capture-lib.test.mjs`, 1 of 7: "serves a folder on a free local port and nothing outside it";
- `tests/tools/page-door.test.mjs`, 1 of 4: "answers at 127.0.0.1 and at no other address of this machine".

Each starts a server on 127.0.0.1 and asks it. Under `unshare -rn` the loopback is down too: `connect
ENETUNREACH 127.0.0.1`. I did NOT run them another way at this head. At the first commit, in the whole quick
list without unshare, both were green (log `s1-raw/9-quick-list-whole`); the second commit touches six files,
all under `pipeline/sound` and `tests/sound`. The lead's machine will show the same two red under that line.
Every S1 test runs that way: all green.

## What a player gains

Nothing yet: S1 places nothing. After the two lines are run in the lead's workspace, 56 sounds reach the site
in one pack as placeholders, and 110 cues stay silent, listed in the index.

## The two lines (for the run that counts, in a process with no network)

    npm run sound -- --place --write
    npm run sound -- --pack --placeholders --write

Both are dry without `--write`. Both refuse unless the sound code and `audio/ALLOW-LIST.csv` on the machine are
those of `origin/main` as last fetched. The place line refuses a private tree whose head is not the head the
list names. Neither pushes, commits or fetches. The private tree is read at `config.elevenlabs.sourceRepo.path`.

## Files

| File | What |
|---|---|
| `audio/ALLOW-LIST.csv` | new, text, 70 lines, 6,375 bytes, sha256 `ad0ab12f…32cf579` (whole below) |
| `pipeline/sound/lib/place.mjs` | new: the placing (list, stamp, refusals) |
| `pipeline/sound/lib/onmain.mjs` | new: the question both lines ask; three words of git, no fetch |
| `pipeline/sound/lib/pack.mjs` | the hold turned; packs only stamped takes, each held to its stamped sum |
| `pipeline/sound/placing.mjs` | new: the place line, the pack line, `placingOnMain`; loads no file that fetches |
| `pipeline/sound/sound.mjs` | `--place` and `--pack --placeholders` handed to `placing.mjs`; the old pack line out |
| `src/build/sound-packs.ts` | new: the build's copy of the packs into `public/audio` |
| `vite.config.ts` | the plugin `soundPacks()` (build only, at `buildStart`) |
| `tests/sound/allow-list.test.mjs` | new, 5 tests: pins the list |
| `tests/sound/place.test.mjs` | new, 47 tests |
| `tests/sound/no-network.test.mjs` | new, 7 tests; helpers `no-network-trap.cjs`, `no-network-run.mjs` |
| `tests/sound/onmain.test.mjs` | new, 11 tests |
| `tests/sound/place-world.mjs` | new: a helper, the world of the tests (tones made by sums) |
| `src/build/sound-packs.test.ts` | new, 14 tests |
| `tests/sound/pack.test.mjs` | line 464 alone |
| `tests/QUICK-SET.txt` | 5 lines in |

`pipeline/sound/lib/code.mjs` is as on main, byte for byte. No word and no number went into config.
The allow list's sha256, whole: `ad0ab12f3b60c80531ed479d2911bb7c555821a7bd9b2daca712eb5e232cf579`.

## The allow list: its name and form (for engine)

- Name: `audio/ALLOW-LIST.csv`. Engine's guess suited; it is taken.
- Head lines begin with `#`. Two are read: `# repo: Swamp-Temple-Expedition-Sound` and
  `# head: c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688`.
- Columns: `ledger_row,cue,take,sha256,ship_sha256`. One line a take, 57 lines.
- `sha256` is the take's sum (the file under `sfx/source`). `ship_sha256` is filled on ten lines alone (C05.1,
  C11.1, E11.1, E12.1, F09.1, H06.1, H15.1, H18.1, M10.1, M14.1): the sum of the file in ship (n4184).
- THE FORM DIFFERS FROM ENGINE'S GUESS IN ONE THING: engine reads one sum a line (`line.sums.length === 1`).
  Ten lines hold two runs of 64 hex digits. The take's sum is the FIRST. Engine's one line needs that change.
- The 57 sums were read again by me on a clone of my own at that head: 57 of 57 equal to sound's paper
  (MEASURED before the branch was made, and again by the rehearsal below, which refuses a take whose sum is
  off the list).

## What the index holds (for engine)

`audio/packs.json`, as the packer writes it, with these added (engine's reader lets extra keys by; a test in
`place.test.mjs` runs engine's `readPackIndex` on such an index):

- top: `placing { status: "placeholder", repo, head, allowList, allowListSha256 }`;
- each sound: `row` (its ledger row), `takeSha256` (the take's sum on the list), `status: "placeholder"`,
  `fix` (`unfixed` or `mended before the placing`);
- top: `silent` (takes on the list not placed, with why) and `silentCues` (every cue with no sound: 110).

The stamp is `sfx/ship/PLACED.json` in the private tree. It holds no sum of a pack; the index does.
Rehearsal index: 813 lines, longest 127 characters (engine asks for none of 400 or more).

## The terms, one by one

| Term | Where it is kept | The test |
|---|---|---|
| places only a hash on the list | `runPlace` | place.test: a take off the list, one digit changed, refused |
| a test pins the list | sha256 of the file, 57 rows, the head, the ten | allow-list.test (5) |
| refuses a private tree at another head | `runPlace`, `headOfTree` | place.test |
| copies, never moves | `copyFileSync` with COPYFILE_EXCL; source read again after | place.test |
| writes over nothing | a ship file not on the list, or other bytes: refused by name | place.test |
| stamps placeholder and unfixed | `STAMP`, frozen | place.test |
| cannot stamp approved | `NEVER_STAMPED`: approved, final, passed, complete | place.test, pack.test |
| packs only, no piece by itself | the build copies packs alone; a stray stops it | sound-packs.test |
| no network call | below | no-network.test (7), onmain.test (11) |
| events without a piece stay silent, listed | `silent`, `silentCues` | place.test |

## The fetch of 12:18 PM (n4189, a to d)

(a) The test: `tests/sound/no-network.test.mjs`, the case "by running: both commands, dry and with --write…".
    Its child `tests/sound/no-network-run.mjs` asks the commands' own question of this repo (now line 61:
    `const own = placingOnMain(readConfig());`). I was proving the test by breaking the code on purpose: I had
    taken the no-fetch switch out of `placingOnMain`, so it asked `codeOnBranch` of `lib/code.mjs`, whose line
    24 is `git(root, ['fetch', 'origin'])`. The trap of that hour wrote the start down and then STARTED it.
    The test went red, as it should; the fetch ran all the same. DEDUCED from the code; the time is MEASURED.
(b) The command: `git fetch origin`, in `out/work/water-wt`. The remote `origin` is
    `https://github.com/BrandonChurch93/Swamp-Temple-Expedition` (the public repo; the clone has no other
    remote). What came in, MEASURED: one pack of 126,741,732 bytes at 12:18:05 PM MT; 170 of the clone's 407
    remote-tracking refs moved in that minute; 0 local branches moved; `origin/main` stayed `d67d85690`.
    Free disk went from about 650 to 527 MB. I stopped and asked (mail 193).
(c) No private address: the private clone is on `/dev/shm/sound-private`; no file under its `.git` changed in
    that minute (MEASURED: 0), its head is `c8d73c44…` and its tree clean, its push address is
    `no-push-address`. No ElevenLabs address: the command was git, to one remote; `SOUND_CREDENTIAL` is unset in
    my shell (MEASURED); the trap throws on every way node opens an address and its log is what the test
    reads; `out/work/sound/calls` holds no file. UNKNOWN: I hold no packet record; this rests on the above.
(d) The trap as mended (`tests/sound/no-network-trap.cjs`, lines 42 to 71). It no longer lists what is
    barred: it lists what may start, and starts nothing else. A program is started only if all of these hold:
    it is asked through `spawnSync` with its words as a list; no word is an address (`://`, `name@host:`, or
    a scheme such as `https:`, `ssh:`, `git:`, `tcp:`); and it is `git` whose first word that is no option
    is `rev-parse`, `diff` or `status`, or it is `ffmpeg` or `ffprobe`. Everything else (any other program,
    any other word of git, a shell, `exec`, `spawn`, `execFile`, `fork`) is written to the log with
    `started: false` and NOT started: `spawnSync` answers as a program that failed (status 128), every other
    way throws. So broken code under test can ask for anything and nothing that reaches out starts.
    Beside it: the child runs with `GIT_ALLOW_PROTOCOL=file` and `GIT_TERMINAL_PROMPT=0`; the test file is now
    run under `unshare -rn`, where a fetch that did start would reach nothing; and one case runs both lines
    again in a child of its own under `unshare -rn` and holds the result to the first, byte for byte.
    The control case asks the trap for curl, `git ls-remote`, `git push`, ffmpeg and ffprobe on an address,
    a shell, `execSync`, `spawn` and `execFileSync`: none started, each written down; one local `rev-parse`
    started. Proved by breaking the code again, each time under `unshare -rn` (below, N1 to N7): red, and the
    fetch record of the tree did not move but by my own named fetches of main (12:29, 12:52 PM).

## Does a fetch stand in the place line or the pack line? No, and not behind a switch.

- The switch is gone (n4189). The two lines and their question are gone from the file that fetches (n4191):
  they stand in `pipeline/sound/placing.mjs`, 118 lines. It loads `tools/lib/config.mjs`, `lib/ledger.mjs`,
  `lib/records.mjs`, `lib/onmain.mjs`, `lib/pack.mjs`, `lib/place.mjs` and what those load. It does not load
  `sound.mjs`, `lib/code.mjs` or `lib/service.mjs`.
- `lib/onmain.mjs` hands git three words (`rev-parse`, `diff`, `status`) and its helper throws on any other.
  `lib/place.mjs` asks `rev-parse` alone. `lib/pack.mjs` starts ffmpeg and ffprobe on files.
- The test of term 2 (`no-network.test.mjs`), by reading what the lines can start: it walks every file
  `placing.mjs` loads; none holds the word fetch in code, a quoted word of git that reaches out, or a module
  that opens an address; every start of git in them is listed and is one of the three words. And by the run:
  both lines, dry and with `--write`, in the trap, then again where no network is: the same bytes.
- `lib/code.mjs` is main's file, byte for byte.
- The fetches that remain are another tool's, in files the two lines do not load:
  `pipeline/sound/sound.mjs` line 83 (`privatePushed`, before a paid call), line 139 (in `livePorts`, the
  `afterCue` port, after a bought take), line 180 (`afterFix`, after a mending);
  `pipeline/sound/lib/code.mjs` line 24 (`codeOnBranch`, the question of a paid call and of a fix, addendum
  005 rule 26). A test holds the count in `sound.mjs` at three and holds its `main()` to the two lines that
  hand `--place` and `--pack` on (lines 419 and 421) with nothing of its own between.
- S1 does without a fetch altogether.

## What was run (raw logs beside this paper; each has WHO, HEAD, TIME, COMMAND, RC)

At head `8164ac8ca…`, logs in `s1-raw2/`, 12:52 to 12:59 PM. Every command had `env -u SOUND_CREDENTIAL
unshare -rn` in front (it is in each log's COMMAND line). One run at a time.

| Log | Command (after the no-network words) | RC | Count | Seconds |
|---|---|---|---|---|
| `0`, `0b` | the state inside that line | 0 | no network, credential unset | 0 |
| `1-tree-check` | `python3 s1-tree-check.py d67d85690…` | 0 | files of sound found: 0 | 2 |
| `2-new-and-changed` | `npm test --` the 7 new and changed files | 0 | 7 files, 140 of 140 | 25 |
| `3-tests-sound` | `npm test --` tests/sound whole | 0 | 13 files, 270 of 270 | 28 |
| `4-tsc` | `npx tsc --noEmit -p .` | 0 | | 2 |
| `5a` to `5i` | the rehearsal, below | 0 | | 6 |
| `6-work-tree-clean` | `git status`, `ls` | 0 | 0 lines; no `public/audio` | 3 |
| `9-quick-list-whole` | `npm test --` the 308 files of the list | 1 | 302 of 308 files; 2,988 green, 7 red | 310 |

- The 6 red files of the quick list, none of sound: four that my sparse tree cannot judge, known
  (`tests/creatures/alligator-model.test.ts` 2 tests, `src/scenes/boardwalk/models.test.ts` 1,
  `src/scenes/gate/models.test.ts` 1, `tests/tools/parts.test.mjs` 1), and the two that need the loopback
  (`tests/core/capture-lib.test.mjs` 1, `tests/tools/page-door.test.mjs` 1; above). A whole tree is the
  judge of the four. The two causeway files of the first run are green now: the map is laid (log
  `s1-raw/10`).
- Slow files: `tests/sound/place.test.mjs` 23.4 s; `tests/sound/no-network.test.mjs` 9.7 to 12.7 s (it runs
  the two lines three times now); `tests/sound/onmain.test.mjs` 10.6 s; `tests/sound/pack.test.mjs` 8.4 s;
  `tests/sound/buy.test.mjs` 6.1 s; `tests/sound/code.test.mjs` 5.8 s.
- NOT RUN: `tests/core/page.test.mjs`; `npm run hostcheck` with a pack in `dist`; a build; the gate; the slow
  set (S1 touches no layout, walk or baked data).
- Free disk: least 838 MB during the runs, 868 at the end (floor 600). Moved on the deputy's word (n4189):
  `out/work/water-wt/dist` to `/dev/shm/tools-moved/dist` (703 files, 342 MB). `node_modules/.cache` was NOT
  moved: not needed. Nothing removed.

At the first commit `9d53d4ad5…`, without unshare, logs in `s1-raw/` (12:30 to 12:40 PM): the 7 files 139 of
139; tests/sound 13 files 269 of 269 (a first try was stopped from outside at 4 s, rc 143, cause UNKNOWN,
kept as `3a`); tsc rc 0; the quick list 302 of 308 files, 2,987 green, 7 red (the four, and the two causeway
files before the map was laid).

Broken on purpose after n4191, each under the no-network line, each put back, `no-network.test.mjs` red
each time (counts read from the runs' last lines; the script is `s1-raw2/mut.sh`):

| | The break | Red of 7 |
|---|---|---|
| N1 | `placing.mjs` loads `lib/code.mjs` | 2 |
| N2 | `placingOnMain` asks the fetching question | 4 |
| N3 | a `git fetch origin` started in `placing.mjs` | 6 |
| N4 | a curl started in `lib/pack.mjs` | 6 |
| N5 | the trap starts everything it is asked | 1 |
| N6 | the trap lets any word of git by | 1 |
| N7 | `sound.mjs` keeps a line of its own for `--place` | 2 |

Broken on purpose before n4191 (the test went red each time): the source sum check off (1 red); a fetch
call in `place.mjs` (3); the stamp `approved` (27); the head check off (1); one digit of the list (1); the
pack's own sum check off (1); `placingOnMain` asking the fetching question (2); a fetch in `onmain.mjs` (2 in
no-network, 2 in onmain); the pack line back to `codeOnMain` (1); `onmain` not counting unknown files (1);
`onmain` not asking the diff (2). These are not in the raw logs: counts read from the runs' last lines;
the first five are from my notes of 12:10 to 12:20 PM, the rest were run after the trap was mended.

## No file of sound in any commit: how the tree was checked

`s1-tree-check.py` (beside this paper), log `s1-raw2/1-tree-check`, rc 0, on the two commits: (1) each of
the 18 files the branch adds or changes is UTF-8 text with no NUL byte, no ending of sound and none of the
first bytes of wav, flac, mp3, ogg, aiff, webm, mp4, au, caf or midi; (2) the head's tree holds 3,417 paths;
3 have such an ending, the same 3 as main's tree (three `.mp4` films of main, none mine); (3) the 23 blobs
the two commits bring were read: none begins as a sound file. The work tree after the rehearsal:
`git status` empty, no `public/audio`, no `audio/private` (log 6).

## The rehearsal (n4182: scratch on the memory disk alone)

A fresh local copy of my read-only clone, in `/dev/shm/s1-scratch/rehearsal-handin2`; the index into scratch
too. Every line of it ran under the no-network line. Head of the copy
`c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688`, the head the list names. The lines' own question was answered
by a port there, because the code is on my branch and not on main.

- Place, dry: rc 0. Place, `--write`: rc 0: 56 placed as placeholders (46 copied, stamped `unfixed`; 10 left
  as they stood, stamped `mended before the placing`); 1 stays silent (row 12, L01.1); 1 entry of ship
  refused by name and left as it lies (`sfx/ship/model-test`, a folder of test clips).
- Place again: rc 0, 0 copied: it writes over nothing.
- Pack, `--write`: rc 0 in 3 s: `pack-01.flac`, 56 sounds, 3,541,865 bytes (ceiling 10 MB), sha256
  `fed2c8bfafa097b6f7ce4571c51afba681124f6f2562997b3f5011aa45416610`; the same sum as my rehearsals of
  12:11 and 12:31 PM with the network there. The index: 21,850 bytes, sha256 `bf4f4197…10c45246`, the same
  as at 12:31 PM.
- After: my clone on `/dev/shm/sound-private` is at its head, clean, push address `no-push-address` (log 5i).
  The copy holds 48 new files git does not know (46 copies, the stamp, the pack): nothing committed, nothing
  pushed, nothing of it in a work tree of the public repo.

## The twelve rows of the ledger left out, by row and reason

The ledger holds 69 rows; 57 are on the list; 12 are not. The reason is the packer's own words
(`takesToPack`); the rows and files are those of sound's paper (`agent/sound-report`,
`papers/n4179/the-twelve.md`).

| Row | Name | Cue | Reason |
|---|---|---|---|
| 1 | `model-test/C14.1.eleven_text_to_sound_v3` | C14 | a clip of a test: it goes in no pack |
| 2 | `model-test/C14.1.eleven_text_to_sound_v2` | C14 | a clip of a test: it goes in no pack |
| 3 | `model-test/M07.1.eleven_text_to_sound_v3` | M07 | a clip of a test: it goes in no pack |
| 4 | `model-test/M07.1.eleven_text_to_sound_v2` | M07 | a clip of a test: it goes in no pack |
| 5 | `model-test/A01.1.eleven_text_to_sound_v3` | A01 | a clip of a test: it goes in no pack |
| 6 | `model-test/A01.1.eleven_text_to_sound_v2` | A01 | a clip of a test: it goes in no pack |
| 7 | `bracket-test/A01.1.eleven_v4` | A01 | a clip of a test: it goes in no pack |
| 8 | `bracket-test/C14.1.eleven_v4` | C14 | a clip of a test: it goes in no pack |
| 9 | `bracket-test/M07.1.eleven_v4` | M07 | a clip of a test: it goes in no pack |
| 10 | `A04.1` | A04 | its record holds a FAILED line: nothing from a FAILED line goes in a pack |
| 53 | `M02.1` | M02 | its record holds a FAILED line: nothing from a FAILED line goes in a pack |
| 55 | `M06.1` | M06 | its record holds a FAILED line: nothing from a FAILED line goes in a pack |

And one more stays silent though it is on the list: row 12, L01.1 (above, 5). So 56 sounds, not 57.

## Before the run that counts

- Sound's check script (`records/n4175/no-call-check.sh` on `agent/sound-report`) is for the machine of that
  run, before each of the two lines. On my machine, MEASURED 12:22 PM: `SOUND_CREDENTIAL` unset: yes; the
  service's name has no line in `/etc/hosts` here (the file is root's), so the script's second check would
  say no on my machine. I made no call and none of my lines can.
- `main` must be fetched on that machine first, by hand: the two lines do not fetch.
- The private tree must be at `c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688`, or the place line refuses.
