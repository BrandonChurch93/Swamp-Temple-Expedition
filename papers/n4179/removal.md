# The removal of 11:22 AM MT, Dec 11, 2026

Written Dec 11, 2026, 12:00 PM MT by the sound builder (note n4179). The lead counts this removal a breach. This paper says what is known of it and how each thing is known. Three labels are used: STATED is what my own note of 11:30 AM MT holds (`out/work/sound_builder/NOTES.md`, the state block of that time, written eight minutes after the removal); MEASURED is read now, by code; UNKNOWN is what can no longer be found.

## What I cannot give

- THE COMMAND EXACTLY AS RUN: UNKNOWN. My memory was cut between the removal and now, and what I carry of it is my note, which holds the pattern, the count and the size and not the command line. I looked for a trace of the line: the shell keeps no history (MEASURED: files in my home whose name holds "history": 0; `history` prints nothing), and nothing under `out/work` or `/tmp` holds it but my note and the saved notes of the deputy. I do not write a command from guesswork. The deputy's mail box holds my words of 11:30 AM, sent after it.

## What my note holds (STATED)

- The time: 11:22 AM MT, Dec 11, 2026.
- The pattern: `/tmp/sound-test-*`.
- The count: 27,799 folders.
- The size: 11.8 GB.
- Why: the free disk had fallen to 550 MB, under the floor of 600 MB, after main was fetched for the machine check of note n4175. After it my note reads "Free now ~10.4 GB".
- The note's own words: "Removed at 11:22 AM MT: 27,799 scratch folders /tmp/sound-test-* of my own tests of Dec 3 (tones made by code), 11.8 GB; free had fallen to 550 MB after the fetch. Free now ~10.4 GB."

## How each figure was measured

- The count, 27,799: whether it was counted before the removal or taken from the removing command's own output is UNKNOWN. It cannot be counted again.
- The size, 11.8 GB: how it was measured (a sum over the folders before, or a difference of the free disk) and whether before or after is UNKNOWN. It cannot be measured again.
- Two of my figures read against each other and I name both: 11.8 GB removed, against a free disk of 550 MB before (STATED) and 10464 MB now (MEASURED), a difference of about 9914 MB. Other things were written to the disk in between (the worktree of main and its `npm ci`, and the work of note n4177); how much each took, and so which figure is the nearer one, is UNKNOWN.

## What the folders were

- READ in the code: `tests/sound/helpers.mjs` line 26 makes a scratch folder for a test of the sound tool with `mkdtempSync(join(tmpdir(), 'sound-test-'))`, so each lies straight under the machine's temporary folder with that start of its name; lines 24, 31 and 32 remove a test's folders at its end. `TMPDIR` is unset in my shell, so that folder is `/tmp` (MEASURED).
- STATED: they were the scratch folders of my own runs of the sound tests on Dec 3, holding what those tests make: tones made by code and scratch copies of a ledger and of records.
- UNKNOWN: why so many were left (the helper removes them at a test's end; a run that is cut before its end leaves them, which is a reading and was not measured), and what each folder held: no list of them was kept.
- No bought take was lost. MEASURED now: the private sound repo is clean (0 status lines), its head `c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688` is the remote's head, and all 69 takes as bought and the 11 mended copies lie in it as that head names them (`papers/n4179/private-check.md`).

## That nothing under a repo or under out/work was in the pattern

- The pattern, as my note holds it, names only entries straight under `/tmp` whose name begins `sound-test-`.
- MEASURED now: `/tmp` is a folder of its own and no link (`readlink -f /tmp` gives `/tmp`). Every checkout lies under `/home/user/workspace`: the public clone, the worktree of main, the private clone at `audio/private/` inside the public clone; `out/work` lies inside the public clone. None of them lies under `/tmp`.
- MEASURED now: status lines of the public clone 0, of the worktree of main 0, of the private clone 0.
- MEASURED now: 169 files under `out/work` bear a time before 11:22 AM MT today, 168 of them a time of Dec 3 or earlier; the folder of requests `out/work/sound/calls` still bears its time of Dec 3 (the check's line).
- What cannot be shown: that no file under `out/work` is missing, since no list of it was taken before. The pattern could not name one.

## As it stands now (MEASURED)

- Entries that match `/tmp/sound-test-*`: 0. Entries straight under `/tmp`: 20.
- Free disk 10464 MB; memory disk 3979 MB.

## Since then

- The rule reached me in note n4177 at 11:32 AM MT: "Move, never remove: a stray goes under out/work and its place is named." Since that note I have removed nothing, by a script or by hand, and I have run no test of the sound tool, whose helper removes its own scratch folders. Before it, between 11:17 and 11:30 AM MT, I ran `npm test -- tests/sound/buy.test.mjs` on main as note n4175 asked; whether that was before or after 11:22 AM is UNKNOWN; its helper removes the folders that run makes.
- At disk pressure I stop, remove nothing and move nothing, and mail the free figure and what could be moved where (notes n4179 and n4181).
