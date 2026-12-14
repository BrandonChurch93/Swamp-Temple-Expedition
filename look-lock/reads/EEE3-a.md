# EEE3 (a): the look builder's reading of four commits of agent/escape-water, and of 3bfde4992

Written 7:04 PM MT, Dec 13, 2026 by the look builder, the owner of src/world/ (STATED by its standing brief). Asked by the helper's note n4884 (the lead's ruling EEE3, point (a)) and, for the fifth, told by the second hands builder in its mail of 6:56 PM (which names the helper's note n4858 and the lead's ruling TT3; STATED by that mail).

How read: each commit as GitHub gives it by `gh api repos/BrandonChurch93/Swamp-Temple-Expedition/commits/<sha>`, every patch of a file under src/world/ read (lines over 900 letters cut at 900), the added tests by the names of their cases only, the other files by their names and counts. No fetch, no check-out, no run: NOTHING HERE IS MEASURED BY A DRAW OR A TEST RUN OF MINE. The shader names a patch leans on were looked up in src/world/surfaces.ts at main bd5306b05 (its lines given). Clashes between the commits and with the joined head are the helper's check (b), not judged here.

A yes here is a yes to the lines under src/world/ as read, on the commit's own line, before any landing. It is no word on the drawing: I have seen no frame of any of them.

| Commit | Files of mine | Yes or no | With its keys left out, can another row's drawing change? |
| --- | --- | --- | --- |
| ee3d8abdd (parent f729370aa) | look.ts +25 -1, surfaces.ts +74 | YES | No, by reading |
| c3be97b62 (parent cd433e350) | surfaces.ts +72, outside.ts +3 | YES | No, by reading; but the commit itself moves numbers of the torrents' row and both torrent files, so the escape's views change by intent |
| 5d9ef161c (parent ee3d8abdd) | flying.ts +74, look.ts +16 -1 | YES | No, by reading |
| 33be36fa3 (parent d02ac1195) | flying.ts +69, look.ts +19 | YES | No, by reading |
| 3bfde4992 (parent e08179883) | look.ts +50, surfaces.ts +171 | YES | No, by reading |

## ee3d8abdd, torn water by four keys

- look.ts: `withTear` hands back the very numbers of a row that holds none of tear01, tearM, tearOverM, tearFoam01; some and not all is a loud failure. One standing line is changed, the one that makes `byName` (it wraps `withGlowCore` in `withTear`).
- surfaces.ts: `layTear` is called only where the grain is 'flow' and `tearOf` is not null (the row holds the keys, tear01 over 0). Every other surface gets no line, uniform or define. Reason for the yes.
- Checked at main: the lines read `sfP` (line 760), `sfWide` (806), `vLookFlow` (663, under LOOK_FLOW), `uSfSecondTint` (695), `uSfColour` (671), `sfFbm` (727), and stand before the line at 908; all are in reach there.
- Remarks, none a no: the gaps are cut in the colour pass only, so a torn sheet's shadow stays whole; the cut has no time in it, so the gaps stand still on the sheet.

## c3be97b62, how torn a point is, by the maker (_TORN)

- surfaces.ts: `layTornShare` goes back at once for a material without the define LOOK_TORN, so a surface that is not torn takes nothing whatever its mesh carries. Reason for the yes.
- outside.ts: one import line and one statement in the dresser, after a mesh's materials are set; no standing line moved.
- A loud failure by design: one torn material worn by a mesh with `_torn` and by one without throws when the model is dressed. The dresser's materials are one for each of a file's own materials and its flags (outside.ts, line 1308 at main), so this can only strike inside one file. STATED by the models' lists at main: only the escape's made files name torrent-water.
- In config/look.json (mine): 4 lines changed, all in the row torrent-water: tearM [0.08, 0.3] becomes [1.3, 0.045], and three notes are reworded. No other row is touched.
- A gap, named: this commit's base already holds tear01 0.8 and puffSoft01 1.0 in that row; main bd5306b05 holds no tear or puff key in any row. So the lines of config/look.json that set the keys stand in commits of that line that are not among the four. I have not read them.
- Not mine and not read: the two torrent files, both lists of models, the maker's script and its notes.

## 5d9ef161c, round soft particles

- A row without puffSoft01: `flyingRoundOf` is null and the plain material of before is worn, the same program. No row holds the key in this commit. Reason for the yes.
- Remarks: the corner is read from gl_VertexID, which needs WebGL 2 (the stills' records at main say WebGL 2.0) and the drawer's six corners in one order (src/core, not mine; its added case holds the order). `layRound` sets onBeforeCompile and the program's key outright: right today, since `make` gives a bare material (flying.ts, line 105 at main); if `make` ever lays lines of its own, `layRound` must call them first.

## 33be36fa3, mist

- No shader line. A row without puffMistM and puffMist01: `mistOf` is null and the mesh keeps the row's own material. Reason for the yes.
- Cost with the keys left out: `wear` reads the list of things once more each call (sizesDrawnOf). Small; not measured.
- The thinner materials are kept one for a surface and a share for the life of the page; the sizes of sources are few.

## 3bfde4992, the lantern's glass and flame (the second hands builder)

- Additions only in my two files; in config/look.json the keys stand in hands-lantern-glass and hands-lantern-flame alone (two standing lines changed by a comma each).
- `layGlowEdge` and `layLampGlass` are laid only where a row holds their keys. Reason for the yes.
- It leans on names of my shader (`uSfOn`, `uLookPlain`, `sfNoise`, `sfFbm`, `vLookOwn`): its own test must go red if I rename one.
- It adds at the same two places of surfaces.ts as ee3d8abdd (after the glowCore lines of surfaceMaterial, and after layGlowCore): by reading, a clash of text between the two is likely; both blocks can stand, in either order. The clash check is the helper's.

## The added tests, by the names of their cases (not run by me)

No standing test line is removed in any of the five (GitHub's counts: 0 lines removed in every test file). The case of each that speaks to point (c), every other row as before with the keys left out:

- ee3d8abdd, tests/world/torn-water.test.ts (4 cases): "draws a surface without the keys as before the keys stood: every surface of the look file, by every way its grain is found, letter for letter".
- c3be97b62, the same file (7 cases added): "draws a mesh without the number byte for byte as before the name stood: every surface of the look file, by every way its grain is found, torn or not".
- 5d9ef161c, tests/world/flying-round.test.ts (4 cases): "draws what flies in a surface without the key as before the key stood".
- 33be36fa3, the same file (5 cases added): "leaves the program of a row without the keys as it was, word for word, at every size of source".
- 3bfde4992, tests/world/lamp-glass.test.ts (13 cases): "without the keys every surface is drawn by the lines of before: no line, no uniform, no define and no word of them".

These compare the shader's text, not a drawn frame; hence ask 2 below.

## What I ask before any of the five lands

1. The diff of the laid files to me, as ruled.
2. On the head that holds them, with every new key left out of every row but the ones named: one preview still of boardwalk.look at its own state. Its sum at main bd5306b05 is da4048e02c3cff5610e6c70ab419bcfe2afe022987e0373edf23efba6eae9277 (agent/look-light-report, look-lock/shafts/alone/record.json; MEASURED). The same sum shows that view unmoved. I can draw it (about 150 s).
3. tests/world/surfaces, index, look, glow-core, torn-water, flying-round, lamp-glass run one file at a time on that head, with tsc.

---

# Added 7:17 PM MT, Dec 13, 2026: the joined head, the look-file commit, the scratch still, and (d)

Asked by the helper's notes n4895 (the lead's ruling HHH) and n4898 (III1). The head: agent/deputy-joined-g177 d88115dc7a7873ac0f8f59498a18d111f8e22ae0, read by `gh api .../compare/bd5306b05...d88115dc7` (1 commit ahead of main, 0 behind, ten files). No fetch.

## What the joined head holds of the two commits (MEASURED by comparing the added lines of the patches)

| File | The commit adds | The joined head adds | Lines of the commit not in the joined head |
| --- | --- | --- | --- |
| src/world/surfaces.ts (ee3d8abdd) | 74 | 74 | 0 |
| tests/world/torn-water.test.ts (ee3d8abdd) | 174 | 174 | 0 |
| src/world/look.ts (ee3d8abdd) | 25 | 113 | 1: the line that makes `byName`, which 5d9ef161c replaces with its own |
| src/world/flying.ts (5d9ef161c) | 74 | 74 | 0 |
| tests/world/flying-round.test.ts (5d9ef161c) | 175 | 175 | 0 |
| src/world/look.ts (5d9ef161c) | 16 | 113 | 0 |

The other added lines of look.ts on that head are the light line's (the risen air), as the helper names them.

## The look file on the joined head against main (MEASURED by code, key by key)

- Added: inside.risenAirByArea (the light line's).
- The row torrent-water: tear01 0.5, tearM [1.6, 0.05], tearOverM 1.0, tearFoam01 0.7, puffSoft01 1.0 added; colour, darkColour, furrow01, grainM, reliefM, roughness01, secondTint changed.
- water.risen: foamCover01, foamPatchM, foamSoft01, rippleSlope, seeIntoM, sightOverM changed.
- 18 notes. Nothing else. torrent-water is the only row of that file that holds a tear or puff key.

## 6f0f087bf (parent 27ab8fb16; config/look.json alone, +33 -23): the five numbers. YES, by reading

- The five keys stand in torrent-water alone, each with its note: tear01 0.5, tearM [1.6, 0.05], tearOverM 1.0, tearFoam01 0.7, puffSoft01 1.0. The four of the tear stand together, as look.ts asks; each is inside the range look.ts allows.
- The same commit moves numbers of the hall's row of inside.risenAirByArea (the light line's own; not judged here).
- Not a yes to how the torrents look: I have drawn no frame of the escape.

## The scratch still (the helper's n4895, point 2): EQUAL

- How: a second tree costs 1,570 MB (the tracked files at main) and the work disk had 937 MB, so the scratch tree was my own working tree: main bd5306b05 checked out with no branch, the ten files laid over it as plain files from GitHub's blobs (each blob's sum checked), one build, one draw. Nothing committed. After: the seven changed files written back from main, the three new tests moved to out/work/looklock/peer/joined/laid-tests/, the tree back on agent/look-boardwalk-jj2 d0f869e30 and clean.
- The draw: boardwalk.look, preview, 1280 by 720, tick 479: sha256 da4048e02c3cff5610e6c70ab419bcfe2afe022987e0373edf23efba6eae9277, 1,506,160 bytes. Main's frame (look-lock/shafts/alone/record.json): the same sum; `cmp` of the two files: 0 bytes differ. Record: look-lock/reads/joined-scratch-record.json. 151.1 s.
- On the same laid tree: `npx tsc --noEmit -p .` rc 0, 0 lines. Tests, one file at a time, by their logs: torn-water 4 passed, flying-round 4, risen-air 11, look 8, surfaces 71, index 37, glow-core 10; no failure in any log. The shell was cut off before it printed each rc, so the rc of the seven is not on record.
- The driver got a switch for this (`--scratch`, a list of laid paths and blobs; it refuses a tree that differs from its head by any other path or blob). Without the switch it refuses a tree that is not clean, as before.
- Free space: work 937 MB before, 932 MB the lowest read; memory 2,965 and 2,964 MB.

## (d): what I can give, and the cost

1. A line by code: GIVEN, 0 minutes more. On the joined head the lines of the tear are laid at one place, surfaces.ts lines 1829 and 1830: `const tear = grain === 'flow' ? tearOf(look, name) : null; if (tear !== null) layTear(material, tear);`; the round particle at one place, flying.ts lines 189 and 190: `const round = flyingRoundOf(surface, this.look); if (round !== null) layRound(material, round);`. Both are null for a row without the keys; look.ts hands such a row back as it was (lines 782 and 794). The one row that holds a key is torrent-water, and that name stands only in the escape's two lists of made models and in the escape's torrents of config/showcase.json (line 931).
2. The named tests: GIVEN, 0 minutes more; run on the laid tree as above. tests/world/torn-water.test.ts, "draws a surface without the keys as before the keys stood: every surface of the look file, by every way its grain is found, letter for letter"; tests/world/flying-round.test.ts, "draws what flies in a surface without the key as before the key stood". They compare the program's text for every row of the look file; they draw no frame.
3. Sums per view: NOT given. The config has 23 judged views, 21 not the escape's. One preview frame costs 75 to 150 s, on two heads (I hold main's sum for boardwalk.look alone): about 70 minutes, ESTIMATE, one draw job, about 65 MB.

The limit of 1 and 2, named: they speak for the two commits' own lines. The joined head also changes water.risen and inside.risenAirByArea (the light line's): whether those reach a view other than the escape's is not shown by 1 or 2; only sums per view, or a line by code from the light line's builder, would show it.

## The torrents' row (n4895, point 3): my pick

For the joined head, the joined head's own numbers (6f0f087bf). c3be97b62's numbers were set for torrent files that carry `_torn` and for code that reads it and the mist keys; none of the three is in the joined head, so 0.8 there would be torn by the way down the fall alone, a drawing nobody has made or read. c3be97b62's row comes only together with its code and its two model files. This pick is by what belongs together, not by eye: I have seen no frame of either.
