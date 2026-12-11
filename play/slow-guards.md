# The slow set: what each file guards, and which to run for which landing

tools_builder, 2:00 AM MT, Dec 11, 2026, for n4033 (1:55 AM). A paper only: no code in the repo, nothing run but
reads. Read on main 3be963e78 (batch 93): tests/SLOW-SET.txt, and of each of the 57 files it names the leading comment
(the head) and the import lines, nothing more. No file was read whole and no test was run.

## What is measured and what is not

- MEASURED (by a script over heads and imports; the script lies beside this paper in raw-slow-guards/): every mark
  below, the counts and the sums. No sum was added by hand.
- STATED: every number of seconds is the one tests/SLOW-SET.txt lists; none is mine.
- UNKNOWN: the seconds of src/scenes/escape/site-config.test.ts (the list itself says UNKNOWN; it counts as 0 in every
  sum and is named wherever it falls); what tests/tools/preset.test.mjs needs to run (it starts programs; its head
  does not say which need a build); for 11 of the 14 page files, who builds the site they read (the head says they
  read the built site, not who builds it).
- UNKNOWN as well: what a file reaches by imports of imports. The marks follow one step of imports, with the named
  exceptions in rule 2. A file that reaches the layout or a baked table through a helper not named there is not
  marked.
- NOT RUN: every test. This paper proves nothing about red or green.

## The rules, applied by the script alike to every file

1. walk: the file lies in src/walk, or imports a module of src/walk, or imports src/perform/perform-node.ts or
   src/perform/take.ts (both import src/walk themselves: read by grep).
2. layout: the file's own head has the word "layout". layout*: the head does not, but the file imports a module that
   makes the world from world/layout.json: src/walk/state.ts, sources-node.ts (its line 15 reads
   config.world.layout.path), sources.ts, testworld.ts, src/scenes/area.ts, src/perform/perform-node.ts,
   tests/creatures/hall.ts, tests/scenes/hands-walk.ts. (Each names the layout or imports one that does: read by
   grep, not whole.)
3. baked: the head has one of the words bake, model, .glb, made file, Blender; or the file imports a .json kept under
   src (body.json, skin.json, parts.json), tests/scenes/glb.ts, src/scenes/escape/made.ts, a module of
   src/scenes/causeway/sample, src/creatures/alligator/skin.ts or src/hands/built.ts. The reason for each is listed at
   the foot.
4. page: the file imports tools/lib/browser.mjs, or its head says it needs dist/ and a browser.
5. core: the file imports a module of src/core or src/capture, or is a page file (the page loads both).
6. other: none of layout, walk, baked, page holds; the tools are named so. "other (the built site)" is set as well
   on a file that reads the built site without a browser.
7. How it runs. "node alone": no browser, no build, and it imports no node:child_process (or its head says no program
   is started). "browser": a page file; "builds itself" when
   the head says the test builds the site, "wants dist/" when the head says so, "build UNKNOWN" otherwise. "build": it
   reads the built site without a browser.
8. tests/creatures/whole-take.test.ts imports only its five .part.ts files; their imports stand for its own.

## The 57 files, in the list's order: file | listed seconds | what it guards | how it runs

1. tests/core/page.test.mjs | 1181 s | page, core | browser, builds itself
2. src/perform/whole.test.ts | 603 s | layout*, walk, core | node alone
3. tests/tools/determinism.test.mjs | 487 s | page, core | browser, wants dist/
4. tests/hands/reading-places.test.mjs | 363 s | layout, walk, page, core | browser, build UNKNOWN
5. tests/tools/preset.test.mjs | 325 s | core, other (the tools) | UNKNOWN (starts programs)
6. tests/tools/seq.test.mjs | 308 s | core, other (the tools) | node alone
7. tests/creatures/whole-take.test.ts | 276 s | layout*, walk, core | node alone
8. tests/hands/desk-run.test.mjs | 192 s | layout*, walk, page, core | browser, build UNKNOWN
9. tests/hands/page.test.mjs | 190 s | page, core | browser, builds itself
10. tests/core/site.test.mjs | 162 s | other (the built site) | build, builds itself
11. tests/hands/dropped-emulator.test.mjs | 153 s | walk, page, core | browser, build UNKNOWN
12. tests/hands/emulator.test.mjs | 142 s | baked, page, core | browser, build UNKNOWN
13. tests/hands/lost-emulator.test.mjs | 141 s | layout*, walk, page, core | browser, build UNKNOWN
14. tests/hands/disc-emulator.test.mjs | 138 s | layout*, walk, page, core | browser, build UNKNOWN
15. tests/hands/arrive-emulator.test.mjs | 135 s | layout, walk, page, core | browser, build UNKNOWN
16. tests/core/whole-take-draws.test.ts | 128 s | layout*, walk, core | node alone
17. tests/creatures/alligator-gives-way.test.ts | 119 s | layout*, walk | node alone
18. src/walk/escapelists.test.ts | 93 s | layout*, walk | node alone
19. src/walk/walk.test.ts | 58 s | layout*, walk | node alone
20. src/walk/pass.test.ts | 44 s | layout, walk | node alone
21. src/scenes/logrun/walk.test.ts | 43 s | layout*, walk, core | node alone
22. src/scenes/escape/made.test.ts | 42 s | layout, walk, baked, core | node alone
23. src/hands/arm.test.ts | 42 s | layout*, walk, baked, core | node alone
24. src/walk/rings.test.ts | 38 s | layout*, walk, core | node alone
25. src/walk/scatter.test.ts | 38 s | layout, walk | node alone
26. src/scenes/escape/escape.test.ts | 34 s | layout, walk, baked, core | node alone
27. tests/scenes/hands-on.test.ts | 33 s | layout*, walk | node alone
28. src/walk/behind.test.ts | 30 s | layout, walk | node alone
29. src/scenes/causeway/sample/fallen.test.ts | 27 s | layout, baked, core | node alone
30. tests/creatures/spider.test.ts | 26 s | layout, walk, core | node alone
31. src/walk/loglists.test.ts | 25 s | layout*, walk | node alone
32. src/walk/setbacklists.test.ts | 25 s | layout*, walk | node alone
33. tests/creatures/alligator-judged.test.ts | 25 s | layout, walk, baked | node alone
34. src/walk/boats.test.ts | 25 s | layout, walk | node alone
35. tests/creatures/world.test.ts | 22 s | layout*, walk, core | node alone
36. tests/tools/pictures.test.mjs | 21 s | other (the tools) | node alone
37. src/hands/messages.test.ts | 20 s | layout*, walk, baked, core | node alone
38. src/scenes/causeway/sample/head.test.ts | 20 s | layout, walk, baked, core | node alone
39. src/perform/person.test.ts | 179 s | layout*, walk, core | node alone
40. src/walk/person.test.ts | 138 s | layout*, walk, core | node alone
41. src/hands/far-words.test.ts | 90 s | layout*, walk, core | node alone
42. src/scenes/escape/slow.test.ts | 49 s | layout*, walk | node alone
43. src/scenes/landing/boat-way.test.ts | 47 s | layout*, walk, core | node alone
44. tests/core/ending.test.ts | 45 s | layout*, walk, core | node alone
45. src/hands/order.test.ts | 39 s | layout*, walk | node alone
46. tests/creatures/spider-late.test.ts | 133 s | layout*, walk | node alone
47. src/walk/person-route-keys.test.ts | 146 s | layout*, walk, core | node alone
48. src/scenes/escape/gap.test.ts | 52 s | layout, walk, core | node alone
49. tests/creatures/spider-mercy-person.test.ts | 170 s | layout*, walk | node alone
50. tests/hands/reading.test.mjs | 572 s | walk, page, core | browser, build UNKNOWN
51. src/scenes/escape/site-config.test.ts | UNKNOWN s | layout*, walk, core, other (the built site) | build, wants
   dist/ (the list)
52. tests/scenes/near-held.test.ts | 117 s | layout*, walk, core | node alone
53. tests/creatures/live-page.test.mjs | 365 s | layout, walk, baked, page, core | browser, build UNKNOWN
54. src/scenes/heart/held.test.ts | 47 s | layout, walk, core | node alone
55. tests/hands/route-emulator.test.mjs | 833 s | layout*, walk, page, core | browser, build UNKNOWN
56. tests/core/hint-session-emulator.test.mjs | 71 s | page, core | browser, build UNKNOWN
57. tests/hands/route-hands.test.ts | 46 s | layout*, walk, baked, core | node alone

Counts: 57 files; 40 run in node alone; 14 are page files (3 build the site themselves or want dist/ by their head, 11
build UNKNOWN); 2 read the built site without a browser; 1 UNKNOWN (preset). Listed seconds, all 57: 8,913
(site-config counted as 0). Marked layout 15, layout* 31, walk 47, baked 10, core 40, other 5.

## The map turned round

Every page file reads the built site, and the built site carries the layout, the walk and the made files. So a landing
on any of (a) to (d) can change what any page file sees, whatever its head says. The page files are therefore listed
once, as P, and each block below gives three sums: node alone; with the build files; with all of P. A page file runs
on perform's machine or wherever a browser is; I do not run the existing ones.

THE PAGE FILES, P: 14 files, 4963 s. tests/core/page.test.mjs 1181; tests/tools/determinism.test.mjs 487;
tests/hands/reading-places.test.mjs 363; tests/hands/desk-run.test.mjs 192; tests/hands/page.test.mjs 190;
tests/hands/dropped-emulator.test.mjs 153; tests/hands/emulator.test.mjs 142; tests/hands/lost-emulator.test.mjs 141;
tests/hands/disc-emulator.test.mjs 138; tests/hands/arrive-emulator.test.mjs 135; tests/hands/reading.test.mjs 572;
tests/creatures/live-page.test.mjs 365; tests/hands/route-emulator.test.mjs 833;
tests/core/hint-session-emulator.test.mjs 71

(a) A landing that touches world/layout.json: WIDE
   Rule: every file marked layout or layout* (it names the layout in its head, or imports a module that makes the
   world from it).
   NODE ALONE: 38 files, 3134 s. src/perform/whole.test.ts 603; tests/creatures/whole-take.test.ts 276;
   tests/core/whole-take-draws.test.ts 128; tests/creatures/alligator-gives-way.test.ts 119;
   src/walk/escapelists.test.ts 93; src/walk/walk.test.ts 58; src/walk/pass.test.ts 44; src/scenes/logrun/walk.test.ts
   43; src/scenes/escape/made.test.ts 42; src/hands/arm.test.ts 42; src/walk/rings.test.ts 38;
   src/walk/scatter.test.ts 38; src/scenes/escape/escape.test.ts 34; tests/scenes/hands-on.test.ts 33;
   src/walk/behind.test.ts 30; src/scenes/causeway/sample/fallen.test.ts 27; tests/creatures/spider.test.ts 26;
   src/walk/loglists.test.ts 25; src/walk/setbacklists.test.ts 25; tests/creatures/alligator-judged.test.ts 25;
   src/walk/boats.test.ts 25; tests/creatures/world.test.ts 22; src/hands/messages.test.ts 20;
   src/scenes/causeway/sample/head.test.ts 20; src/perform/person.test.ts 179; src/walk/person.test.ts 138;
   src/hands/far-words.test.ts 90; src/scenes/escape/slow.test.ts 49; src/scenes/landing/boat-way.test.ts 47;
   tests/core/ending.test.ts 45; src/hands/order.test.ts 39; tests/creatures/spider-late.test.ts 133;
   src/walk/person-route-keys.test.ts 146; src/scenes/escape/gap.test.ts 52;
   tests/creatures/spider-mercy-person.test.ts 170; tests/scenes/near-held.test.ts 117; src/scenes/heart/held.test.ts
   47; tests/hands/route-hands.test.ts 46
   BUILD, NO BROWSER, OR UNKNOWN: 1 files, 0 s of listed seconds. src/scenes/escape/site-config.test.ts UNKNOWN
   OF P, MARKED BY THEIR OWN HEAD OR IMPORTS: 7 files, 2167 s. tests/hands/reading-places.test.mjs 363;
   tests/hands/desk-run.test.mjs 192; tests/hands/lost-emulator.test.mjs 141; tests/hands/disc-emulator.test.mjs 138;
   tests/hands/arrive-emulator.test.mjs 135; tests/creatures/live-page.test.mjs 365;
   tests/hands/route-emulator.test.mjs 833
   SUM: node alone 3134 s; with the build files 3134 s; with all of P 8097 s.

(a) the same: NARROW
   Rule: only the files whose own head names the layout.
   NODE ALONE: 12 files, 410 s. src/walk/pass.test.ts 44; src/scenes/escape/made.test.ts 42; src/walk/scatter.test.ts
   38; src/scenes/escape/escape.test.ts 34; src/walk/behind.test.ts 30; src/scenes/causeway/sample/fallen.test.ts 27;
   tests/creatures/spider.test.ts 26; tests/creatures/alligator-judged.test.ts 25; src/walk/boats.test.ts 25;
   src/scenes/causeway/sample/head.test.ts 20; src/scenes/escape/gap.test.ts 52; src/scenes/heart/held.test.ts 47
   BUILD, NO BROWSER, OR UNKNOWN: 0 files, 0 s of listed seconds. none
   OF P, MARKED BY THEIR OWN HEAD OR IMPORTS: 3 files, 863 s. tests/hands/reading-places.test.mjs 363;
   tests/hands/arrive-emulator.test.mjs 135; tests/creatures/live-page.test.mjs 365
   SUM: node alone 410 s; with the build files 410 s; with all of P 5373 s.

(b) A landing that touches src/walk
   Rule: every file marked walk.
   NODE ALONE: 37 files, 3107 s. src/perform/whole.test.ts 603; tests/creatures/whole-take.test.ts 276;
   tests/core/whole-take-draws.test.ts 128; tests/creatures/alligator-gives-way.test.ts 119;
   src/walk/escapelists.test.ts 93; src/walk/walk.test.ts 58; src/walk/pass.test.ts 44; src/scenes/logrun/walk.test.ts
   43; src/scenes/escape/made.test.ts 42; src/hands/arm.test.ts 42; src/walk/rings.test.ts 38;
   src/walk/scatter.test.ts 38; src/scenes/escape/escape.test.ts 34; tests/scenes/hands-on.test.ts 33;
   src/walk/behind.test.ts 30; tests/creatures/spider.test.ts 26; src/walk/loglists.test.ts 25;
   src/walk/setbacklists.test.ts 25; tests/creatures/alligator-judged.test.ts 25; src/walk/boats.test.ts 25;
   tests/creatures/world.test.ts 22; src/hands/messages.test.ts 20; src/scenes/causeway/sample/head.test.ts 20;
   src/perform/person.test.ts 179; src/walk/person.test.ts 138; src/hands/far-words.test.ts 90;
   src/scenes/escape/slow.test.ts 49; src/scenes/landing/boat-way.test.ts 47; tests/core/ending.test.ts 45;
   src/hands/order.test.ts 39; tests/creatures/spider-late.test.ts 133; src/walk/person-route-keys.test.ts 146;
   src/scenes/escape/gap.test.ts 52; tests/creatures/spider-mercy-person.test.ts 170; tests/scenes/near-held.test.ts
   117; src/scenes/heart/held.test.ts 47; tests/hands/route-hands.test.ts 46
   BUILD, NO BROWSER, OR UNKNOWN: 1 files, 0 s of listed seconds. src/scenes/escape/site-config.test.ts UNKNOWN
   OF P, MARKED BY THEIR OWN HEAD OR IMPORTS: 9 files, 2892 s. tests/hands/reading-places.test.mjs 363;
   tests/hands/desk-run.test.mjs 192; tests/hands/dropped-emulator.test.mjs 153; tests/hands/lost-emulator.test.mjs
   141; tests/hands/disc-emulator.test.mjs 138; tests/hands/arrive-emulator.test.mjs 135; tests/hands/reading.test.mjs
   572; tests/creatures/live-page.test.mjs 365; tests/hands/route-emulator.test.mjs 833
   SUM: node alone 3107 s; with the build files 3107 s; with all of P 8070 s.

(c) A landing that touches a scene's made or baked files (public/models, pipeline/blender): THE SCENES' GUARDS
   Rule: every file marked baked that lies under src/scenes or tests/scenes.
   NODE ALONE: 4 files, 123 s. src/scenes/escape/made.test.ts 42; src/scenes/escape/escape.test.ts 34;
   src/scenes/causeway/sample/fallen.test.ts 27; src/scenes/causeway/sample/head.test.ts 20
   BUILD, NO BROWSER, OR UNKNOWN: 0 files, 0 s of listed seconds. none
   OF P, MARKED BY THEIR OWN HEAD OR IMPORTS: 0 files, 0 s. none
   SUM: node alone 123 s; with the build files 123 s; with all of P 5086 s.

(c) the same: THE GUARDS OF THE HANDS' AND THE CREATURES' MADE DATA
   Rule: every other file marked baked.
   NODE ALONE: 4 files, 133 s. src/hands/arm.test.ts 42; tests/creatures/alligator-judged.test.ts 25;
   src/hands/messages.test.ts 20; tests/hands/route-hands.test.ts 46
   BUILD, NO BROWSER, OR UNKNOWN: 0 files, 0 s of listed seconds. none
   OF P, MARKED BY THEIR OWN HEAD OR IMPORTS: 2 files, 507 s. tests/hands/emulator.test.mjs 142;
   tests/creatures/live-page.test.mjs 365
   SUM: node alone 133 s; with the build files 133 s; with all of P 5096 s.
   Beside them, not marked baked: tests/core/site.test.mjs 162 (build, no browser); its head says the built site
   'carries only what the page reads', so a made file added to or taken from the site is its matter.

(d) A landing that touches src/core or src/capture
   Rule: every file marked core (it imports a module of either, or it is a page file).
   NODE ALONE: 24 files, 2536 s. src/perform/whole.test.ts 603; tests/tools/seq.test.mjs 308;
   tests/creatures/whole-take.test.ts 276; tests/core/whole-take-draws.test.ts 128; src/scenes/logrun/walk.test.ts 43;
   src/scenes/escape/made.test.ts 42; src/hands/arm.test.ts 42; src/walk/rings.test.ts 38;
   src/scenes/escape/escape.test.ts 34; src/scenes/causeway/sample/fallen.test.ts 27; tests/creatures/spider.test.ts
   26; tests/creatures/world.test.ts 22; src/hands/messages.test.ts 20; src/scenes/causeway/sample/head.test.ts 20;
   src/perform/person.test.ts 179; src/walk/person.test.ts 138; src/hands/far-words.test.ts 90;
   src/scenes/landing/boat-way.test.ts 47; tests/core/ending.test.ts 45; src/walk/person-route-keys.test.ts 146;
   src/scenes/escape/gap.test.ts 52; tests/scenes/near-held.test.ts 117; src/scenes/heart/held.test.ts 47;
   tests/hands/route-hands.test.ts 46
   BUILD, NO BROWSER, OR UNKNOWN: 2 files, 325 s of listed seconds. tests/tools/preset.test.mjs 325;
   src/scenes/escape/site-config.test.ts UNKNOWN
   OF P, MARKED BY THEIR OWN HEAD OR IMPORTS: 14 files, 4963 s. tests/core/page.test.mjs 1181;
   tests/tools/determinism.test.mjs 487; tests/hands/reading-places.test.mjs 363; tests/hands/desk-run.test.mjs 192;
   tests/hands/page.test.mjs 190; tests/hands/dropped-emulator.test.mjs 153; tests/hands/emulator.test.mjs 142;
   tests/hands/lost-emulator.test.mjs 141; tests/hands/disc-emulator.test.mjs 138;
   tests/hands/arrive-emulator.test.mjs 135; tests/hands/reading.test.mjs 572; tests/creatures/live-page.test.mjs 365;
   tests/hands/route-emulator.test.mjs 833; tests/core/hint-session-emulator.test.mjs 71
   SUM: node alone 2536 s; with the build files 2861 s; with all of P 7824 s.

Why each file is marked baked:
   - tests/hands/emulator.test.mjs: by import none; by the head's words model
   - src/scenes/escape/made.test.ts: by import glb.ts, made.ts, parts.json; by the head's words made file
   - src/hands/arm.test.ts: by import skin.json; by the head's words none
   - src/scenes/escape/escape.test.ts: by import made.ts; by the head's words none
   - src/scenes/causeway/sample/fallen.test.ts: by import checks.ts, head.ts; by the head's words bake
   - tests/creatures/alligator-judged.test.ts: by import skin.ts, body.json; by the head's words none
   - src/hands/messages.test.ts: by import built.ts; by the head's words none
   - src/scenes/causeway/sample/head.test.ts: by import checks.ts, head.ts, head-view.ts, working-frame.ts; by the
     head's words model, blender
   - tests/creatures/live-page.test.mjs: by import body.json; by the head's words model
   - tests/hands/route-hands.test.ts: by import skin.json; by the head's words none

## What the map shows

- The file that stood red on main, src/scenes/causeway/sample/head.test.ts (20 s, node alone), falls in every block:
  (a) wide and narrow, (b), (c) and (d). Any of the four rules would have named it.
- For (a) and (b) the node lists are nearly one list: 38 and 37 files, 3,134 s and 3,107 s. They differ by
  src/scenes/causeway/sample/fallen.test.ts alone (layout, not walk).
- For (c) the scenes' own guards are cheap: 4 files, 123 s, all node alone. The hands' and creatures' made data add 4
  node files, 133 s; together 8 node files, 256 s.
- For (d) the node list is 24 files, 2,536 s; preset (325 s, run needs UNKNOWN) and site-config stand beside it.
- The narrow (a) list, 12 node files and 410 s, is what the files' own heads claim; the wide list is what plays a
  world made from the layout. A change of a number in world/layout.json can move any of the wide list.
- P costs 4,963 s whichever block it joins; tests/core/page.test.mjs alone is 1,181 s of it.

## Not in this paper

The quick set (tests/QUICK-SET.txt) is not read here: a quick file may guard the same things. No rule is proposed and
no check is changed; which block a landing owes is the lead's to say.
