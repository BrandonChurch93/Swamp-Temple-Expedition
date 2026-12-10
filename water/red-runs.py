#!/usr/bin/env python3
# Each case of tests/scenes/checks.test.ts seen red once: a broken copy of tests/scenes/checks.ts is laid in the
# sparse tree out/work/water-wt, the test file is run, the failed titles are read from vitest's JSON, and the file
# is put back byte for byte. Nothing is committed; no picture is made. Run from the main clone:
#   python3 out/work/water/red-runs.py > out/work/water/red-runs.txt
import json, subprocess, hashlib, os, sys
WT = 'out/work/water-wt'
P = os.path.join(WT, 'tests/scenes/checks.ts')
orig = open(P, 'rb').read()
sha = lambda b: hashlib.sha256(b).hexdigest()

def run():
    out = os.path.join(WT, 'node_modules/.vite-temp/red.json')
    if os.path.exists(out): os.remove(out)
    r = subprocess.run(['npx', 'vitest', 'run', 'tests/scenes/checks.test.ts', '--reporter=json', '--outputFile=' + os.path.relpath(out, WT)], cwd=WT, capture_output=True, text=True, timeout=170, env={**os.environ, 'NO_COLOR': '1'})
    d = json.load(open(out)); os.remove(out)
    tests = [t for f in d['testResults'] for t in f['assertionResults']]
    return r.returncode, [t['title'] for t in tests if t['status'] == 'passed'], [(t['title'], (t.get('failureMessages') or [''])[0]) for t in tests if t['status'] != 'passed']

COPIES = [
 ('B1', 'the built sheets of the drawing are not taken (the check as it stands on main)',
  "const found = [...things, ...whole].filter(", "const found = [...things].filter("),
 ('B2', 'a water that is found in no kind is passed over',
  "    if (found.length !== 1) { faults.push(`\"${solid.name}\" is drawn ${found.length} times`); continue; }", "    if (found.length === 0) continue;\n    if (found.length !== 1) { faults.push(`\"${solid.name}\" is drawn ${found.length} times`); continue; }"),
 ('B3', 'a water drawn in both kinds, or twice built, is read as its first sheet alone',
  "    if (found.length !== 1) { faults.push(`\"${solid.name}\" is drawn ${found.length} times`); continue; }", "    if (found.length === 0) { faults.push(`\"${solid.name}\" is drawn ${found.length} times`); continue; }"),
 ('B4', "a built sheet's place is not held",
  "      if (!near(t.pose.p[0], solid.centre[0]) ||", "      if (t.is !== 'water' && (!near(t.pose.p[0], solid.centre[0]) ||"),
 ('B5', "a built sheet's size is not held",
  "      if (!near(Math.max(...xs) - Math.min(...xs), size[0]) ||", "      if (t.is !== 'water' && (!near(Math.max(...xs) - Math.min(...xs), size[0]) ||"),
 ('B6', "a built sheet's turn is not held",
  "    if (!near(t.pose.q[1], Math.sin(half)) ||", "    if (t.is !== 'water' && (!near(t.pose.q[1], Math.sin(half)) ||"),
 ('B7', 'a built sheet over a thing that is no water is not named',
  "      if (role !== 'waters') faults.push(", "      if (role !== 'waters' && t.is !== 'water') faults.push("),
 ('B8', "a thing that says it is a built sheet is not asked for its unit and its flag",
  "    if (sheet.unit !== unit || sheet.standIn !== false) faults.push(", "    if (false) faults.push("),
 ('B9', "a thing that says it is a built sheet and has no water's shape is not named",
  "    if (sheet.shape?.kind !== 'water' || !Array.isArray(sheet.shape.outline) || !Array.isArray(sheet.pose?.p) || !Array.isArray(sheet.pose?.q)) faults.push(", "    if (false) faults.push("),
 ('B10', 'a built sheet is let into the list handed in',
  "  for (const thing of list) if (thing.is !== 'standin' || thing.unit !== unit || thing.standIn !== true) faults.push(", "  for (const thing of list) if ((thing as { is?: unknown }).is !== 'water' && (thing.is !== 'standin' || thing.unit !== unit || thing.standIn !== true)) faults.push("),
 ('B11', "every thing with a water's shape is read as a built sheet",
  "(thing as { is?: unknown }).is === 'water');", "((thing as { is?: unknown }).is === 'water' || (thing as { shape?: { kind?: unknown } }).shape?.kind === 'water'));"),
 ('B12', "where a test names no drawing, no drawing is read (the unit's own start is not drawn)",
  "drawnAs: readonly unknown[] = drawn(unit, makeState(world, SEED, unit))): string[] {", "drawnAs: readonly unknown[] = []): string[] {"),
 ('B13', 'a built sheet at the wrong height alone is let through',
  "!near(t.pose.p[1], solid.centre[1] + size[1] / 2) ||", "(t.is !== 'water' && !near(t.pose.p[1], solid.centre[1] + size[1] / 2)) ||"),
]
# The lines that open a bracket in B4, B5, B6 are closed at the end of their own condition.
CLOSE = {
 'B4': ("!near(t.pose.p[2], solid.centre[2])) faults.push(`\"${solid.name}\" is not at the layout's place`);\n      continue;", "!near(t.pose.p[2], solid.centre[2]))) faults.push(`\"${solid.name}\" is not at the layout's place`);\n      continue;"),
 'B5': ("!near(Math.max(...zs) + Math.min(...zs), 0)) faults.push(", "!near(Math.max(...zs) + Math.min(...zs), 0))) faults.push("),
 'B6': ("!near(t.pose.q[2], 0)) faults.push(", "!near(t.pose.q[2], 0))) faults.push("),
}
try:
    rc, ok, bad = run()
    print(f'AS WRITTEN (checks.ts sha256 {sha(orig)[:16]}): rc {rc}; passed {len(ok)}, failed {len(bad)}')
    assert rc == 0 and not bad
    titles = ok
    red = {t: [] for t in titles}
    for name, what, a, b in COPIES:
        s = orig.decode('utf8')
        assert s.count(a) == 1, (name, s.count(a))
        s = s.replace(a, b)
        if name in CLOSE:
            a2, b2 = CLOSE[name]; assert s.count(a2) == 1, (name, 'close', s.count(a2)); s = s.replace(a2, b2)
        open(P, 'wb').write(s.encode('utf8'))
        rc, ok, bad = run()
        print(f'\n{name}: {what}\n  rc {rc}; passed {len(ok)}, failed {len(bad)}')
        for t, m in bad:
            red[t].append(name)
            first = next((l for l in m.split('\n') if l.strip()), '')
            print(f'  RED: {t[:110]}\n       {first[:200]}')
        if not bad: print('  NOT CAUGHT')
    print('\nEACH CASE, THE BROKEN COPIES THAT TURNED IT RED:')
    for t in titles: print(f'  {len(red[t])} ({", ".join(red[t]) or "NONE"}): {t[:120]}')
finally:
    open(P, 'wb').write(orig)
print(f'\nPUT BACK: checks.ts sha256 {sha(open(P, "rb").read())[:16]} (the same: {open(P, "rb").read() == orig})')
rc, ok, bad = run()
print(f'AFTER: rc {rc}; passed {len(ok)}, failed {len(bad)}')
