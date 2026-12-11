# Record copies of the deputy's landing scripts (Dec 11, 2026)

These are record copies, put here on the lead's mail of Dec 11, 2026, 8:57 AM MT, point (d): "Record copies of the
script and of whatever it calls from out/work go in at a place of your choosing, with the next batch that lands
anyway." They are not run from this folder. The running copies stay in `out/work`, which git ignores; when a running
copy changes, its new record copy lands here in that same batch. None holds a token value (checked by code before
the push).

| File | What it is |
| --- | --- |
| `land-fast.sh` | One landing on main: fetch the hosted head by name, merge without commit, the paper's lines, the checks, then `commit.sh`. It holds the one case of the lead's mails of Dec 11, 8:47 AM and 8:57 AM MT: only `parts/PARTS.json`, only when it is the one unmerged path, takes main's register and runs `node tools/parts.mjs`; before the last push the register's blob must equal the green trial's, or nothing more is pushed. |
| `land.sh` | The older landing script that `land-fast.sh` grew from. |
| `land-edit.py` | Moves the open step of `kit/PROGRESS.md` on by one batch for a landing. |
| `logline.sh` | Adds one line to the Session log of `kit/PROGRESS.md`. |
| `commit.sh` | The one way a commit reaches main: commit with the trailer, merge hosted main in where it moved, push. Never a force push, never a rebase. |
| `read_after_compaction.py` | The reading of addendum 007, Part A, rule 2, and the count of its rule 3; the landing reads that count from it. |
| `group2.sh` | The trial beside a group of landings: the heads merged together without commit, the checks, then `git merge --abort`. Nothing lands by it. |
| `mklists.sh` | Writes `tests/QUICK-SET.txt` and `tests/SLOW-SET.txt` from the test files git knows. |
| `lists2.sh` | Lands the two lists after the group whose trial carried them. |

The paths inside the scripts are those of the lead's clone on the build machine.
