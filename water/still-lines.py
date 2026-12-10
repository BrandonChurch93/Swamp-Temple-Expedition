#!/usr/bin/env python3
# The four test lines that hold the still's counted object by toEqual (tests/tools/still-says.test.mjs 12, 13;
# tests/tools/still.test.mjs 274, 279), before and after the still's sentence names built sheets of water (C3).
# A MEASURE ON SCRATCH: the after-version of tools/lib/still-says.mjs and the changed test lines are laid in the
# sparse tree out/work/water-wt for the length of a run and put back byte for byte. Nothing is committed there.
# Writes beside itself: still-says.after.mjs (the after-version, NOT LAID), the two test files as they would read
# (still-says.test.after.mjs, still.test.after.mjs) and still-sheets.test.new.mjs (the new cases, NOT LAID).
#   python3 out/work/water/still-lines.py > out/work/water/still-lines.txt
import json, subprocess, os, hashlib, sys
WT = 'out/work/water-wt'; HERE = os.path.dirname(os.path.abspath(__file__))
LIB = 'tools/lib/still-says.mjs'; TA = 'tests/tools/still-says.test.mjs'; TB = 'tests/tools/still.test.mjs'; TN = 'tests/tools/zz-still-sheets.test.mjs'
rd = lambda p: open(os.path.join(WT, p), 'rb').read()
wr = lambda p, b: open(os.path.join(WT, p), 'wb').write(b)
sha = lambda b: hashlib.sha256(b).hexdigest()[:16]
orig = {p: rd(p) for p in (LIB, TA, TB)}
def sub(s, a, b, n=1):
    assert s.count(a) == n, (a[:60], s.count(a)); return s.replace(a, b)

# ---- the after-version of tools/lib/still-says.mjs
lib = orig[LIB].decode()
lib = sub(lib, "(each part with its\n * stand-in `pieces` and its built `models`, src/core/standins.ts, partsOfList)", "(each part with its\n * stand-in `pieces`, its built `models` and its built `sheets` of water, src/core/standins.ts, partsOfList)")
lib = sub(lib, "!Number.isInteger(p.pieces) || !Number.isInteger(p.models))) return null;", "!Number.isInteger(p.pieces) || !Number.isInteger(p.models) || !Number.isInteger(p.sheets))) return null;")
lib = sub(lib, "  const built = parts.filter((p) => p.models > 0);\n", "  const built = parts.filter((p) => p.models > 0);\n  const sheets = parts.filter((p) => p.sheets > 0);\n")
lib = sub(lib, "    builtParts: built.length,\n", "    builtParts: built.length,\n    // The built sheets of water (a thing that says it is water and is no stand-in) and the parts they are of.\n    builtSheets: sheets.reduce((n, p) => n + p.sheets, 0),\n    builtSheetParts: sheets.length,\n")
lib = sub(lib, "  const built = `${count(things.builtModels, 'built model')} of ${count(things.builtParts, 'part')}`;\n",
  "  const models = `${count(things.builtModels, 'built model')} of ${count(things.builtParts, 'part')}`;\n  const sheets = `${count(things.builtSheets, 'built sheet of water', 'built sheets of water')} of ${count(things.builtSheetParts, 'part')}`;\n  const built = things.builtSheets === 0 ? models : things.builtModels === 0 ? sheets : `${models} and ${sheets}`;\n")
lib = sub(lib, "  if (things.builtModels === 0) return things.standInPieces > 0", "  if (things.builtModels === 0 && things.builtSheets === 0) return things.standInPieces > 0")
after_lib = lib.encode()

# ---- the four lines, before and after (each gains two keys; no key and no expect is taken out)
KEYS = "builtParts: %s, builtLeftOut"
FOUR = [
 ('still-says.test.mjs 12', TA, "{ standInPieces: 4, standInParts: 3, builtModels: 4, builtParts: 2, builtLeftOut: 1 }", "{ standInPieces: 4, standInParts: 3, builtModels: 4, builtParts: 2, builtSheets: 0, builtSheetParts: 0, builtLeftOut: 1 }"),
 ('still-says.test.mjs 13', TA, "{ standInPieces: 0, standInParts: 0, builtModels: 0, builtParts: 0, builtLeftOut: 0 }", "{ standInPieces: 0, standInParts: 0, builtModels: 0, builtParts: 0, builtSheets: 0, builtSheetParts: 0, builtLeftOut: 0 }"),
 ('still.test.mjs 274', TB, "{ standInPieces: 3, standInParts: 2, builtModels: 0, builtParts: 0, builtLeftOut: null }", "{ standInPieces: 3, standInParts: 2, builtModels: 0, builtParts: 0, builtSheets: 0, builtSheetParts: 0, builtLeftOut: null }"),
 ('still.test.mjs 279', TB, "{ standInPieces: 3, standInParts: 2, builtModels: 4, builtParts: 2, builtLeftOut: 1 }", "{ standInPieces: 3, standInParts: 2, builtModels: 4, builtParts: 2, builtSheets: 0, builtSheetParts: 0, builtLeftOut: 1 }"),
]
# ---- the lists the tests hand in: each row names its sheets (0), as the page's list would after the plan
INPUTS = [
 (TA, "const part = (pieces, models) => ({ part: `p${pieces}.${models}`, unit: 'a unit', pieces, models, ball: null });", "const part = (pieces, models, sheets = 0) => ({ part: `p${pieces}.${models}.${sheets}`, unit: 'a unit', pieces, models, sheets, ball: null });"),
]
def tests_after(skip=None, inputs=True):
    out = {TA: orig[TA].decode(), TB: orig[TB].decode()}
    for name, f, a, b in FOUR:
        if name != skip: out[f] = sub(out[f], a, b)
    if inputs:
        for f, a, b in INPUTS: out[f] = sub(out[f], a, b)
        out[TB] = out[TB].replace("pieces: 2, models: 0, ball: null", "pieces: 2, models: 0, sheets: 0, ball: null").replace("pieces: 1, models: 0, ball: null", "pieces: 1, models: 0, sheets: 0, ball: null").replace("pieces: 0, models: 1, ball: null", "pieces: 0, models: 1, sheets: 0, ball: null").replace("pieces: 0, models: 3, ball: null", "pieces: 0, models: 3, sheets: 0, ball: null")
    return {k: v.encode() for k, v in out.items()}

NEW = r"""// NOT LAID: the new cases for a built sheet of water in the still's sentence (C3), as they would stand in
// tests/tools/still-says.test.mjs. Run on scratch by out/work/water/still-lines.py.
import { describe, expect, it } from 'vitest';
import { standInLine, thingsOf } from '../../tools/lib/still-says.mjs';

const row = (part, pieces, models, sheets) => ({ part, unit: 'a unit', pieces, models, sheets, ball: null });
const WHOLE = '  STAND-IN: the world is drawn grey; every thing in it stands in for what is not built yet.';
const record = { standIn: true };

describe('a built sheet of water in what a still of the world holds', () => {
  it('is counted beside the stand-in pieces and the built models: the sheets and the parts they are of', () => {
    expect(thingsOf([row('a.post', 1, 0, 0), row('a.water', 0, 0, 1)], [])).toEqual({ standInPieces: 1, standInParts: 1, builtModels: 0, builtParts: 0, builtSheets: 1, builtSheetParts: 1, builtLeftOut: 0 });
    expect(thingsOf([row('a.water', 0, 0, 2), row('a.pool', 0, 0, 1), row('a.rail', 0, 2, 0)], [])).toEqual({ standInPieces: 0, standInParts: 0, builtModels: 2, builtParts: 1, builtSheets: 3, builtSheetParts: 2, builtLeftOut: 0 });
  });
  it('does not say the whole world is drawn grey of a list that names a built sheet and no built model', () => {
    const line = standInLine({ drawsWorld: true, record, things: thingsOf([row('a.post', 1, 0, 0), row('a.water', 0, 0, 1)], []) });
    expect(line).not.toBe(WHOLE);
    expect(line).toBe('  STAND-IN in part: the list the picture is drawn from names 1 built sheet of water of 1 part, and 1 stand-in piece of 1 part drawn grey beside them, which stand in for what is not built yet.');
  });
  it('names the sheets beside the models where no stand-in piece is in the list', () => {
    expect(standInLine({ drawsWorld: true, record: { standIn: false }, things: thingsOf([row('a.water', 0, 0, 1), row('a.rail', 0, 2, 0)], []) })).toBe('  No stand-in piece is in the list the picture is drawn from: it names 2 built models of 1 part and 1 built sheet of water of 1 part.');
    expect(standInLine({ drawsWorld: true, record: { standIn: false }, things: thingsOf([row('a.water', 0, 0, 2)], []) })).toBe('  No stand-in piece is in the list the picture is drawn from: it names 2 built sheets of water of 1 part.');
  });
  it('is not counted from a row that does not say how many sheets it has, or says it in no whole number', () => {
    expect(thingsOf([{ part: 'a.water', unit: 'a unit', pieces: 0, models: 0, ball: null }], [])).toBe(null);
    expect(thingsOf([{ part: 'a.water', unit: 'a unit', sheets: 1, ball: null }], [])).toBe(null);
    expect(thingsOf([row('a.water', 0, 0, '1')], [])).toBe(null);
  });
});
"""

def run(files):
    out = os.path.join(WT, 'node_modules/.vite-temp/still.json')
    if os.path.exists(out): os.remove(out)
    r = subprocess.run(['npx', 'vitest', 'run', *files, '--reporter=json', '--outputFile=node_modules/.vite-temp/still.json'], cwd=WT, capture_output=True, text=True, timeout=300)
    d = json.load(open(out)); os.remove(out)
    res = []
    for f in d['testResults']:
        for t in f['assertionResults']:
            m = (t.get('failureMessages') or [''])[0]
            at = next((l.strip() for l in m.split('\n') if ('still-says.test.mjs:' in l or 'still.test.mjs:' in l or 'zz-still-sheets' in l)), '')
            res.append((os.path.basename(f['name']), t['title'], t['status'], at.replace(os.path.abspath(WT) + '/', '')))
    return r.returncode, res
def show(label, rc, res):
    bad = [r for r in res if r[2] != 'passed']
    by = {}
    for r in res: by.setdefault(r[0], [0, 0]); by[r[0]][0] += r[2] == 'passed'; by[r[0]][1] += 1
    print(f'{label}\n  rc {rc}; ' + '; '.join(f'{k} {v[0]} of {v[1]}' for k, v in by.items()))
    for r in bad: print(f'  RED: {r[0]}: {r[1][:120]}\n       {r[3][:160]}')
    return bad

try:
    rc, res = run([TA, TB]); bad = show('R0. AS ON MAIN c660244ee (nothing changed):', rc, res); assert not bad
    wr(LIB, after_lib)
    rc, res = run([TA, TB]); show('\nR1. The after-version of still-says.mjs, the tests AS ON MAIN (what goes red when the object gains its keys):', rc, res)
    t = tests_after(inputs=False); wr(TA, t[TA]); wr(TB, t[TB])
    rc, res = run([TA, TB]); show('\nR2. The after-version, the FOUR LINES changed, the lists handed in as on main (rows that name no sheets):', rc, res)
    t = tests_after(); wr(TA, t[TA]); wr(TB, t[TB])
    rc, res = run([TA, TB]); bad = show('\nR3. The after-version, the FOUR LINES changed, and every row the tests hand in naming its sheets (0):', rc, res); r3 = (rc, len(bad))
    open(os.path.join(HERE, 'still-says.test.after.mjs'), 'wb').write(t[TA]); open(os.path.join(HERE, 'still.test.after.mjs'), 'wb').write(t[TB])
    for name, f, a, b in FOUR:
        t = tests_after(skip=name); wr(TA, t[TA]); wr(TB, t[TB])
        rc, res = run([TA, TB]); show(f'\nR4. As R3, but the line {name} left AS ON MAIN (the line seen red):', rc, res)
    t = tests_after(); wr(TA, t[TA]); wr(TB, t[TB]); wr(TN, NEW.encode())
    rc, res = run([TN]); show('\nR5. The NEW cases (still-sheets.test.new.mjs) on the after-version:', rc, res)
    wr(LIB, orig[LIB])
    rc, res = run([TN]); show('\nR6. The NEW cases on still-says.mjs AS ON MAIN (each seen red):', rc, res)
finally:
    for p, b in orig.items(): wr(p, b)
    if os.path.exists(os.path.join(WT, TN)): os.remove(os.path.join(WT, TN))
open(os.path.join(HERE, 'still-says.after.mjs'), 'wb').write(after_lib)
open(os.path.join(HERE, 'still-sheets.test.new.mjs'), 'w').write(NEW)
print('\nPUT BACK byte for byte:', all(rd(p) == b for p, b in orig.items()), '; the new test file removed:', not os.path.exists(os.path.join(WT, TN)))
print('git status --porcelain in the tree:', repr(subprocess.run(['git', 'status', '--porcelain'], cwd=WT, capture_output=True, text=True).stdout))
rc, res = run([TA, TB]); show('R7. AFTER THE PUTTING BACK:', rc, res)
