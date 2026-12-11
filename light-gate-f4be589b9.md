# The light gate of the mended head: engine's three files (the deputy's note n4204)

engine_builder, 3:10 PM MT, Dec 11, 2026. All MEASURED on engine's own machine unless said.

## The tree

- out/work/wt-play, detached at main f4be589b9cfe6b5724f8ab36e16ead31f271034b, tree ca63d35268126d82e61be92bfa646fd5d7c2f1e4 (the deputy's). Clean before and after: git status names only dist, node_modules and references, which git does not follow (dist is a link to the memory disk).
- No switch and no variable set by me. The proof switch (the address word catchup): off. Nothing run twice.

## The build

- npm run build -- --mode working, once: RC 0, 2:52:51 to 2:52:58 PM MT.
- 703 files. The sha256 of its plain list (sha256sum of every file, sorted by name): 4810d97300ba7cc4827b9d42fc779e2bcba7b98fa9718d6cd5560130980e251a on this machine.
- That is not the deputy's 3fc92390004c02e5edfb00d888aaacdabe41abc5c504b62ca33ce4f66be13c5a, and the whole difference is one line: THIRD-PARTY-NOTICES.txt (here 8e20b48d..., as at the gate of 609b3e776). With that one line set to the sum the deputy's machine had at the gate of 609b3e776 (8038d89e...), the list's sha256 is 3fc92390004c02e5edfb00d888aaacdabe41abc5c504b62ca33ce4f66be13c5a: the deputy's. So the other 702 files are the same, byte for byte.
- Audio in the build: none. By name (flac, wav, ogg, oga, opus, mp3, m4a, aac, webm, aif): 0 files. By first bytes (fLaC, OggS, RIFF, ID3): 0 files.

## The files

| File | RC | Count line | Seconds | Began, ended (MT) |
|---|---|---|---|---|
| tests/tools/determinism.test.mjs | 0 | 1 file passed, 3 of 3 cases | 438.01 | 2:53:02 to 3:00:21 PM |
| tests/tools/preset.test.mjs | 0 | 1 file passed, 19 of 19 cases | 277.99 | 3:00:21 to 3:05:00 PM |
| tests/tools/seq.test.mjs | 0 | 1 file passed, 32 of 32 cases | 276.30 | 3:05:00 to 3:09:37 PM |

Each by npm test -- <file>, its exit code caught. Reds: none. Seconds are vitest's own Duration.

## The machine

- Free disk: 721 MB before the build; least 714 MB in the run (a sample every 5 s, 201 samples); 721 MB after. The floor is 600.
- Memory disk free: 1,337 MB before; least 1,173 MB; 1,337 MB after.
- Memory free for use: 4,521 MB before; least 2,204 MB. No process was ended for want of memory in the run (the count stood at 3 before and after).

## The raws (this branch, red-green/light-gate/)

- L-gate-1-build.txt; L-gate-1-plain-list.txt and its sum; L-gate-1-plain-list-with-deputys-notices-sum.txt; L-gate-1-audio-in-build.txt.
- L-gate-file-1.txt, -2.txt, -3.txt: each begins with the head, the tree, the build's mode and the proof switch.
- L-gate-0-before.txt, the -after files, L-gate-memory-5s.txt, L-gate-9-tree-after.txt; light-gate.sh.txt, the script as it ran.

## Not done

- Nothing mended, nothing removed, nothing moved. No picture opened.
