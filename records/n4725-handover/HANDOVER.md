# Handover of the Heart's models to /root/heart_shape_builder (the deputy's note n4725)

far (the agent scenes_far_builder), Dec 12, 2026. The five parts as mailed to the deputy, each fact marked READ, MEASURED or FROM MEMORY. Nothing here is approved or finished. The scratch tools named in part 2 lie in tools/ beside this file.

## Part 1 of 5

Handover, part 1 of 5: how the Heart's models are made. READ in the bake tree and its logs unless marked.  
Two scripts, both only on agent/scenes-far-bake (they import bpy), run in that tree with Blender 4.5.17 LTS, Linux x64:  
A. blender -b --python pipeline/blender/heart/stone.py -- --out <folder>  
stone.py (1,279 B) runs the hall's script pipeline/blender/roots/build.py (474,270 B) with pipeline/blender/heart/stone-shapes.json (150,309 B). One run makes the whole unit, never one part: MEASURED 38 s, 88 files, 35 MB: 43 .glb with models.json, and the same 44 under rough/ (the smaller set). They land in public/models/heart/stone/: steps 1-6, passage, paving, wall runs 1-15, two piers, altar, stepping slabs, three fallen carved pieces, trunk, root flare, five root files, wall moss, ferns, orchids. Fallen leaves and twigs are no file: the material leaf-litter inside paving, landing and slabs.  
B. blender -b --python pipeline/blender/heart/build.py -- --out <folder>  
(32,852 B, shapes.json 5,022 B): the crown (3,424,260 B) and the low boughs (2,683,692 B) with models.json, to public/models/heart/. Unchanged since Dec 5.  
Each models.json is the table: part, file, materials, triangles, bytes, sha256. No bake writes into the tree: files are copied from the out folder, sums read after the copy.  
The register and what is on main: in part 2.  


## Part 2 of 5

Handover, part 2 of 5: where it lies. Heads MEASURED.  
On GitHub:  
- scripts: agent/scenes-far-bake cb507b4de7fae7abc77893009a08ec2e3f6420b3. Its top commit, the murals' half-done take 62, is in roots/build.py; the heart's last bake (t76e) ran with it. stone-shapes.json there holds the leaves' count and the trunk's tone, both not on main.  
- baked files on main: public/models/heart at 1b9ffa497 (91 files, 43,931,427 B), my last fetch. Main now reads 8f77a8ff6: not fetched, UNKNOWN.  
- not on main: agent/scenes-far-heart-leafcolour 37849cd2960a688b6fc78d03161db05253a872f7 (paving, landing, slabs); agent/scenes-far-heart-trunk 08ad19ae630a365f5af32f518e4ff67230044916 (trunk, root flare).  
- register: src/scenes/heart/parts.json, 46 rows (44 name branch, commit, script); npm run parts writes parts/PARTS.json; then npm run parts -- --check.  
- my scratch tools, for reading: agent/scenes-far-report d24b6e555d365bd2aed7dfddd74b75fb83023468, records/n4725-handover/tools.  
NOT on GitHub, on my machine alone: Blender (/home/user/tools-far); the trial bakes /dev/shm/far-n4284 (885 MB, t71 to t76e) and far-n4291 (489 MB); stills and figures under out/work/trunk and out/work/leaves.  
Said plainly: stone-shapes.json was written again 12 minutes after t76e (sum 6520e629 baked, 6d3770b3 committed; notes only, FROM MEMORY). That a bake of the head gives the handed-in bytes is not MEASURED.  


## Part 3 of 5

Handover, part 3 of 5: knobs. READ in heart/stone-shapes.json at cb507b4de; each knob has a Note with its take.  
SHEETS: none. Both models.json have maps {}. A surface is code (src/world/surfaces.ts) from the row of the material's name in config/look.json, surfaces.byName, steered at each point by the file's colour (red moss, green wet, blue shut or dark) and its UV (tileM). So finish is half bake (masks, relief), half the look's row. Rows shared, MEASURED over the models' tables: wet-wall-block-stone (roots, flooded, sideroom, escape); ripple-ring-carved-stone (roots); leaf-litter (gate, roots; the heart reads heart-leaf-litter); fern, vine-leaf, cut-vine-wood, hanging-root-curtain (gate, others). The heart's alone: bark-of-the-heart-tree, cracked-grey-root-bark, orchid.  
TREE: sides 224, ribs 9, barkRibs 18, trunkStepM 0.3 (fine 0.1, finest 0.04); tree.fine (plates, furrows); moss01; hollow (tone01, shut01, skinAbove).  
ROOTS: tree.roots (thick, thin, fork, buttress, grip, gnarl01); claspRoots; wallGrowth.roots.  
STONE: stone.faces, 19 rows matched by name: wall runs 5-11 with rings (rows 1-7), run 15 and the passage walls with flutes, paving (10), stepping slabs (11), altar (12), fallen pieces (13, 14), fluted pier (16), pier with roots (17). Under them stone.wall, stone.floor, stone.masks (wet, moss, stains), stone.wallRings.  
TIERS: film; rough (cellM 0.8, treeNoBark).  


## Part 4 of 5

Handover, part 4 of 5: what is fragile. READ in the tests.  
CHECKS: src/scenes/heart/stone.test.ts: every row's file with the table's bytes and sha256, under 10 MB, only surfaces the look holds; every file inside its own thing's box of the layout; drawn once at every state; the smaller set the same names and no heavier; the wall's rings worn (runs 5-11); on the branches the bark's plates, the hollow, the leaves' count. crown.test.ts: openings for the light clear of leaves, no bough under the eye. roots.test.ts (slow): the idol seen past its roots (0.8 of the near side, 0.98 head, 0.85 chest). escape/made.test.ts reads the heart's tables too. npm run parts -- --check pins every sum in the register.  
COST: budgets.rough 200,000 triangles, 100 draw calls; the heart's smaller set stands at 178,964 (MEASURED), the full set 558,840 on main, 593,400 with the trunk. The trunk's file is 4.2 MB of 10.  
BROKE BEFORE, FROM MEMORY: a second bake can write other bytes of the same length, so lay only the files meant and read sums after the copy (lay.py); roundTangents holds the trunk's bytes still. The hall's build.py is shared with the hall of roots: a change for one unit can move the other's bytes. Trunk and root flare are two files of one skin: lay both or a seam shows. Every merge of main meets in stone.test.ts and parts/PARTS.json. A site build peaks 161 MB over its start.  


## Part 5 of 5

Handover, part 5 of 5: what I would do first. My judgement, FROM MEMORY of the trials; nothing here is measured anew.  
1. Before any shape: fetch main (8f77a8ff6), bake the bake branch's head once to the memory disk (38 s, 35 MB) and compare sums with main and my two branches: it shows which files a bake moves, and settles the point left open in part 2.  
2. What fills the frame: measure it, do not guess. In the view heart.test draw with each part hidden in turn and compare by code beside S12, to name which part's share is off. My candidates: the trunk's girth and flare with the roots over the altar (tree.flare, tree.roots thick and buttress), then the wall behind the tree (faces rows 1-7), then crown and low boughs (the other script, build.py).  
3. Then one knob, one bake, lay only that part's files (lay.py as a pattern), one unmarked pair beside S12, both patch numbers by npm run measure.  
4. Surface finish: part the bake's share from the look's. The bake owns relief and the three masks (red moss, green wet, blue shut); colour, gloss and light are the look's rows. My tone pass pushed tone through the blue mask and still left 13 of 35 squares darker: ask the look builder for the row before bending a mask.  
5. Finish, first places: the bark's plates and moss (tree.fine), the paving's joints and wear (faces row 10), the wall's worn rings; judge at the film size, 2720 by 1530, since the preview hid leaf and bark detail from me.  
Room: a site build peaks 161 MB over its start; my work disk has 530.  

