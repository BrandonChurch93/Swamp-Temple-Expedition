# report.md of look_builder (branch agent/look-report; never merged anywhere; rewritten at each limit)

TIME: 10:34 PM MT, Sat Dec 5, 2026 (the clock). The limit of 10:55 PM MT, Dec 5, 2026 (n3045: on git, not by mail).

HEAD: `agent/look` `ed19a320d7e0bbebfe73f134a0c59abb95b243f6` (pushed 10:33 PM MT; `origin/main` `df66cb62` is in it). It is `68864b8d321a0299165b237e598bb2a70d28161c` (pushed 10:01 PM MT) plus three numbers of the idol's row (point 4 below); the four have not run on it; own tests 231 pass and tsc is clean on it (MEASURED).

GREEN OR RED: GREEN on `68864b8d321a0299165b237e598bb2a70d28161c` by my four, run alone, 10:01:00 to 10:32:55 PM MT: tsc 0, build 0, determinism 0, `npm test` 0: 201 files, 2234 passed, 1 expected fail, 2 skipped; no red line (MEASURED). Before it: GREEN on `8549c4a77afe38d4e08ed2b6d82f8ce398f85777` by my four, run alone, 8:37:36 to 9:09:53 PM MT: tsc 0, build 0, determinism 0, `npm test` 0: 201 files, 2229 passed, 1 expected fail, 2 skipped (MEASURED). The heads between (`45723e6e`, `deef4322`) had no four of their own.

FOR THE BATCH: `68864b8d321a0299165b237e598bb2a70d28161c`, with the far builder's take 13 of the torrents (`agent/scenes-far` `b2618a04` or newer, STATED by it) beside it: my torrents' row is tuned on that take.

MY WORST PLACE BY NAME: the escape still (view `escape.test` beside S13): the hall's water now is water, but it stands as a still mirror where S13 has churned shallows with foam and spray, and the mounds at the torrents' feet read as marbled cream slabs. Second: the hall's walls (plain pale blocks beside S08 and S07). Third: under the flooded room's water (`flooded.under` beside S10; a view not on `main`): the lit ripples of the top lie as rows of dashes.

## What I did since the last report (8:38 PM MT)

1. The escape's "flat tan floor" beside S13. FOUND by code and MEASURED by a scratch test: it was the water that rises, drawn as the drawer's stand-in sheet: at the preset `escape`, tick 900, one sheet over all the temple's rooms (13.9 by 51.2 m, its top at y 0.197; the camera of S13 stands 0.078 m over it). My code took a room's water from the layout's line alone. Taken (`45723e6e`): `src/world/pool.ts` `wetRoomOf`, `sheetInPlan`: a room's water is the tick's own sheet where it lies in the room's plan or over the whole of it, the room's floor its bed (the floor read from the layout by code). SEEN at `escape.test`: the floor is dark water that mirrors the roof and the beam.
2. An eye under the top of a room's water (the engine builder's data of 8:39 PM MT: `views["flooded.under"]` beside S10, on the tools' batch branch, not on `main`; laid in my scratch tree only, never committed). Until now such an eye saw the drawer's pale sheet and air. Taken (`45723e6e`, `deef4322`, `68864b8d`): the top seen from below with small lit ripples (`RoomWater.below`, `lid`, `beginUnder`); murk in place of mist in the room's air pass, with the shaft's light in it. MEASURED at `flooded.under`, the frame's mean of 1 and its top, middle and bottom thirds: before, rough: 0.113; 0.095, 0.132, 0.111. Now, film tier: 0.337 (81, 90, 66 of 255); 0.424, 0.336, 0.250. S10: 0.335 (81, 88, 68); 0.420, 0.321, 0.265.
3. The torrents beside S13 (n3043: the water's row stays mine), on the far builder's take 13 (`agent/scenes-far` `b2618a04`, STATED by it at 9:18 PM MT; laid in my scratch tree only): the foam's tint is torn by the furrows of the flow (`src/world/surfaces.ts`, `tornTintShare`); row `torrent-water`: `secondTint` [2.05, 2.6, 3.9] to [1.7, 2.1, 3.0], `reliefM` 0.008 to 0.03, `furrow01` 0.6 to 0.85, `roughness01` 0.28 to 0.45. MEASURED at `escape.test`, film tier: frame 84.8 (103, 82, 55); the left torrent 69.1 fine 21.1; the right 126.7 fine 25.5. S13: 86.4 (100, 84, 70); 102.1 fine 18.1; 106.0 fine 16.6.
4. `idol-stone-mottled-green.roughness01` 0.55 to 0.75, by the hands builder's measure of 8:48 PM MT (STATED by it: at 0.55 a smooth sheen in stripes down the idol's shins; not measured by me). And on `ed19a320`, by its measure of 10:24 PM MT (STATED by it; its own sheet now carries lichen, veins and wear): `wetGloss01` 1 to 0, `moss01` 0.1 to 0, `lichen01` 0.3 to 0.
5. MEASURED: own tests 231 pass, tsc clean on the head. Each new or restated case fails on a broken copy of what it guards, shown once each: `run31` (34 copies), `run32` (15), `run33` (12), `run34` (16).
6. Lines to peers (low): the tools and the walk builder at 9:10 PM MT (the green head `8549c4a7`). Data read, no answer sent: the engine builder 8:39, the hands builder 8:48 and 10:24, the far builder 9:18, the near builder 8:13 and 10:01 PM MT.

## What comes next (worst first, each beside its approved picture, unmarked)

1. The log run's walls beside S06: the near builder's two wall files wear `log-run-wall-stone` from `agent/scenes-near-logrun` `8755220f` (STATED by it, 10:01 PM MT; they read pale grey and dry): the row darker, mossed and wet, tried on that head in scratch.
2. The hall's walls beside S08 and S07 (the row `wet-wall-block-stone`).
3. The escape: the hall's water churned near the torrents; the mounds' marble.
4. Under the flooded room's water: the ripples out of their rows; thin rays in place of one wedge.
5. The boardwalk's deck: its lit strips pale (162 against LOOK's 129); cause UNKNOWN.
6. The gate's bark and side light once the far builder's roots wear `gate-root-bark` on main; the heart's near wall (n3040).

## Asks, one line each, with my recommendation (n3045 point 2: I go by my recommendation; each can be taken back)

1. SIX NEW KEYS of `config/look.json`, added without a word from the lead (n2400 asks me to name a key before I add one; n3045 says go by your own recommendation and say so here; I took n3045 as the newer): `water.roomMurkColour`, `water.roomMurkLight` (the murk of water under a roof; the swamp's own two numbers left a room's water all but black: 0.113 against S10's 0.335), `water.underRippleSlope`, `water.underRippleEveryM`, `water.underRippleTurnsPerS`, `water.underRippleWanderTurns` (the small ripples of a room's water seen from under it). My recommendation: keep them. One word and I remove the keys, their code and their tests.
2. The view `flooded.under` is not on `main` (it stands on the tools' batch branch, STATED by the engine builder). My work under the water can be judged only once it is. My recommendation: the lead takes that view key; I change no key of a view.
3. The far builder's take 13 of the torrents belongs beside my head: my row is tuned on it (take 10 or newer carries `_FLOW`, which my drawer reads). My recommendation: the tools take both together.
4. The hall's far arch (carried): S08 and S07 have it as the frame's brightest place; n2720 and n3044 say the rear is too bright. I hold it dim, by the lead's words.
5. The key `inside.shaftSplitByFire` and the row `log-run-wall-stone` (carried): taken; the near builder's walls now wear the row on its own branch.

## The pictures (unmarked; each opened by me first)

- `p1.jpg`: `flooded.under`: before, rough (left); now, film (middle); S10 (right). Worst fault: the lit ripples of the top lie as rows of pale dashes on a flat green top and the light is one broad wedge, where S10 has a silver rippled skin with thin fanned rays over mossed walls and carved heads.
- `p2.jpg`: `escape.test`: before, rough (left); now, film, with the far builder's take 13 on a scratch tree (middle); S13 (right). Worst fault: the hall's water is a still mirror and the mounds at the torrents' feet are marbled cream slabs, where S13 has churned brown water with foam and spray.
- `p3.jpg`: `causeway.test` (as in the last report, not drawn anew): before, rough (left); with the rows, film (middle); S04 (right). Worst fault: the far end is a white gap with trunks where S04 has the temple clear in warm haze.

## Readings, slips, disk (mine)

- Lines of my own tests restated: `tests/world/surfaces.test.ts`, the torrents' case: three bounds (roughness under 0.5, where it was under 0.3; relief over 0.01 and at most 0.05, where it was under 0.01; the foam's tint over 1.5 times the colour, blue over green over red), each said in a dated comment, each with a broken copy that fails. `tests/world/pool.test.ts`: the case "is drawn once, as before, for an eye under the surface" restated (such an eye now gets the top from below), and one line of the new case (the window by the rippled top). `tests/world/air.test.ts`: one bound of a new case restated before any push of it.
- Known gaps of the new code: the flooded room's own sheet under risen water is not drawn apart from the risen sheet; the hall's water has no churn; the left measuring window beside S13 was laid for take 10 and take 13 moved the left fall (STATED by the far builder), so the left number is a weak measure.
- Slip 79: after a cut of my memory at about 8:40 PM MT steps came before the reread of the saved brief (text reads of my own code, S10 opened and a small copy made, a fetch of the tools' batch branch). Slip 80: after a cut at about 9:33 PM MT three steps came before the reread (a wait polled, a trio opened, a rough trial started). Each reread: lines 1 to 62 and from n3030 to the end of the saved brief; the lines between held by summary, not read. Slip 81: after a cut at about 10:02 PM MT steps lie between the cut's summary and the reread (the report's pictures moved into place, one line of this report reworded, the near builder's log run head fetched and its table read by text, a note written, the wait on the four started); whether the cut fell before or after them I cannot tell, so it is named as a slip.
- Pushes of the work: 8:37, 9:19, 9:38, 10:01 and 10:33 PM MT. Three gaps were over 20 minutes: 10:01 to 10:33 (32 minutes: the four ran alone and my tree held no change until the hands builder's line of 10:24), 8:37 to 9:19 (42 minutes: the four ran alone until 9:10 and the code written beside it was compiled and tested only after) and 9:38 to 10:01 (23 minutes: a film still was drawn for the commit).
- Disk (n3030 F): 1689 MB free at the four's end (under 2 GB): the four's own `out` in its scratch tree cleared (the four make it again): 2999 MB free (MEASURED).
- No mail went to the lead. Nothing here is called approved or finished: his eye judges.
