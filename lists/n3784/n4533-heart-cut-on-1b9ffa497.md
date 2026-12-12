# n4533 and n4538: main 1b9ffa497 merged into the heart cut; the page files not started here

Written 8:20 AM MT, Dec 12, by the walk builder. Nothing here is marked built.

## The head

- Branch agent/walk-heart-cut, pushed, fast-forward. Head c82a2f2f2a27670fe9b0c5b6906153f4f1ac745a: the merge of main 1b9ffa497ae222e081f311b3d978131ecf45120b (tree ff3b1c62f1e0e6707cfe13e1b15cfb2ade164b0e) into fc6fa6d04. A merge, no rebase; no conflict (tests/QUICK-SET.txt merged by git itself; the two case files stand at its lines 288 and 289, no file named twice).
- Against main 1b9ffa497 the head differs in 9 files (READ: git diff --stat): src/hands/slot.ts, src/hands/systems.ts, src/scenes/hands.ts, src/walk/geometry.ts, src/walk/person-coarse.test.ts, tests/QUICK-SET.txt, the two case files, tools/kept-take.json.

## The merge does not move the take (MEASURED on c82a2f2f2)

npm run perform -- --take whole, rc 0; then npm run take -- --file out/work/takes/whole.take.json, rc 0, word for word:

```
take: out/work/takes/whole.take.json: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c
kept take: THE SAME: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c, as tools/kept-take.json keeps it
```

So tools/kept-take.json is not written again: its two values stand as fc6fa6d04 has them. Main's own kept file is still 41158 at 1b9ffa497 (READ).

## The runs on c82a2f2f2 (MEASURED)

- npx tsc --noEmit: rc 0.
- src/walk/person-coarse.test.ts alone: rc 0, 5 of 5 held, 308.75 s, ended 8:14 AM MT; the pin as the file has it: ticks 41394; inputs a2103fc3ecbb6c3f38319eea358da1734bd8ec721d0ea6935a6db01bc01439bb; calls 43e1249273814ca987003ca4ce46b88537d6f6ef81fe8909f9fe745c7607b319; stood ccf626c164da21f554ae81b053da2d0fdf054b15f4b14603ac37766250cb2d37.
- The quick list whole: rc 0, 334 files, 3,291 held, 1 expected fail, 2 skipped, of 3,294; 334.77 s; ended 8:20 AM MT.
- NOT RUN on this head: the other slow files; the page files; the world's line of the five.

## The page files (n4533): not started on this machine

MEASURED 8:08 AM MT: work disk 954 MB free of 25,189; memory disk 2,863 MB free. READ: tests/core/page.test.mjs builds the site twice of its own (out/work/test-page/dist and dist-light, lines 201, 317, 318); tests/core/site.test.mjs builds out/work/test-site/dist, decoder-dist and working-dist (lines 13, 107, 112, 342, 353). With the deputy's sizes (up to 510 MB in a build, 345 at rest) the first of them takes the work disk to about 441 MB free: under 500. By n4538 the two files go to another machine. Nothing was built, nothing removed.
