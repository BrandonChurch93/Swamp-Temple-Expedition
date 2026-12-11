# The private sound repo, checked

Made Dec 11, 2026, 11:58 AM MT by `gen.mjs` (note n4179), by code. Nothing was fetched into the private clone and nothing in it was changed; no call to the sound service was made; nothing was placed, packed or built. Nothing here is marked approved, passed or complete. Nobody in the build can hear: nothing here says how a piece sounds.

## The clone

- Where: `audio/private/` in the sound builder's checkout; its remote is `https://github.com/BrandonChurch93/Swamp-Temple-Expedition-Sound.git`; branch `main`.
- Status lines (`git status --porcelain --untracked-files=all`): 0. Clean: yes.
- Its head (`git rev-parse HEAD`): `c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688`.
- The remote's head (`git ls-remote origin refs/heads/main`, read Dec 11, 2026, 11:58 AM MT; a read of the name, nothing fetched): `c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688`. Equal to the clone's head: yes.
- The clone's own note of the remote (`refs/remotes/origin/main`, as last fetched or pushed on Dec 3): `c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688`. Equal: yes.
- Every sound file as it lies against the head: 80 of the 80 `.wav` files give, by `git hash-object` on the file, the blob the head names.

## The takes: counted in the tree of that head

- `.wav` files under `sfx/source/`: 69 (60 in `sfx/source/`, 3 in `sfx/source/bracket-test/`, 6 in `sfx/source/model-test/`). These are the takes as bought.
- Rows of the ledger (`audio/LEDGER.csv` on main `609b3e776dda2c86e8b919e66a4d820374f52740`, sha256 `cf64cb8fd32b795570e6b7985fdfab333d43c09771ac6b17cdbc6ca28b2e4b98`): 69. Rows whose take stands at `sfx/source/<the row's name>.wav`: 69. Files under `sfx/source/` that no row names: 0.
- TAKES COUNTED: 69. The lead expects 69: it is 69, one for each row of the ledger.
- Beside them, not takes: 11 `.wav` files under `sfx/ship/` (10 in `sfx/ship/`, 1 in `sfx/ship/model-test/`), each a copy mended with free local tools on Dec 3 of a take that stands untouched in `sfx/source/`.
- Other files at that head: `README.md`, `mix/.gitkeep`, `music/source/.gitkeep`, `packs/.gitkeep`, `sfx/ship/.gitkeep`, `sfx/source/.gitkeep`, `sfx/source/TEST-LIST-MANIFEST.csv`, `videos/.gitkeep`.

## The prompts as sent: counted in two places

- In the public repo, the records `audio/records/<cue>.md` on main `609b3e776dda2c86e8b919e66a4d820374f52740`: lines that begin `- The text as sent: ` in the 63 records the ledger's rows name: 69, in 69 sections. Rows of the ledger whose own section (`### <the row's name>, `) holds exactly one such line: 69 of 69.
- PROMPTS AS SENT COUNTED: 69. The lead expects 69: it is 69, one for each row of the ledger.
- In the private repo, `sfx/source/TEST-LIST-MANIFEST.csv` at that head: 60 rows, 60 with a filled `prompt_as_sent`; these are the takes of the test list alone (the 9 clips of the tests before it are not in it). 60 of the 60 are, letter for letter, the text of the record's line for the same take.
- No folder of requests holds a prompt: `out/work/sound/calls` holds 0 files (the check's line).

## What was not done

- No fetch, pull, push, commit, checkout or clean in the private clone. No file of it was opened by a tool that plays or shows sound; the bytes were read for sums only.
