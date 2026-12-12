# The light gate of main 2f62d0b37, engine's three files (n4220)

Written 5:58 PM MT, Dec 11, 2026, by engine_builder. All MEASURED on the engine builder's machine unless labelled.

## The head and the tree

Main 2f62d0b374dfc52ef0f1772267e70fc49360b036, tree 719fb5a91f3d231f3dfd6d544cd1e9a5d0e812a9, detached in
out/work/wt-play. Clean before and after: git status listed only dist, node_modules and references, which git
does not know there (dist is a link to the memory disk, node_modules a link, references a folder of the machine).

## The build

Recipe, once: npm run build -- --mode working. RC 0. 5:40:20 to 5:40:55 PM MT.

The sound step's one line, word for word: "[plugin showcase-sound-packs] sound: NO PACK, 0 pieces, 0 bytes: no
sound packs stand in the private sound repo on this machine; the world of this build is silent".

Files: 703. The sha256 of the plain list here: dff63211b016ee12d32a8047a368d6bd3ea00a7c8fa609c37524e93419838f6d.
It differs from the deputy's (54b3c95d809548c5e13492f3b313fed9724cececb7d861f569c18cc43d3aa4fb) in one line,
THIRD-PARTY-NOTICES.txt, as at the gate of f4be589b9: with that line set to the deputy's hash of that gate
(8038d89e...4770) the list's sha256 here is 54b3c95d809548c5e13492f3b313fed9724cececb7d861f569c18cc43d3aa4fb,
equal to his. So the other 702 files are equal.

Audio in the build: none, by name and by the first bytes of every file.

## The files, one by one

Each by npm test -- <file>, its exit code caught, no switch and no variable set, nothing run twice. Each log's
"what" line holds the head, the build's mode (working) and the proof switch (the address word catchup): off.

| File | RC | Count line | Seconds |
| --- | --- | --- | --- |
| tests/tools/determinism.test.mjs | 0 | Test Files 1 passed (1), Tests 3 passed (3) | 422.82 |
| tests/tools/preset.test.mjs | 0 | Test Files 1 passed (1), Tests 19 passed (19) | 293.73 |
| tests/tools/seq.test.mjs | 0 | Test Files 1 passed (1), Tests 32 passed (32) | 285.24 |

No red.

## Disk and memory

Free disk before the build 717 MB; its least in the whole run 710 MB; the floor is 600. Memory disk free 995 MB
before, its least 833 MB. Memory available: least 1,845 MB. Sampled every 5 s, 209 lines.

Nothing was removed or moved.

## The raws (this branch, red-green/light-gate-2f62d0b37/)

- L2-gate-0-before.txt, L2-gate-1-after-build.txt, L2-gate-9-after.txt, L2-gate-9-tree-after.txt, L2-gate-memory-5s.txt.
- L2-gate-1-build.txt; L2-gate-1-plain-list.txt and its sum; L2-gate-1-plain-list-with-deputys-notices-sum.txt;
  L2-gate-1-audio-in-build.txt.
- L2-gate-file-1.txt (determinism), L2-gate-file-2.txt (preset), L2-gate-file-3.txt (seq), each with its -after.txt.
- light-gate2.sh.txt: the script that ran it.
