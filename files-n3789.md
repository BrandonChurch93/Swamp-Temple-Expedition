# The causeway's made files and sheets on the route: does each load from the built site (note n3789, point 4)

Written 5:48 PM MT, Dec 10, 2026 by hero_second_builder. Every figure is MEASURED by node. No page was run, no picture drawn or opened (a sheet is known by its first eight bytes), no paid call made, nothing published.

## The hand-in

- Branch `agent/hero-play`, head `31c6832eb7197497ef04e4de00fced9ab9c931ad`: main `248266072` (batch 26, which holds the first case) merged in, and one commit `f5340a5ca` with ONE new file, `tests/scenes/hero-files.test.ts`. No source changed.
- What a walker gains: nothing new to see. The gain is a standing case that goes red when a file the route asks for from the causeway's folder is not at its address, does not read, or names a sheet that is not there.
- Raw logs beside this paper (WHO, HEAD, COMMAND, RC each), all on the head above, each alone: `files-n3789/build.log` (RC 0), `files-n3789/files.log` (4 of 4, RC 0, run with HERO_SITE=dist on the site that build wrote), `files-n3789/waters.log` (10 of 10, RC 0), `files-n3789/tsc.log` (RC 0).
- One line each: `files-n3789/lines-dist.txt` (the built site, 121 lines) and `files-n3789/lines-public.txt` (the public folder, 121 lines).

## What is mine on the route

The folder `public/models/causeway/`: 121 files on main (61 models, 59 height sheets, 1 table). The scenes of two units ask for them: the causeway (every state of the route) and the crossing (the two fallen heads before the steps and the mound under one). The boardwalk sheet `e10deab62` is held and not on main, so the route asks for nothing of it.

## What was measured

For every unit and every state the route stands in, every model the scene draws from that folder, at each of the three tiers and as drawn:

| Asked | Count | From the built site (`dist`) | Stops |
| --- | --- | --- | --- |
| model files | 61 | each lies at the address the scene's path gives; each reads as a model; 61 are packed by the build and unpack; none asks for a file outside itself | 0 |
| the unit's table (`models/causeway/models.json`) | 1 | lies at its address, reads as JSON | 0 |
| sheets the table names for a material of a drawn model | 59 | each lies beside the table, a PNG by its first bytes | 0 |

So all 121 files of the folder are asked for on the route, and all 121 load from the built site by the path the scene asks. No address is a 404.

The case was also run once against an empty folder with only an index.html in it: it went red with 61 lines "no file at the address (a 404)". So it does see a missing file.

## What this does not say

- UNKNOWN: whether the live address serves the same folder as this build. I did not read the live address and publish nothing.
- UNKNOWN: whether the page's own loader decodes each model and each sheet on a real graphics card. Node reads the container, unpacks the geometry and checks the first bytes of a sheet; it does not decode a picture.
- The case reads the public folder always, and the built site only where HERO_SITE names one. Without that word it does not build and does not prove the site; `tests/core/site.test.mjs` on main is the case that sets every file of the site against the public folder.
