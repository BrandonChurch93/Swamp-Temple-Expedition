# The look's record of built sheets it draws no surface for: the engine's three lines, on paper

Written 9:09 PM MT, Dec 9, by engine, on the deputy's note n3666 point 2 (the lead's ruling 5, point 4).
NO CODE IS LAID AND NOTHING WAS RUN for this paper. Read for it: agent/look-report 97478f447, water-tests.md,
section e and the part added 8:59 PM MT; origin main 8b2bb151c (the line numbers below are main's, as look names
them; on step 1's branch ba8c673ca the same lines stand at src/core/look-hook.ts 116 to 117 and
src/core/standins.ts 926; src/capture/interface.ts 419 to 421 is the same there).

## My choice: (a)

I lay the three lines myself, as one commit of its own on top of the join of step 1, never before it. The files are
mine (src/core/, src/capture/). Look then fills the rows in its own file (src/world/index.ts 119 and 427 to 429).

## The field

- Name: part. Type: string. What it holds: the id of the sheet's part, as BuiltWater.part has it (its row in
  parts/PARTS.json).
- A row names a file or a part, never both: the row's type becomes one of two forms, so that a part's id cannot be
  written into the field named file and a row of a file reads as it reads today, to the byte.
- One new named type in src/core/look-hook.ts, exported, above LookHook (line 41):
    /** One row of a look's without: a file the look could not load, or a part it draws no surface for. A row names one of the two, never both; a part's id never stands in the field named file. */
    export type LookWithout = { file: string; why: string } | { part: string; why: string };
- A question, not laid either way: a water in several sheets has a piece (BuiltWater.piece). The ruling names one
  field. As offered, look says the piece in the row's why. A second field piece (string, left out where the part is
  one sheet) is one word more in the type, if the lead wants two rows of one part told apart by a field.

## The three lines, before and after

1. src/core/look-hook.ts 105 to 106.
   Before:
     /** What the look could not load for itself, each with the look's words. The page shows it beside the models that failed (`modelsDrawn.lookWithout`). */
     readonly without?: readonly { file: string; why: string }[];
   After:
     /** What the look left out for itself, each with the look's words: a file it could not load (a row with file), and a built sheet of water of the picture set last that it draws no surface for (a row with part, the id of the sheet's part). The page shows it beside the models that failed (`modelsDrawn.lookWithout`). */
     readonly without?: readonly LookWithout[];

2. src/core/standins.ts 905 to 906.
   Before:
     // The built models as they are drawn: how many the list names, how many are drawn, the files on their way and the files that failed.
     modelsDrawn: this.models ? { ...this.models.describe(), lookWithout: [...(this.look?.without ?? [])] } : null,
   After:
     // The built models as they are drawn: how many the list names, how many are drawn, the files on their way and the files that failed; and what the look left out for itself, row for row as the look gives it (a file, or a part it draws no surface for).
     modelsDrawn: this.models ? { ...this.models.describe(), lookWithout: [...(this.look?.without ?? [])] } : null,
   Said plainly: the code of line 906 does not change. It copies the look's rows whole, so a row with part passes as
   it is. Only the comment above it moves.

3. src/capture/interface.ts 418 to 421.
   Before:
     /** What the look could not load for itself for the picture as it stands (a sheet it binds to a model), each with its file and the look's words. */
     const lookLeftOut = (): { file: string; why: string }[] => {
       const models = (scene.describe().modelsDrawn ?? null) as { lookWithout?: { file: string; why: string }[] } | null;
       return models?.lookWithout ? [...models.lookWithout] : [];
   After:
     /** What the look left out for itself for the picture as it stands, each with the look's words: a file it could not load (a sheet it binds to a model; file), or a built sheet of water it draws no surface for (part, the id of its part). */
     const lookLeftOut = (): LookWithout[] => {
       const models = (scene.describe().modelsDrawn ?? null) as { lookWithout?: LookWithout[] } | null;
       return models?.lookWithout ? [...models.lookWithout] : [];
   With it: one new import line in src/capture/interface.ts after line 16
     import type { LookWithout } from '../core/look-hook.ts';
   and in the comment at 875 the words ({ file, why }) become ({ file, why } or { part, why }).

## Test lines

- No existing test line moves. Read for it: tests/core/page.test.mjs 2215, 3150 to 3157, 3281 (rows of a file, or
  none; they read as today); tests/core/small-world/small-look.ts 140 and 145 (a list of file rows, which the wider
  type takes).
- New, named when laid: one node case in tests/core/standins.test.ts that a row with part passes from the look's
  without into describe().modelsDrawn.lookWithout as it is, and holds no field named file. UNKNOWN until I read it in
  the join's tree: whether the drawer holds models in that file's node world (line 906 gives null without them). If
  it does not, the case is laid as text in tests/core/page.test.mjs, not run by me, never counted green, and its
  helper line in small-look.ts is named first.
- The record's own case is look's (its section e: one case in tests/world/).

## What this does not settle

- Look's first limit stands as look wrote it: the record carries the list only where the drawer holds models.
- Look's own type at src/world/index.ts 119 is look's to widen in its step.
