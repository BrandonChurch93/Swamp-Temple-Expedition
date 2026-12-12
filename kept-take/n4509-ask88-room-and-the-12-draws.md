# n4509: ASK 88 done (four old builds removed, 26 old takes moved) and what the 12 draws check

Time: 7:18 AM MT, Dec 12, 2026 (read from the clock). Labels: MEASURED unless marked.

## 1. The kit's reading before the removal

Read: kit/addenda/007, the row "Anything removed from the machine to make room" (it names the two below);
addendum 002, Part A, rule 5; addendum 004, rule 10, whole. A build is "what a command or a download makes
again quickly and no running step uses": no process of mine ran (pgrep: none of vite, vitest, a browser, or
anything naming the folder). The word for the removal is the lead's (ASK 88, 6:53 AM).

## 2. The four builds: each a build of a pushed commit, holding nothing else

How shown, for each: (a) the list of its 703 names with their SHA-256 sums, taken today, has the same sum as the
list taken right after the build and written in a paper pushed that day; so nothing was added, lost or changed
since the build. (b) The commit is in origin/main. (c) Against public/ of the commit: no public file missing;
143 byte-equal; 551 .glb as the build writes them (not byte-equal: hands/belt-hook.glb is 90,172 bytes in the
tree and 56,816 in the build); 9 names not in public/, all the build's own: index.html,
THIRD-PARTY-NOTICES.txt and 7 files under assets/. No link, nothing but files and folders.

| folder under /dev/shm/tools-moved | MB | built (MT) | commit | list sum (first 12) | paper of that day |
|---|---|---|---|---|---|
| dist | 342 | Dec 11, 11:07 AM | 609b3e776 | 08fbf6e19011 | play/slice4-51-60.txt |
| dist-gate-f4be589b9 | 342 | Dec 11, 2:53 PM | f4be589b9 | 4810d97300ba | play/lightgate-f4be589b9.txt |
| dist-s1-merged-3c74a0a61 | 342 | Dec 11, 3:01 PM | 3c74a0a61 | 045213a21392 | sound/s1-merged.md |
| dist-gate-2f62d0b37 | 342 | Dec 11, 5:38 PM | 2f62d0b37 | dff63211b016 | play/lightgate-2f62d0b37.txt |

All four passed; all four removed (rm -r of each by its whole name, rc 0 four times). None kept.
Whole figures: kept-take/n4509-raw/the-four-builds.txt.

## 3. The takes

26 files out/work/takes/whole.take.b*.json (484 MB by du; takes of my trials, Dec 6 to 9) moved to
/dev/shm/tools-moved/takes/. Their 26 SHA-256 sums before and after the move are equal
(kept-take/n4509-raw/takes.before.sha256). Left in out/work/takes: the six files the five steps read and write.

## 4. Both disks

| when | work disk free | memory disk free |
|---|---|---|
| before | 552 MB | 2,223 MB |
| after the removal | 552 MB | 3,589 MB |
| after the move | 1,036 MB | 3,105 MB |

## 5. What the 12 draws check, and against what (tools/determinism.mjs, read today)

Three frames of the world (0, 45, 90: the take's first 90 frames, the landing) with the take played, each drawn
four times: in a run in order, again out of order, and twice alone, each first thing in a fresh browser process.
The 12 PNG files are held against EACH OTHER, byte for byte: four equal draws a frame. No kept picture and no
approved picture is read; the line proves the page draws the same thing every time, not that it draws the right
thing. Against a kept file one thing only is held, before the first draw: the count of ticks and the sum of the
take given, against tools/kept-take.json, and only when the file is the performer's whole take (its `list` in
performer.build.takesFolder, named by performer.build.wholeTake). Where they differ nothing is drawn and the
exit is 1. Any other take: "kept take: not compared". What the line does not see: any frame after 90.
