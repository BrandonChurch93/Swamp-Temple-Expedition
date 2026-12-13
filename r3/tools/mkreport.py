import subprocess, os
out='/home/user/prep/report-wt/r3'
R='/home/user/workspace/Swamp-Temple-Expedition'
sh=lambda c: subprocess.check_output(c,shell=True,cwd=R).decode().strip()
now=sh("TZ=America/Boise date '+%-l:%M %p MT, %b %-d, %Y'")
head=sh('git rev-parse HEAD'); 
counts=open(out+'/counts-final.txt').read().strip(); cost=open(out+'/cost-final.txt').read().strip()
tests=open('/tmp/tests.final.log').read().strip()
open(out+'/tests-final.txt','w').write('Raw ends, one file at a time (npx vitest run <one file>), at 4b5671af; the first line is the type check (npx tsc --noEmit -p .).\n'+tests+'\n')
log=sh('git log --format="%h %s" 8f77a8ff..HEAD')
stat=sh('git diff 8f77a8ff --numstat')
t=f'''# The Causeway's water: round 3, the paper

Written {now} by the causeway water builder. Every claim is tagged MEASURED (I ran it and saw the result), STATED (someone told me) or UNKNOWN. Nothing here is called complete: only Brandon's word finishes a unit. I do not score my own unit.

**Bends that wait for the lead's ruling (named first, as the rule asks):**
1. `config/look.json` gains one row, `causeway-running-water` (a shared file; the deputy's yes n4734, as a try). No other row is touched. No test was changed to admit it.
2. `weirs()` in `src/scenes/causeway/draw.ts` also hands in the 20 lengths of stone that close the water and the 2 made files of running water, so `causeway.test.ts` line 38 holds them with the weirs.
3. The running water is drawn as pieces of the flight walls' parts (`falls.json`, `of`), because `causeway.test.ts` holds the causeway's models to the parts it knows; a part of the water's own is the lead's to rule. `src/scenes/causeway/parts.json` gained 2 rows and `parts/PARTS.json` is as `npm run parts` writes it.
4. The two made files are written by a script in the unit's own folder (`src/scenes/causeway/falls/make_falls.py`), not under `pipeline/`.
5. `causeway.test.ts` line 47 is changed in what it proves (below); it waits.

## Heads

- Quality branch `agent/causeway-water-quality`: `{head}` (MEASURED, pushed), cut from main `8f77a8ff`. The round stays on that base (STATED, n4759).
- Front wall alone, not part of this hand-in: `agent/causeway-front-wall` `7437d27a`.

## What round 3 set out to do (STATED, the lead's mail 51 point 3 and mail 65 point 3)

Water over each riser as S04 has it; the raised water closed at sides and back, or proved unseen; nothing left hanging undrawn; line 47 old and new with what each proves; the cost against its limit. Then: the weightiest separation first, which is the water reading as water (clear white sheets, foam at each foot, wet treads).

## What was built

- The raised water's sides and back: 20 lengths of the flight walls' own stone under the water's top (`pond.json`, `rim`), with the two weirs at the front. MEASURED by `weir.test.ts`: stone stands along the whole of each side and across the back.
- Running water as two made files (one a side): a film on each tread, sheets over each lip that part into strands, foam where they land, and a fall beside the flight on each side down to the site's water.
- A surface of its own in the look, see-through, so the stone shows between and through the strands.

## What I saw, plainly (MEASURED by my eye at causeway.test, preview, beside S04)

- The first two tries of this round did not read as water: threads read as wax drips, sheets on the shared `torrent-water` as cream paper. Cause: that surface is opaque brown water dressed for another place.
- With the new row the water over the risers reads as pale see-through strands with dark stone between, and the treads read wet. That is a gain I can see.
- Still short of S04: the strands hang straight and even, like icicles, where S04's are torn and sparkle; the foam at each foot is faint; the film on the treads is flat and even, where S04's treads shine in patches; the top edge of the paving has no wet.
- From the crossing the wet treads show as pale bands across the flight. That changes a neighbour's view and is the lead's to rule.
- The back of the raised water seen from the forecourt, and its side seen from the deck: see the standing-place stills. In two of them the disc the walker carries covers the lower part of the frame; I have no take without it.

## Tests (MEASURED)

Type check exit 0. 35 files, each run alone, all green; raw ends in `tests-final.txt`. Two were red on the way and were mended in what is tested, never in a test: `weir.test.ts` (the film began at x 0, so a file did not lie on its own side of the middle) and `tests/world/look.test.ts` (the new row's notes did not use the look's own words). `npm test`, `npm run gate`, page tests, sound tests and `npm run budget` were not run (STATED rule).

## causeway.test.ts against main: +13, -3

- Line 17, old: `import {{ builtVines }} from './draw.ts';` New: `import {{ builtVines, weirs }} from './draw.ts';`
- Line 38, old: `    expect(models).toEqual([...vines, ...heads]);` New: `    expect(models).toEqual([...vines, ...heads, ...weirs(sources)]);`
- Line 47, old: `    expect(list.filter((thing) => thing.is !== 'model' && thing.is !== 'standin')).toEqual(waters.map(builtWaterOf));`
  It proves: the things that are neither model nor stand-in are exactly the layout's two waters.
- Line 47, new (eleven lines): exactly four sheets; the first two equal `waters.map(builtWaterOf)`; the other two are held to written x, z and top (x -9 to -1.4 and 1.4 to 9, z 4 to 20, top -0.04).
  It proves: the layout's two waters still stand unchanged, and the only other things are the two raised sheets at those places. It no longer proves that nothing but the layout's waters is there.

## Other views (MEASURED)

{counts}

Seven views do not move by one pixel. The eight that move are the causeway's own and its neighbours that see it; pairs of single stills at preview are in `read/` under neutral names (the key is with the deputy alone).

## Cost (MEASURED) against its limit

{cost}

The limit: `config/showcase.json`, `budgets`, has for the rough tier triangles 200,000, draw calls 100, texture 256 MB ("STATED starting numbers"), and rows for film and site; it has no row for preview and no figure for seconds. Main itself is far over the rough row (1,383 calls, 5.8 million triangles at causeway.test), so the row does not tell head from main. Plainly: the raised water costs about half again the draw calls and triangles at causeway.test, because the place is drawn a second time for the mirror of its own water. The running water's two files are 21,751 triangles together.

`public/` grows by 1,533,756 bytes (two files: 719,408 and 814,348).

## Files changed against main (added and removed lines)

```
{stat}
```

## The commits

```
{log}
```

## Earlier papers in this folder

`counts.txt`, `wall/`, `pair/`, `for-ruling/`, `single/`, `stand/` and the two wide pictures are the threads version at `c1e49ecc`, kept as they stood when the machine answered again. `notes.md` holds what the chain was that drew three at once. `tools/` holds my scripts.
'''
open(out+'/report.md','w').write(t); print(len(t))
