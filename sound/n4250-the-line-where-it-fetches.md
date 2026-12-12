# n4250: the tool says, wherever it fetches, that the promise of "fetched" is not held

Time: 7:51 PM MT, Dec 11, 2026 (read from the clock before this line was written). By /root/tools_builder.
The lead, 7:37 PM MT: "TOOLS. Fetched goes on the end list; until mended the tool says that promise is not held."
No kit sentence bent, no standing test line changed, nothing loosened: nothing waits on a ruling.

## The head (MEASURED)

- Branch agent/tools-sound-words, head 163e23c7536fa89b3bbacd55a6d39d8aed748f51,
  tree de9f2200cfbb3a3620be351d2f259e37cb2f7299. Pushed; read back from origin, the same.
- Under it: my commit 6399fae295776a6fc717b9943fa62e2cf395b9f5 (the line and its cases) on the first hand-in
  f1a2bcb1fb6f8242bf3f2bb64f7a77d92569e099, and engine's head 92502091d6360eb82eb57a586ae911159be64985, merged
  (never rebased). Engine's head holds main 592a510f8156e0c1dd905d5cf06fef96f83c7a19, which was still main's
  head when fetched after the merge.
- Against engine's head 92502091d, the whole of my part of batch 138 (in / out): pipeline/sound/lib/code.mjs
  20 / 0; pipeline/sound/sound.mjs 76 / 0; tests/sound/promises.test.mjs 323 / 0 (new); tests/sound/words.test.mjs
  272 / 0 (new). No other file differs.
- This change alone, 6399fae29 against f1a2bcb1f: lib/code.mjs 20 / 0; sound.mjs 4 / 0; promises.test.mjs 70 / 0;
  words.test.mjs 42 / 0. Additions only. No config number, no ALLOWED entry, no words of the kit.

## What a player gains

Nothing on the page. Whoever runs the tool is told the truth at the moment it reaches out: the promise "nothing
off the allow list is fetched" is not held by any code, and a test now fails if a fetch is added without the line.

## The line (MEASURED)

    FETCHING from <this repo | the private sound repo>: what this fetch brings is not bound to the allow list:
    that promise is not held; what is fetched is never placed or packed unless the list names it

It is one line of output (shown folded here for the width of this paper). It is said on the line before each of
the four fetches of the sound code:

| file | line of the fetch | line that says it | when the tool gets there |
|---|---|---|---|
| pipeline/sound/lib/code.mjs | 44 | 43, this repo | before a buy, and before a mend that is no trial |
| pipeline/sound/sound.mjs | 153 | 152, the private sound repo | the same two, and before each paid call |
| pipeline/sound/sound.mjs | 210 | 209, the private sound repo | after a cue is bought and kept |
| pipeline/sound/sound.mjs | 252 | 251, the private sound repo | after a mend is kept |

The words and the two small functions stand in lib/code.mjs (FETCH_NOT_HELD, fetchLine, sayFetch), with the lead's
word above them. The place line and the pack line load none of it and say none of it: they fetch nothing.

ONE CHOICE NAMED. The line is said at every fetch, so a buy of many cues says it two or three times a cue. That
is the plain reading of "wherever it fetches". Said once a run is a small change if the lead would rather.

NOT DONE, and not asked: nothing binds a fetch to the list. That mend stands on the end list (n4250, 3).

## The cases that hold it (MEASURED; all new, none changed)

tests/sound/promises.test.mjs, describe at 264, "fetched is not held to the allow list, and the tool says so
wherever it fetches":

- 265, "no line of the sound code fetches without the line said on the line before it: three of the private sound
  repo in sound.mjs, one of this repo in lib/code.mjs". Reads every file of pipeline/sound; for each line of code
  that holds the word 'fetch' as git is given it, the line before must be the saying. Assertion 276. Red if a
  fetch is added without the line, if a line is taken out, if it is said after the fetch, or if the wrong repo is
  named.
- 284, "the line, word for word: what the fetch brings is not bound to the allow list; that promise is not held;
  what is fetched is never placed or packed unless the list names it". Assertions 285 to 288 and 291.
- 294, "the question whether the sound code is the branch's says the line each time it is asked, and before git
  is asked for the fetch". A repo of the test with no origin: the fetch fails on this machine and reaches nothing.
  Assertions 309 to 312; 317 and 321: a question that names no branch asks no fetch and says no line.

tests/sound/words.test.mjs, describe at 238, "npm run sound, where it fetches" (the tool started as by hand, in a
child behind tests/sound/no-network-trap.cjs and the watch of that file):

- 241, "a mend that is no trial says, where it fetches this repo, that what the fetch brings is not bound to the
  allow list: that promise is not held". Assertions 243 to 250: no error words, exit 2, the first line is the
  line, once. 252 to 254: the trap was laid, no address asked for, and the one program asked for is git fetch
  origin, written down and NOT started. 255 to 258: then the two lines of a stop, "the fetch of this repo failed".
- 261, it.each, "a line that fetches nothing does not say it: %s", three lines: --place; --pack --placeholders
  --weigh; --dry-run price. Assertions 267 to 270.

What no case could reach by running: the three fetches of the private repo in sound.mjs stand behind a question
that must first succeed in a real fetch, or behind a paid call. They are held by the case at 265 alone, which
reads the code. Said plainly so it is not taken for more.

## Breaks, each made in the code, run, and put back (sums checked after)

| break | red cases of 57 |
|---|---|
| 1. the line before the fetch after a mend taken out (sound.mjs) | 1 |
| 2. the line before the fetch of this repo taken out (lib/code.mjs) | 3 |
| 3. the words made to say "that promise is held" | 2 |
| 4. the line said after the fetch of this repo, not before | 3 |
| 5. the wrong repo named before the first fetch of the private repo | 1 |

Logs: sound/n4250-raw/break-*.log.

## Runs on the head 163e23c75 (MEASURED)

Every line began with: env -u SOUND_CREDENTIAL unshare -rn (no network, the credential unset), in out/work/water-wt
(sparse), TMPDIR on the memory disk. Raw logs with WHO, HEAD, COMMAND, RC: sound/n4250-raw/.

| run | command after the wrapper | RC | counts | seconds |
|---|---|---|---|---|
| 1-the-tool-by-hand | node --require the trap, sound.mjs, three lines (below) | 0 | see below | 2 |
| 2-the-two-files | npm test -- tests/sound/words.test.mjs tests/sound/promises.test.mjs | 0 | 2 files, 57 of 57 | 7 |
| 3-sound-tests | npm test -- the sound files of tests/QUICK-SET.txt and the two | 0 | 21 files, 386 of 386 | 53 |
| 4-tsc | npx tsc --noEmit -p . | 0 | no line | 3 |

- By hand, the mend line: the line was said first; then "no call was made; nothing was charged" and STOPPED,
  "the fetch of this repo failed"; the trap wrote down git fetch origin with started false. The place line and
  the pack line said no such line and asked for no fetch (each stopped: the private repo is not at its path in
  this tree, as before). git status after: 0 lines.
- 386 is the deputy's 378 of trial g141, my 7 new cases and engine's 1 new case in tests/core/cue-sound.test.ts.
- tests/sound alone on my commit before the merge: 18 files, 356 of 356, RC 0.

NOT RUN: the quick set whole (asked of me in n4225 and run then; n4250 asks the sound tests and tsc; the deputy
gives the head a new trial), the build, the gate, the page test. tests/core/page.test.mjs: my four files are
loaded by no page; whether engine's file calls for it is engine's to say.

## Disk

Free on the work disk: 853 MB at the start, least 850 in the runs, 850 at the end (floor 600). Nothing removed,
nothing moved.
