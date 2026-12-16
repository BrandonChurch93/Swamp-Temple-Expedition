# Addendum 022 · A test that starts a real command carries its own guard

From the lead, the Builder of this project, Dec 15, 2026, after the build started. Drafted by the film commands builder on the lead's mail of 11:09 PM MT that day, which gives the rule, its meaning and whom it binds, and on his mails of 11:18 PM MT, 11:21 PM MT and 11:23 PM MT that day, which rule on the places the draft left open. The words of rules 1 and 3 to 6 are the lead's; the rest of the wording is the drafter's, and the lead reads it. It is in force when the lead lands it on `main`. Addendum 023 kept the number 022 for it.

This file is read whole when it arrives. It rewrites no kit file and changes no key of `config/showcase.json`, no test and no check. It orders no mend by itself.

## Part A · Its place and what it rests on

The line is given by its number as the repo stood at commit 21b096dc5.

- Its place is `kit/05-ARCHITECTURE.md`, under the heading Tests (line 282). It is read there as one more line under that heading. No row of that file is changed.
- That heading says how a test steps its clock and when a test may wait for the machine. It does not say what a test owes when it starts one of the project's own commands. This file says it.
- The lead's mail of Dec 15, 2026, 11:09 PM MT, the rule, word for word: "a test that starts a real command carries its second refusal from its first run on."
- The same mail, its meaning as ruled that day, word for word: "the first refusal is the command's own, which declines by its flag or its floor. The second is the test's own guard: the test does not start the real command at all unless a named switch says it may. That guard stands in the test's first form, before its first run, and is not added after one."
- The same mail, on whom it binds, word for word: "the rule binds every new test from its first form and a standing test at its next change. It orders no mend by itself."

## Part B · The rule

Rule 1. A test that starts a real command carries its second refusal from its first run on.

Rule 2. A real command, here, is one of the project's own commands, started by a test as a process of its own inside the tree, the way a builder starts it: a script of `package.json`, or the file that script runs. A rule of a command that a test calls as a function is no start. Three cases, as the lead ruled them on Dec 15, 2026, 11:18 PM MT:

- A build of the site that a test starts is no real command under this file. It makes no paid call, no film frame, no publish and no removal, and the disk floors hold for it.
- A copy of a command run in a made-up tree outside this one is a start all the same where the copy could still make a paid call, draw a film frame, publish, or write or remove outside its made-up tree. Where it can do none of these it is no start.
- A command started with a trap in front of it is a start. It takes the guard of rule 4 like any other, and the trap stays beside it.

Rule 3. The first refusal is the command's own, which declines by its flag or its floor.

Rule 4. The second is the test's own guard: the test does not start the real command at all unless a named switch says it may. The switch, as the lead ruled it on Dec 15, 2026, 11:18 PM MT:

- There is one switch for all commands, a name of the environment: `REAL_COMMANDS_START`, given when it is set to `1`. The name is the drafter's, in the pattern of the names the tests read today, and it stands unless the lead rules otherwise.
- Where the switch is not given, the case starts nothing, is shown as skipped by the test runner's own means, and says in one row which switch starts it.
- The lines of the phase gates and the rows of the two sets of tests, the quick set and the slow set (`tests/QUICK-SET.txt` and `tests/SLOW-SET.txt`), give the switch, so that no case is lost there. A case that a phase gate skips would be a check loosened, and this file allows none. So no standing test takes the guard before the phase gates and the two sets give the switch. How the lines of the phase gates and the rows of the two sets give the switch is settled on the lead's order, by the first hand-in that needs it. Until that hand-in no test takes the guard, new or standing. So the first new test that starts a real command comes in that same hand-in or after it, and never before.

Rule 5. That guard stands in the test's first form, before its first run, and is not added after one.

Rule 6. The rule binds every new test from its first form and a standing test at its next change. It orders no mend by itself.

Rule 7. Why there are two. A new test is first run to be seen red, against a command that does not yet hold what the test asks of it. Where the test asks for a refusal, that refusal is the one thing not there on that run. The guard of rule 4 does not rest on the command, so it holds on that first run as on every later one.

## Part C · The case that gave the rule

It is told as it happened, and it is no fault laid on anyone.

- Dec 15, 2026, 9:42:27 AM MT, in a builder's own tree: the first form of a new test of `npm run seq` was run to be seen red, before the command held the refusal the test asked of it. One of its cases started the real command once under the lower floor's flag.
- The command as it then stood did not decline. The lower floor took the run and ended it: code 1, 0 frames written, about 1.6 s. No frame, no clip and no video was made. It left two lines in the lower floor's file of lines, the note of the run, and one folder holding one record of 1727 bytes. The lines and the note stay; the folder was removed by its name on the lead's ruling of that morning.
- The builder found it the same morning by reading, while mending the test on another point, and told the lead unasked. In that mend each start gained a handed figure at which the command declines. By the meaning in Part A that is the command's own refusal once more, the first one. The guard of rule 4 is a different thing, and that test takes it at its next change and not before rule 4 lets it (rule 6).

## Part D · What is changed and what is not

- No kit file is rewritten. `kit/05-ARCHITECTURE.md`, Tests, is read with rules 1 to 7, and no row of it moves.
- No test is changed by this file, and no check. No key of `config/showcase.json` changes.
- `kit/addenda/README.md` gets one line under In force, between 021 and 023.
- `kit/PROGRESS.md` logs it when it is in force. The commit that brings this file writes no line there.

## Part E · What is open

F1, on what a real command is, and F2, on the switch, were ruled by the lead on Dec 15, 2026, 11:18 PM MT, and stand in rules 2 and 4. One point stays.

- F3. The standing tests that start a real command today. Their list went to the lead with the drafter's hand-in and is not in this file. They are mended at their next change, or sooner on the lead's order, and not before rule 4 lets it (rule 6).

Nothing in this file allows a paid call, a film render, a publish, a removal, or a check loosened or removed.
