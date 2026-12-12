# Two readings for the lead (n4688): the sweep of the 61 one site at a time; the sound case

tools_builder, 4:40 PM MT, Dec 12, 2026. READ at main 8f77a8ff6 by git grep and by the lines named; no file read whole;
nothing run. Figures marked MEASURED come from my own runs of today, named where they stand.

## 1. The sweep of the 61 slow files, one site at a time

It can go one site at a time, and the tree already clears as the lead asks:

- READ: package.json line 13: npm test is "vitest run --reporter=default --reporter=./tools/lib/test-builds.mjs".
  tools/lib/test-builds.mjs lines 1 to 7: when a test file has ended green, the folders its own text names for its
  builds (out/work/test-<name>) are removed; nothing of a file that ended red: its build is left and named in one
  line. So the road is: npm test -- <one file>, one file after another. (npx vitest run <file> names no such
  reporter and leaves the site standing.)
- READ: 14 of the 61 build a site of their own, each into its own folder: 12 build one site (tests/core/
  hint-session-emulator, tests/creatures/live-page, and of tests/hands: page, reading, reading-places, desk-run,
  emulator, arrive-, disc-, dropped-, lost-, route-emulator); tests/core/page.test.mjs builds two (line 201: dist and
  dist-light); tests/core/site.test.mjs three (lines 13, 112, 342: dist, decoder-dist, working-dist).
  Four more want dist/ built before them (determinism, preset, seq, site-config). The other 43 build nothing.

Peak in MB, one file at a time:

- MEASURED: one site while it is built reaches 511 MB and stands at 345 to 346 MB after (dist/ six times today:
  the free space dips 164 to 168 MB below the level with the old 346 MB emptied; hint-session-emulator's own site,
  9:02 AM: free 1,016 to 850 MB with its old folder of 345 MB emptied first, 64 s, removed by the reporter when green).
- So: a file with one site: 511 MB. page.test.mjs: at most 345 + 511 = 856 MB. site.test.mjs: at most
  345 + 345 + 511 = 1,201 MB. DEDUCED upper bounds: the sizes of dist-light, decoder-dist and working-dist are
  NOT MEASURED by me (they are built with configs of their own and may be far smaller).
- MEASURED for three of the four that want dist/ (9 AM today, dist/ standing): determinism 25 MB, preset 8 MB,
  seq 15 MB below the level. The 43 others: NOT MEASURED; they build nothing.
- The sweep's peak is its largest file: site.test.mjs, at most 1,201 MB, beside dist/ (346 MB) if dist/ stands.

Minutes: STATED by tests/SLOW-SET.txt: 9,353 s for 60 files = 156 minutes one after another (the 61st UNKNOWN,
under 20 s). MEASURED here for six files; tools' three page files ran a quarter slower than listed (623, 409,
386 s against 487, 325, 308). FORECAST here 156 to 200 minutes. The clearing costs seconds.

Room plan on my machine (work disk 962 MB free with dist/ standing; floor 700; memory disk 2,623, floor 2,200):

1. With dist/ standing: the 4 that want dist/ and the 43 that build nothing. Peak 25 MB measured: FITS.
2. dist/ moved to the memory disk by mv (346 MB: work 1,308, memory 2,277): the 12 one-site files, each alone:
   1,308 - 511 = 797: FITS over 700. A red file leaves 345 MB standing: the sweep stops there and says so.
3. page.test.mjs (worst 1,308 - 856 = 452) and site.test.mjs (worst 107): DO NOT FIT by the upper bound; they
   wait for a measure of their small sites, or go on a machine with 1,900 MB free (1,201 and the floor of 700).
   Steps 1 and 2 are 59 of the 61.

## 2. The sound case, with the credential unset

NO. READ, not run: with SOUND_CREDENTIAL unset no request goes to the sound maker's host, from that case or from
any file of a whole round.

- The one place in the tree that names the host and sends: pipeline/sound/lib/service.mjs: line 16
  (SERVICE_HOST = 'api.elevenlabs.io'), line 34 (spawnSync('pplx', ['credentials', 'run', handle, '--', 'curl', ...])).
  Before it, line 30: if (!handleGiven()) throw new Error(NO_HANDLE); and line 19: handleGiven is false for an
  unset or blank variable.
- The command stops sooner: pipeline/sound/sound.mjs line 472: if ((flags.account || flags.buy) && !handleGiven()),
  it prints "calls that went out: 0" and ends with 2.
- No other file of the sound code holds an address, curl or fetch: tests/sound/promises.test.mjs lines 247 to 250
  hold that count ('lib/service.mjs': 1; fetch and node's own network modules: none). git grep for the host's name
  and for SERVICE_HOST under tools, tests, src and pipeline finds service.mjs and the tests that read it, no more.
- The tests that start the command take the variable out of the child's environment or blank it:
  tests/sound/buy.test.mjs line 247 (deleted, and a dead proxy 127.0.0.1:9 set) and line 684 (blank, a dry run);
  tests/sound/no-network.test.mjs line 68 and tests/sound/words.test.mjs line 50 (deleted).
- What goes out on purpose in tests/sound: tries at 127.0.0.1 port 9 under the trap (no-network-run.mjs lines 22 to
  35): this machine, not the sound maker's.
- NOT READ: every git command of the sound code (it merges and pushes to the private repo's remote in sound.mjs;
  the tests' children are held to folders of this machine by GIT_ALLOW_PROTOCOL=file, no-network.test.mjs line 67).
  That is the code host, not the sound maker's.

What the case waits on: tests/tools/sound-scratch.test.mjs line 32 starts, by spawnSync (line 21), a second test
runner over the whole folder tests/sound (18 test files, which start node children of their own), and line 60 a
third over one file made to fail. The 12 to 45 s is the time of those two child runs: the processor, not the
network. DEDUCED: the spread follows what else ran on the machine (12.3 to 15.6 s in quiet whole rounds;
26.5 and 45.1 s on Dec 11); with no network it measured 34.0 to 63.3 s, the cause of that NOT MEASURED.
