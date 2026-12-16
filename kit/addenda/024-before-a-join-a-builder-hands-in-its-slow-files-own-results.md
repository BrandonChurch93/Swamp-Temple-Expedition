# Addendum 024 · Before a join, a builder hands in its slow files' own results

From the lead, the Builder of this project, Dec 16, 2026, after the build started. Drafted by the film commands builder on the lead's mail FC-024-A of 12:34 PM MT that day, which gives the ruling, and on his mail FC-024-B of 12:36 PM MT, which rules on the places the draft left open; the wording is the drafter's, and the lead reads it. The lead's order of that day stands for the work from then on; the written kit gains it when the lead lands this file on `main`.

This file is read whole when it arrives. It rewrites no kit file and changes no key of `config/showcase.json`, no test, no check, no list of tests and no switch. It changes no earlier addendum.

## Part A · Its place and what it rests on

It is read under the heading Tests of `kit/05-ARCHITECTURE.md`, beside line 290, where the walk is told, and it names line 2 of `tests/SLOW-SET.txt`. The lines are given by their numbers as the repo stood at commit 25ef5b5a5.

- `kit/05-ARCHITECTURE.md`, line 290, its first words: "The walk: `npm run walk` plays a list of inputs from the start to the end of the route with no drawing".
- `tests/SLOW-SET.txt`, line 2: "# A file stands here only with measured seconds; it runs beside a landing when its builder names it for the changed code, and with the whole suite on each packet's head."
- The lead's ruling of Dec 16, 2026, given in the two mails named above, is written out in Part B.

At that commit `tests/SLOW-SET.txt` listed 18 files under `src/walk` and `src/perform`. That is a fact of that day and no rule here rests on it.

## Part B · The rule

Rule 1. The quick set applies as before.

Rule 2. A line that changes non-test code under `src/scenes`, `src/walk` or `src/perform` also hands in, before its join, the true result at its own head of every file of `tests/SLOW-SET.txt` that lies under `src/walk` or `src/perform`. Non-test code takes in the data files under those folders. Which slow files are owed is read from the list as it stands at that head; no count is carried in from anywhere else.

Rule 3. Each of those files runs by itself, one file a command, with `VITEST_MAX_WORKERS=1` typed. The result is handed in as it came, green or red.

Rule 4. Every other test the change owes stays owed. The builder names them and the reader checks the naming.

Rule 5. A change outside those three folders is not excused by where it lies. The builder and the independent reader each check which of the files of rule 2 take in the changed behaviour, directly or through other files, shared inputs among them. Every file so reached is owed as rules 2 and 3 say. Where the two lists differ, every file on either one is owed: two lists of one length can still hold different paths. Where the reach is not certain, the file is owed. Doubt adds a file and never leaves one out.

What is checked is the changed behaviour itself, whether it comes to the file directly or through others. A file is not owed only because it loads a config in which a key changed that it does not read.

Rule 6. Any slow test file that the line itself changes is run, in the same way, wherever in the list it stands.

Rule 7. A file that cannot be run is not passed over. The builder tells the lead the file and the cause. That join is held until he rules, and the builder goes on with work the file does not touch.

Rule 8. The reader says what is owed, what ran, on which commit it ran, and whether it holds. The joiner admits no line whose proof is missing or which shows a red that was not expected. Silence is not proof.

Rule 9. The joiner does not do the builder's runs a second time. Its ordinary checks at a merge stay its own; nothing here forbids them.

Rule 10. One other way stands: only on the lead's explicit order, given beforehand, and only for the heads that order names. A separate runner, named in the order, does the runs it names on the same head. Or all that rule 2 owes, with every other check that is owed as always, runs on a combined head, named in the order and kept apart; it never comes onto `main` before it is green. No result is borrowed across a change of behaviour: a result stands for the head it ran on.

Rule 11. A line already joined owes the checks of the phase gates as before.

Rule 12. Beside a train, as soon as it can be done after the first join of code, the runner that is free makes one early whole run. It stands beside the check at a landing and never in its place.

Rule 13. No check is shortened, renamed or skipped, of the phase gates or any other.

## Part C · The case that gave the rule

A regression of the whole route, in a slow file, was missed before a join. That is the reason for this file. It blames no one and tells no more of the case.

## Part D · What is changed and what is not

- Nothing is rewritten. Line 2 of `tests/SLOW-SET.txt`, a comment, is unchanged; the rule makes plain what it asks.
- The quick set, the whole suite on each packet's head and the checks of the phase gates stand as they are.
- No test is changed, loosened or removed. No file leaves either list. No switch is added.

## Part E · What is open

- F1. How reach is counted. No tool in the repo counts it. The builder counts by its own code and the reader by its own, and every file on either list is owed (rule 5).

Nothing in this file allows a paid call, a film render, a publish, a removal, or a check loosened or removed.
