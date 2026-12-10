# The look's without with the field part: the engine's three lines, laid

Written 7:23 AM MT, Dec 10, by engine, on the deputy's note n3739 (the lead's word of 6:40 AM MT, Dec 10, lead-0640 point 3).
Branch agent/core-look-part, head dd2259c202b2daceeffd3a5402e81e05c81d7897, ONE commit over today's main
6bb77535190828a032d26d6ceb7752ac7fada920 (MEASURED, git ls-remote and git rev-parse HEAD^). Not cut from agent/core-words-reach and not carrying it.
Nothing lands by it. No page was run, no build, no draw, no picture opened. Nothing under src/world/ is touched: the
look builder's side is unbegun, and the look builder was sent nothing.
Each claim is MEASURED (run or read by code by me, with its log), STATED (said by a note or a paper) or UNKNOWN.
Raw logs: this branch, red-green/Y-*.txt (each carries who, head, the tree against the head, when, command, rc).
The paper before it: look-without-part.md (Dec 9; its numbers are of old main 8b2bb151c). Every number below is
today's main's, read again there by code; the lines are copied from git by code, whole (red-green/Y-paper-gen.py.txt).

## 0. Four things said first

A. NO CODE THAT RUNS IS CHANGED. The commit changes a type, comments and one import of a type. src/core/standins.ts
   942, the line that copies the look's rows, is the same bytes on main and on the head (MEASURED). So the new case
   is GREEN by vitest on main's own three sources too (MEASURED: red-green/Y-R0-vitest.txt, 28 of 28, rc 0): it
   pins what the code already did. Its red first is by broken copies (section 4), and by tsc on main's sources.
B. TWO CHOICES OF MINE in the type, to rule if you see them otherwise (section 1.1):
   - the two forms carry "never" members (part?: never; piece?: never on a row of a file; file?: never on a row of a
     part). Without them TypeScript takes a row that names a file AND a part (MEASURED: copy C6, section 4). My paper
     of Dec 9 wrote the type without them and said "never both": TWO LINES THAT READ AGAINST EACH OTHER, and the
     laid type is the one that holds the words.
   - piece is optional on the row with part: left out where the part is one sheet, as the lead's word has it.
C. THE DRAWER OF THE MODELS IN THE NEW CASE IS THE PAGE'S OWN, no double: src/core/models.ts, made in node as
   src/core/models.test.ts makes it, handed one built model of the list whose file never comes. So the drawer holds
   a model in that file's node world, and the case is laid in tests/core/standins.test.ts, not as text in the page
   test. No helper line in tests/core/small-world/small-look.ts was needed; that file is not touched. If you read
   "holds no models" otherwise (the model is named and on its way, never drawn: named 1, drawn 0, loading 1), say
   so and I take the case out by one commit more.
D. A SLIP (226): after a memory cut I went on for five steps before the re-read (files read and edited in my scratch
   tree, one run; nothing committed, pushed or mailed). The re-read was then made, short: n3739 down to n3311, the
   tail of my state file, look-without-part.md and words-reach-laid.md.

## 1. Every changed line, by today's main's number, before and after, whole

git diff --numstat 6bb775351 dd2259c20 (MEASURED): src/capture/interface.ts 5 added 4 removed; src/core/look-hook.ts 10 added 2 removed;
src/core/standins.ts 1 added 1 removed; tests/core/standins.test.ts 40 added 0 removed. Four files, no others; none outside src/core/, src/capture/
and tests/core/.

### 1.1 src/core/look-hook.ts

New, before main's line 41 (export interface LookHook extends WorldLook {), which now stands at 49. Head 41 to 48
(48 is empty):
    41: /**
    42:  * One row of a look's without: a file the look could not load, or a built sheet of water it draws no surface for.
    43:  * A row names one of the two, never both, and a part's id never stands in the field named file. `part`: the id of
    44:  * the sheet's part, as BuiltWater.part has it (its row in parts/PARTS.json). `piece`: on a row with part alone,
    45:  * which sheet of a water in several sheets, as BuiltWater.piece has it; left out where the part is one sheet.
    46:  */
    47: export type LookWithout = { file: string; why: string; part?: never; piece?: never } | { part: string; piece?: string; why: string; file?: never };
    48: 
Main 118 to 119 (my paper: 105 to 106), before:
    118:   /** What the look could not load for itself, each with the look's words. The page shows it beside the models that failed (`modelsDrawn.lookWithout`). */
    119:   readonly without?: readonly { file: string; why: string }[];
After, head 126 to 127:
    126:   /** What the look left out for itself, each with the look's words: a file it could not load (a row with file), and a built sheet of water of the picture set last that it draws no surface for (a row with part, the id of the sheet's part, and with piece where the part is in several sheets). The page shows it beside the models that failed (`modelsDrawn.lookWithout`). */
    127:   readonly without?: readonly LookWithout[];

### 1.2 src/core/standins.ts

Main 941 (my paper: 905), the comment above the copy, before:
    941:       // The built models as they are drawn: how many the list names, how many are drawn, the files on their way and the files that failed.
After, head 941:
    941:       // The built models as they are drawn: how many the list names, how many are drawn, the files on their way and the files that failed; and what the look left out for itself, row for row as the look gives it (a file, or a part it draws no surface for).
Main 942 (my paper: 906), the copy itself, NOT changed, the same bytes on main and the head:
    942:       modelsDrawn: this.models ? { ...this.models.describe(), lookWithout: [...(this.look?.without ?? [])] } : null,

### 1.3 src/capture/interface.ts

New, after main's line 16, the one import line. Head 17:
    17: import type { LookWithout } from '../core/look-hook.ts';
Main 419 to 421 (my paper: 418 to 420), before:
    419:   /** What the look could not load for itself for the picture as it stands (a sheet it binds to a model), each with its file and the look's words. */
    420:   const lookLeftOut = (): { file: string; why: string }[] => {
    421:     const models = (scene.describe().modelsDrawn ?? null) as { lookWithout?: { file: string; why: string }[] } | null;
After, head 420 to 422:
    420:   /** What the look left out for itself for the picture as it stands, each with the look's words: a file it could not load (a sheet it binds to a model; file), or a built sheet of water it draws no surface for (part, the id of its part, and piece where the part is in several sheets). */
    421:   const lookLeftOut = (): LookWithout[] => {
    422:     const models = (scene.describe().modelsDrawn ?? null) as { lookWithout?: LookWithout[] } | null;
Main 422, head 423, NOT changed:
    423:     return models?.lookWithout ? [...models.lookWithout] : [];
Main 889 (my paper: 875), the later comment, before:
    889:      * names none. Beside it, `lookLeftOut` names what the look could not load for itself ({ file, why }): the
After, head 890:
    890:      * names none. Beside it, `lookLeftOut` names what the look could not load for itself ({ file, why } or { part, piece?, why }): the
TWO LINES THAT READ AGAINST EACH OTHER: head 890 still begins "what the look could not load for itself" and then
names a row with a part, which is no load that failed but a sheet the look draws no surface for. The order was the
words in the brackets, and I changed those alone; the sentence before them is main's. Head 420 says it rightly. If
you want 890's sentence turned, name it: it is a comment.

### 1.4 tests/core/standins.test.ts (additions only)

New, after main's line 7. Head 8:
    8: import type { LookWithout } from '../../src/core/look-hook.ts';
New, after main's line 293 (the end of the case of the flagged model) and its empty line 294. Head 296 to 333, and
one empty line, 334:
    296:   it('copies the rows of the look\'s without into `modelsDrawn.lookWithout` as they are: a row with a part, and one with a part and its piece, hold no field named file', async () => {
    297:     // The rows as a look gives them: a file it could not load, a built sheet of water it draws no surface for (a part in one sheet), and one sheet of a water in several.
    298:     const file: LookWithout = { file: 'small/idol.png', why: 'the sheet is not there' };
    299:     const part: LookWithout = { part: 'small.pool', why: 'no surface is drawn for this sheet' };
    300:     const piece: LookWithout = { part: 'small.pool', piece: 'east', why: 'no surface is drawn for this sheet' };
    301:     const rows: readonly LookWithout[] = [file, part, piece];
    302:     // A row names a file or a part, never both, and a piece stands on a row with a part alone: the type refuses the others (held by tsc, which reads this file; vitest does not).
    303:     // @ts-expect-error a row with a file names no part
    304:     const both: LookWithout = { file: 'small/idol.png', part: 'small.pool', why: 'a file and a part' };
    305:     // @ts-expect-error a piece stands on a row with a part alone
    306:     const loose: LookWithout = { file: 'small/idol.png', piece: 'east', why: 'a piece of no part' };
    307:     expect([both, loose]).toHaveLength(2);
    308:     // The drawer of the models is the page's own (src/core/models.ts), no double: it is handed one built model of the list, whose file is on its way and never comes (node reads no file).
    309:     const { ModelsDrawer: Drawer } = await import('../../src/core/models.ts');
    310:     const asked: string[] = [];
    311:     const never = (address: string) => new Promise<ArrayBuffer>(() => asked.push(address));
    312:     const idol: BuiltModel = { is: 'model', part: 'small.idol', unit, standIn: false, file: 'public/models/small/idol.glb', pose: { p: [0, 0, -2], q: NO_TURN } };
    313:     const p = { ...picture(0), things: [...picture(0).things, idol] };
    314:     const models = new Drawer('http://site.test/', never);
    315:     const world = new StandInWorld(numbers, models, { without: rows } as LookHook);
    316:     world.show(p);
    317:     // What the drawer says of itself (one model named, none drawn, its one file asked for and on its way) stands beside the rows.
    318:     const own = models.describe();
    319:     expect([own.named, own.drawn, own.loading, own.failed, asked]).toEqual([1, 0, 1, [], ['http://site.test/models/small/idol.glb']]);
    320:     const drawn = world.describe().modelsDrawn as ReturnType<typeof models.describe> & { lookWithout: LookWithout[] };
    321:     expect(drawn).toEqual({ ...own, lookWithout: [file, part, piece] });
    322:     // As they are: the same fields in the same order and nothing added. A row with a part holds no field named file, and only the sheet of several a piece.
    323:     expect(drawn.lookWithout.map((row) => Object.keys(row))).toEqual([['file', 'why'], ['part', 'why'], ['part', 'piece', 'why']]);
    324:     expect(drawn.lookWithout.filter((row) => 'file' in row)).toEqual([file]);
    325:     expect(JSON.stringify(drawn.lookWithout)).toBe(JSON.stringify(rows));
    326:     // A list of its own, not the look's: what reads the page's record cannot change the look's list.
    327:     expect(drawn.lookWithout).not.toBe(rows);
    328:     // With no look, or a look that names no without, the list is empty; with no drawer of models there is no record of them at all.
    329:     const shown = (world: StandInWorld): StandInWorld => (world.show(p), world);
    330:     expect(shown(new StandInWorld(numbers, models)).describe().modelsDrawn).toEqual({ ...own, lookWithout: [] });
    331:     expect(shown(new StandInWorld(numbers, models, {} as LookHook)).describe().modelsDrawn).toEqual({ ...own, lookWithout: [] });
    332:     expect(shown(new StandInWorld(numbers, null, { without: rows } as LookHook)).describe().modelsDrawn).toBeNull();
    333:   });

## 2. No existing test line moves (MEASURED)

- git diff 6bb775351 dd2259c20 -- tests removes 0 lines; the diff of the whole commit removes 7 lines, all in the
  three source files, each named in section 1 (2 in look-hook.ts, 1 in standins.ts, 4 in interface.ts).
- tests/core/standins.test.ts line 7 (import type { LookHook }) and line 8 of main (import type { ModelsDrawer },
  now 9) stand as they were: the new type has an import line of its own.
- Not touched, and still taken by tsc with the wider type: tests/core/small-world/small-look.ts 140 (a list of rows
  of a file), src/world/index.ts 119 and src/world/maps.ts 233 (the look's own types, rows of a file).
  tests/core/page.test.mjs reads lookWithout and lookLeftOut at 2217, 3165 to 3171 and 3296: rows of a file, or
  none; not touched, NOT RUN.

## 3. The new case

Title: copies the rows of the look's without into `modelsDrawn.lookWithout` as they are: a row with a part, and one
with a part and its piece, hold no field named file. In the describe "the drawer of stand-ins, on the small world".
What it holds:
- three rows as a look gives them (a file; a part; a part and its piece) come out of describe().modelsDrawn
  beside what the drawer of the models says of itself, equal, in their order;
- the fields of each row, by name and order: file, why; part, why; part, piece, why. So a row with a part holds
  no field named file, and nothing is added to a row;
- one row alone holds a field named file, the row of the file; the list's JSON is the look's list's JSON;
- the list is a copy, not the look's own list;
- with no look, or a look that names no without, the list is empty; with no drawer of models modelsDrawn is null;
- by tsc alone (vitest reads no types): a row that names a file and a part, and a row with a file and a piece, are
  refused by the type (two lines marked ts-expect-error: tsc fails if the type takes either).
Said plainly: loading src/core/models.ts changes one of three.js's shader chunks in that test file's world from
this case on (its own test says so, src/core/models.test.ts 20). The cases after it in the file are green
(section 5); that no later case of the file reads that chunk is by their green alone, not read line by line.

## 4. Red first (all MEASURED, raw, before the commit; each tree put back by cp and checked equal by cmp)

The broken copies, ONE place each: red-green/Y-break.py.txt.
- Y-red-first-C1.txt, rc 1, 1 of 28 red (the new case): the copy writes a part's id into the field named file.
- Y-red-first-C2.txt, rc 1, 1 of 28: the copy keeps the rows of a file and drops a row with a part.
- Y-red-first-C3.txt, rc 1, 1 of 28: the copy drops the piece.
- Y-red-first-C4.txt, rc 1, 1 of 28: the look's own list is handed on, no copy.
- Y-red-first-C5.txt, rc 1, 1 of 28: the copy adds a field file (null) to a row that has none.
- Y-R0-tsc.txt, rc 1: the new test file over main's own three sources, tsc: 3 errors, all in
  tests/core/standins.test.ts (8: no exported member LookWithout; 303 and 305: the two refusals not held).
- Y-red-first-C6-tsc.txt, rc 1: the type without its never members: 2 errors (303, 305).
- Y-red-first-C7-tsc.txt, rc 1: the type without piece: 1 error (300).
- On the head: Y-red-head-C1.txt, rc 1, 1 of 28 red; the tree put back by git.
- GREEN, and no red: Y-R0-vitest.txt (section 0 A).
Before these, two runs of the tree that prove nothing by themselves and are kept: Y-green-tree.txt (the case as
first written, with a double of the drawer; made in the slipped steps) and Y-green-tree2.txt (with the page's own
drawer), each 28 of 28.

## 5. The runs on the head dd2259c20 (MEASURED; who: engine_builder, in out/work/wt-reclist)

One at a time, each file alone, command "timeout 250 npx vitest run <file>":
- red-green/Y-head-standins.txt: tests/core/standins.test.ts (the changed test file), 28 of 28, rc 0.
- red-green/Y-head-record-list.txt: tests/core/record-list.test.ts (reads standins.ts), 3 of 3, rc 0.
- red-green/Y-head-frame-list.txt: tests/core/frame-list.test.ts (reads standins.ts; reads interface.ts as text),
  16 of 16, rc 0.
- red-green/Y-head-papers.txt: tests/core/papers.test.ts (reads interface.ts as text), 7 of 7, rc 0.
- red-green/Y-head-look-gather.txt: tests/core/look-gather.test.ts (reads look-hook.ts), 3 of 3, rc 0.
- tests/core/world-run.test.ts (reads interface.ts): THREE runs, said plainly.
  Y-head-world-run.txt, rc 1, no case run: the config's check stopped on the 26 key pictures missing in my scratch
  tree, which holds no references/ (left out to spare the disk); not this head's doing.
  Y-head-world-run-2.txt, rc 0, 23 of 23, with an untracked link to the main tree's references/; but its what-line
  says "238 pictures, 237 not equal", which is WRONG: my loop split the files' names at their spaces. Kept as it is.
  Y-head-world-run-3.txt, rc 0, 23 of 23, with the same link: the 27 files of references/approved are the head's
  own blobs, 0 not equal (git hash-object, by code, just before). The link was taken away after each run.
- red-green/Y-head-tsc.txt: "timeout 280 npx tsc --noEmit -p tsconfig.json", rc 0, no error. Before the commit, on
  the same tree: Y-tsc-tree.txt, rc 0.
How the files beside were found (MEASURED, rg over src and tests for the three files' names in test files): those
above, in tests/core/. Free disk 1,181 MB before the runs, 1,180 MB after; no run builds.

## 6. NOT RUN, and what is not proved

- NOT RUN: any page; a build; a draw, a still or a frame; tests/core/page.test.mjs (it imports the three files;
  a page test); the whole npm test; tests/core/types.test.mjs; the parts check; tests/world/thrown.test.ts and
  tests/world/pool.test.ts (the look's; they take a type alone from standins.ts, which tsc reads); the tools'
  tests that name interface.ts in a comment; tests/core/hand-rest.test.ts (it names interface.ts in a comment
  alone); every other test file of the tree.
- NOT PROVED: that a page's record of a still carries a row with a part (lookLeftOut in src/capture/interface.ts
  is reached by no node test: it hands on what the drawer gives, by reading; UNKNOWN until a page run, and no page
  writes such a row before the look's side is laid).
- No row of parts/PARTS.json names one of the four files (MEASURED by code), so the parts check has no stale sum
  from this head. The parts check itself was not run.

## 7. What waits

- The look's side (src/world/index.ts 119 and where it fills the rows; its one case in tests/world/): the look
  builder's, unbegun, on the lead's word.
- Your word on section 0 B and C, and on interface.ts 890's sentence (section 1.3).

## 8. n3743 (the lead's word of 7:40 AM MT, Dec 10): the comment at src/capture/interface.ts 890, one commit more

Written 7:45 AM MT, Dec 10, by engine. Branch agent/core-look-part, head 2467560978cd824b284e6eae75b6c93c855678c1, ONE commit over
dd2259c202b2daceeffd3a5402e81e05c81d7897 (MEASURED, git ls-remote and git rev-parse HEAD^). git diff --numstat of the two: src/capture/interface.ts
1 added 1 removed, and no other file (MEASURED): a comment line alone; no code, no type, no test line.
The lead's rulings on section 0 B and C, as the deputy's note has them (STATED): the never members stay; the case
stands where it is, a node case, with no text case in tests/core/page.test.mjs.

### 8.1 The comment, before and after (copied from git by code, whole)

src/capture/interface.ts 890, before (dd2259c20):
    890:      * names none. Beside it, `lookLeftOut` names what the look could not load for itself ({ file, why } or { part, piece?, why }): the
After (246756097):
    890:      * names none. Beside it, `lookLeftOut` names what the look left out for itself: a part it draws no surface for ({ part, piece?, why }), or a file it could not load ({ file, why }): the
Line 891, NOT changed, the end of the same sentence:
    891:      * model that wears it is drawn, in what the look gave it first. A still that sits beside a picture (a view whose `beside` names a key of the config) is drawn without
A CHOICE OF MINE, named: the lead's words name the file first and the part second; I wrote the part first and
the file last. The sentence ends on line 891 with "the model that wears it is drawn, in what the look gave it
first", which is true of a file the look could not load and not of a part; with the file named last those words
read of the file. Line 891 was not mine to change by this note. If you want the lead's order, it is one word's
move and 891 would have to change with it.

### 8.2 The two runs on the head 246756097 (MEASURED; who: engine_builder, in out/work/wt-reclist)

- red-green/Z-C-head-tsc.txt: timeout 280 npx tsc --noEmit -p tsconfig.json: rc 0, no error.
- red-green/Z-C-head-standins.txt: timeout 250 npx vitest run tests/core/standins.test.ts: 28 of 28, rc 0.
Not asked, two extras, because they read interface.ts as text: Z-C-head-frame-list.txt (tests/core/frame-list.test.ts,
16 of 16, rc 0) and Z-C-head-papers.txt (tests/core/papers.test.ts, 7 of 7, rc 0). Before the commit, on the tree:
Z-C-tree-tsc.txt rc 0, Z-C-tree-standins.txt 28 of 28. The edit by code: red-green/Z-C-edit.py.txt.
NOT RUN: any page, build, draw; tests/core/page.test.mjs; the whole npm test; every other test file.

### 8.3 Two sentences added on the lead's word

1. The type does not refuse a member written as undefined. tsconfig.json sets "strict": true and does not set
   exactOptionalPropertyTypes (MEASURED, by reading it), so a row written with part: undefined passes the type
   LookWithout: the lead's reading, and MEASURED by me since by a scratch file under tsc, never committed
   (red-green/Z-C-scratch-undefined-tsc.txt, rc 0: a file row with part: undefined, a part row with file:
   undefined and a part row with piece: undefined are all three taken; the file is kept as
   red-green/Z-C-scratch-undefined.ts.txt). Such a row would hold a field named part (or file) whose value is
   undefined. No test of the tree holds against it, and no mend is asked.
2. The new case pins what the code already did: it passes by vitest on main's own sources (Y-R0-vitest.txt), and
   its red was seen by broken copies and by tsc alone (section 4). Whether a page's record carries a row with a
   part stays UNKNOWN until the look's side is built and a page run shows one; nothing in this paper says more
   than that of it.
