# n4510: tools/kept-take.json for the heart cut's take, written by its tool

Written 7:54 AM MT, Dec 12, by the walk builder. A hand-in that changes what a standing record proves (tools/kept-take.json), by the lead's term: "Nothing that moves the take lands without both records written by their tools in that landing." Nothing here is marked built.

## The tree

- Branch agent/walk-heart-cut, pushed, fast-forward, never rebased.
- Head fc6fa6d042bee329c9db80f6640026c8a6873baa: tools/kept-take.json alone, 2 lines out and 2 in (its two values), written by the tool.
- Its parent 6d8081eb7023b7c163657d929afcb63efdec6152: main 65dcc1e81 (batch 184) merged into 0b8b83fbd (the pin's commit). Main had gone on to d8275c992 at the fetch (4 commits after 65dcc1e81, READ); they are not merged in: n4510 names 65dcc1e81.

## The two values

| | old, main since batch 184 | new |
|---|---|---|
| ticks | 41158 | 41394 |
| sha256 | d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4 | eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c |

## The tool, word for word (MEASURED on 6d8081eb7)

1. npm run perform -- --take whole: rc 0, 57 s. It wrote out/work/takes/whole.inputs.json (20,052,041 bytes) and whole.take.json (20,579,355 bytes), which git ignores.

2. Before the writing, npm run take -- --file out/work/takes/whole.take.json: rc 1:

```
take: out/work/takes/whole.take.json: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c
kept take: DIFFERS: the performer's whole take in out/work/takes/whole.take.json is not the one tools/kept-take.json keeps
  ticks: 41394 made, 41158 kept
  sum: eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c made, d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4 kept
  A head that means to move the take writes the kept file again in its own commit and says why in the message: npm run take -- --file out/work/takes/whole.take.json --write
```

3. npm run take -- --file out/work/takes/whole.take.json --write: rc 0:

```
take: out/work/takes/whole.take.json: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c
take: written: tools/kept-take.json. It goes into the commit that moves the take, with the reason in its message.
```

4. On fc6fa6d04 the take made a second time (rc 0, 56 s): both files the same bytes as the first (sha256 of each compared). The tool without --write then: rc 0:

```
take: out/work/takes/whole.take.json: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c
kept take: THE SAME: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c, as tools/kept-take.json keeps it
```

## The runs on fc6fa6d04 (MEASURED)

- src/walk/person-coarse.test.ts alone: rc 0, 5 of 5 held, 306.17 s, ended 7:48 AM MT. The case at line 99 holds against the pin as the file has it: ticks 41394; inputs a2103fc3ecbb6c3f38319eea358da1734bd8ec721d0ea6935a6db01bc01439bb; calls 43e1249273814ca987003ca4ce46b88537d6f6ef81fe8909f9fe745c7607b319; stood ccf626c164da21f554ae81b053da2d0fdf054b15f4b14603ac37766250cb2d37. (The log prints no number; the case is red where one differs.)
- The quick list whole: rc 0, 331 files, 3,265 held, 1 expected fail, 2 skipped, of 3,268; 325.43 s; ended 7:54 AM MT.
- NOT RUN on this head: the other slow files (42 of 42 held on 0b8b83fbd, before main's batches 180 to 184 were merged in; 43 of 43 on main c16473725 without the mend); the world's line of the five (the deputy's n4510: on the trial's merged tree, on a builder's machine); the page files; the built site.

## Not changed

Any line of tools/ but the two values, written by the tool; the pin 0b8b83fbd; the test's player; any standing case.
