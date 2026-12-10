#!/usr/bin/env python3
# Each moved line and each new case of the still's sentence for a flagged model seen red (n3645, step 1).
# Run in the sparse tree out/work/water-wt on branch agent/tools-still-flag with the change laid (uncommitted or
# committed): each broken copy is laid, the two test files are run, and the files are put back byte for byte.
#   python3 out/work/flag/red-runs.py > out/work/flag/red-runs.txt
import json, subprocess, os, hashlib
WT = '/home/user/workspace/Swamp-Temple-Expedition/out/work/water-wt'
LIB = 'tools/lib/still-says.mjs'; TA = 'tests/tools/still-says.test.mjs'; TB = 'tests/tools/still.test.mjs'
rd = lambda p: open(os.path.join(WT, p), 'rb').read()
wr = lambda p, b: open(os.path.join(WT, p), 'wb').write(b)
now = {p: rd(p) for p in (LIB, TA, TB)}
main = {p: subprocess.run(['git', 'show', 'c660244ee:' + p], cwd=WT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout for p in (LIB, TA, TB)}
def run():
    out = os.path.join(WT, 'node_modules/.vite-temp/flag.json')
    if os.path.exists(out): os.remove(out)
    r = subprocess.run(['npx', 'vitest', 'run', TA, TB, '--reporter=json', '--outputFile=node_modules/.vite-temp/flag.json'], cwd=WT, capture_output=True, text=True, timeout=300)
    d = json.load(open(out)); os.remove(out)
    res = []
    for f in d['testResults']:
        for t in f['assertionResults']:
            m = (t.get('failureMessages') or [''])[0]
            at = next((l.strip() for l in m.split('\n') if ('still-says.test.mjs:' in l or 'still.test.mjs:' in l)), '')
            res.append((os.path.basename(f['name']), t['title'], t['status'], at.replace(WT + '/', '')))
    return r.returncode, res
def show(label, rc, res):
    by = {}
    for r in res: by.setdefault(r[0], [0, 0]); by[r[0]][0] += r[2] == 'passed'; by[r[0]][1] += 1
    print(f'{label}\n  rc {rc}; ' + '; '.join(f'{k} {v[0]} of {v[1]}' for k, v in by.items()))
    bad = [r for r in res if r[2] != 'passed']
    for r in bad: print(f'  RED: {r[0]}: {r[1][:110]}\n       {r[3][:150]}')
    if not bad and 'AS ' not in label: print('  NOT CAUGHT')
def sub(b, a, c):
    s = b.decode(); assert s.count(a) == 1, (a[:60], s.count(a)); return s.replace(a, c).encode()
FOUR = [
 ('still-says.test.mjs 12', TA, "{ standInPieces: 4, standInParts: 3, flaggedModels: 0, builtModels: 4, builtParts: 2, builtLeftOut: 1 }", "{ standInPieces: 4, standInParts: 3, builtModels: 4, builtParts: 2, builtLeftOut: 1 }"),
 ('still-says.test.mjs 13', TA, "{ standInPieces: 0, standInParts: 0, flaggedModels: 0, builtModels: 0, builtParts: 0, builtLeftOut: 0 }", "{ standInPieces: 0, standInParts: 0, builtModels: 0, builtParts: 0, builtLeftOut: 0 }"),
 ('still.test.mjs 274', TB, "{ standInPieces: 3, standInParts: 2, flaggedModels: 0, builtModels: 0, builtParts: 0, builtLeftOut: null }", "{ standInPieces: 3, standInParts: 2, builtModels: 0, builtParts: 0, builtLeftOut: null }"),
 ('still.test.mjs 279', TB, "{ standInPieces: 3, standInParts: 2, flaggedModels: 0, builtModels: 4, builtParts: 2, builtLeftOut: 1 }", "{ standInPieces: 3, standInParts: 2, builtModels: 4, builtParts: 2, builtLeftOut: 1 }"),
]
INPUTS = [
 ('still-says.test.mjs 7', TA, "const part = (pieces, models, flaggedModels = 0) => ({ part: `p${pieces}.${models}.${flaggedModels}`, unit: 'a unit', pieces, models, flaggedModels, ball: null });", "const part = (pieces, models) => ({ part: `p${pieces}.${models}`, unit: 'a unit', pieces, models, ball: null });"),
 ('still.test.mjs 263', TB, "const grey = [{ part: 'a.plank', unit, pieces: 2, models: 0, flaggedModels: 0, ball: null }, { part: 'a.post', unit, pieces: 1, models: 0, flaggedModels: 0, ball: null }];", "const grey = [{ part: 'a.plank', unit, pieces: 2, models: 0, ball: null }, { part: 'a.post', unit, pieces: 1, models: 0, ball: null }];"),
 ('still.test.mjs 264', TB, "const mixed = [...grey, { part: 'a.rail', unit, pieces: 0, models: 1, flaggedModels: 0, ball: null }, { part: 'a.rope', unit, pieces: 0, models: 3, flaggedModels: 0, ball: null }];", "const mixed = [...grey, { part: 'a.rail', unit, pieces: 0, models: 1, ball: null }, { part: 'a.rope', unit, pieces: 0, models: 3, ball: null }];"),
]
LIBS = [
 ('L1', 'a flagged model is counted as a built model, as before (the count reads models, not models less the flagged)',
  [("const built = parts.filter((p) => p.models - p.flaggedModels > 0);", "const built = parts.filter((p) => p.models > 0);"), ("builtModels: built.reduce((n, p) => n + p.models - p.flaggedModels, 0),", "builtModels: built.reduce((n, p) => n + p.models, 0),")]),
 ('L2', 'a flagged model is not counted among the stand-in pieces',
  [("const standIn = parts.filter((p) => p.pieces + p.flaggedModels > 0);", "const standIn = parts.filter((p) => p.pieces > 0);"), ("standInPieces: standIn.reduce((n, p) => n + p.pieces + p.flaggedModels, 0),", "standInPieces: standIn.reduce((n, p) => n + p.pieces, 0),")]),
 ('L3', 'a row that does not say how many of its models carry the flag is read as none',
  [("!whole(p.flaggedModels) || p.flaggedModels > p.models)) return null;", "(p.flaggedModels !== undefined && !whole(p.flaggedModels)) || p.flaggedModels > p.models)) return null;\n  parts = parts.map((p) => ({ ...p, flaggedModels: p.flaggedModels ?? 0 }));")]),
 ('L4', 'a row may say that more of its models carry the flag than it has models',
  [(" || p.flaggedModels > p.models)) return null;", ")) return null;")]),
 ('L5', 'the whole world is said to be drawn grey where no thing is built, also with a made file among the stand-ins',
  [("  if (things.builtModels === 0 && flagged) return ", "  if (false) return ")]),
 ('L6', 'the line beside built things says of every stand-in piece that it is drawn grey, the flagged files among them',
  [("${flagged ? ` beside them${flagged}` : ' drawn grey beside them'}", " drawn grey beside them")]),
 ('L7', 'the record does not say how many of the stand-in pieces are made files',
  [("    flaggedModels: parts.reduce((n, p) => n + p.flaggedModels, 0),\n", "")]),
 ('L8', 'the words name one flagged file as many',
  [("things.flaggedModels === 1 ? 'a made file that carries' : 'made files that carry'", "'made files that carry'")]),
 ('L9', 'a model left out is called built also where the list holds a flagged model',
  [("count(things.builtLeftOut, things.flaggedModels ? 'model' : 'built model')", "count(things.builtLeftOut, 'built model')"), ("${things.flaggedModels ? ', which does not say whether a model left out carries the flag' : ''}", "")]),
 ('L10', 'the count drawn grey is the whole count of stand-in pieces, the flagged files among them',
  [("(${things.standInPieces - things.flaggedModels} drawn grey,", "(${things.standInPieces} drawn grey,")]),
]
try:
    rc, res = run(); show('AS CHANGED:', rc, res); assert rc == 0
    titles_now = {(r[0], r[1]) for r in res}
    for p in (LIB, TA, TB): wr(p, main[p])
    rc, res = run(); show('\nAS ON MAIN c660244ee (the three files):', rc, res); assert rc == 0
    new = sorted(titles_now - {(r[0], r[1]) for r in res})
    print('  THE NEW CASES (not on main):'); [print(f'    {f}: {t[:150]}') for f, t in new]
    for p in (TA, TB): wr(p, now[p])
    rc, res = run(); show('\nM0. still-says.mjs AS ON MAIN, the tests as changed (what the tests hold that main does not do):', rc, res)
    wr(LIB, now[LIB])
    for name, f, a, b in FOUR:
        wr(f, sub(now[f], a, b)); rc, res = run(); show(f'\nM1. As changed, but the line {name} left AS ON MAIN:', rc, res); wr(f, now[f])
    for name, f, a, b in INPUTS:
        wr(f, sub(now[f], a, b)); rc, res = run(); show(f'\nM2. As changed, but the rows of {name} left AS ON MAIN (they do not say how many models carry the flag):', rc, res); wr(f, now[f])
    for name, what, pairs in LIBS:
        b = now[LIB]
        for a, c in pairs: b = sub(b, a, c)
        wr(LIB, b); rc, res = run(); show(f'\n{name}: {what}', rc, res); wr(LIB, now[LIB])
finally:
    for p, b in now.items(): wr(p, b)
print('\nPUT BACK byte for byte:', all(rd(p) == b for p, b in now.items()))
rc, res = run(); show('AS CHANGED, AFTER:', rc, res)
