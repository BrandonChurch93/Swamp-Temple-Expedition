# Scratch (n3645 step 3, W3): broken copies of tests/scenes/checks.ts in out/work/water-wt, each laid, the new cases
# run, the file put back byte for byte. Prints, for each copy, the cases that go red. Draws nothing.
import subprocess, re, hashlib, os
wt = 'out/work/water-wt'
p = wt + '/tests/scenes/checks.ts'
good = open(p, 'rb').read()
sha = hashlib.sha256(good).hexdigest()
src = good.decode()
L244 = "    if (!isEnded(p) && !builtAlone && (p.state !== 'stand-in' || p.madeOf.by !== 'stand-in')) faults.push(`${p.id} is not a stand-in`);\n"
ONE = "    if (!isEnded(p) && asBuilt.has(p.id) && (p.state !== made.state || p.madeOf.by !== made.by)) faults.push("
OTHER = "    if (!isEnded(p) && asGreySheet.has(p.id) && (p.state !== 'stand-in' || p.madeOf.by !== 'stand-in')) faults.push("
FLAG = "  for (const part of new Set(sheets.filter((t) => (t as { standIn?: unknown }).standIn !== false).map((t) => t.part))) faults.push("
BOTH = "  for (const part of asBuilt) if (asStandIn.has(part)) faults.push("
DRAWN = "  const drawnParts = new Set([...asStandIn, ...asBuilt]);\n"
ALONE = "    const builtAlone = asBuilt.has(p.id) && !asStandIn.has(p.id);\n"
def line_of(start):
    i = src.index(start); return src[i:src.index('\n', i) + 1]
copies = [
 ('B0 the check as it stood before (every row a stand-in; the drawn parts from the stand-ins alone; no word of a sheet), the file a test names read',
  [(L244, "    if (!isEnded(p) && (p.state !== 'stand-in' || p.madeOf.by !== 'stand-in')) faults.push(`${p.id} is not a stand-in`);\n"), (line_of(ONE), ''), (line_of(OTHER), ''), (line_of(FLAG), ''), (line_of(BOTH), ''), (DRAWN, "  const drawnParts = new Set(asStandIn);\n")]),
 ('B1 one way left out: a row drawn built is not asked to read built, by code', [(line_of(ONE), '')]),
 ('B2 the other way left out: a row drawn as a stand-in sheet is not named by its kind', [(line_of(OTHER), '')]),
 ('B3 every row is asked to be a stand-in, as before (no leave for a row drawn built)', [(L244, L244.replace(' && !builtAlone', ''))]),
 ('B4 a row drawn built is never asked to be a stand-in, though it is drawn as a stand-in too', [(ALONE, "    const builtAlone = asBuilt.has(p.id);\n")]),
 ('B5 a row that reads built, by code, is never asked to be a stand-in, whatever kind it is drawn in', [(ALONE, "    const builtAlone = (asBuilt.has(p.id) && !asStandIn.has(p.id)) || (p.state === made.state && p.madeOf.by === made.by);\n")]),
 ('B6 the drawn parts are the stand-ins alone', [(DRAWN, "  const drawnParts = new Set(asStandIn);\n")]),
 ('B7 a sheet with the flag of a stand-in is not named', [(line_of(FLAG), '')]),
 ('B8 a part drawn in both kinds is not named as such', [(line_of(BOTH), '')]),
 ('B9 one way reads the state alone, not the maker', [(ONE, ONE.replace(' || p.madeOf.by !== made.by', ''))]),
 ('B10 the other way reads the state alone, not the maker', [(OTHER, OTHER.replace(" || p.madeOf.by !== 'stand-in'", ''))]),
 ('B11 the file a test names is not read (the folder\'s own always)', [("  const made = builtByCode();\n", "  const made = builtByCode();\n  file = partsFileOf(unit);\n")]),
 ('B12 an ended row drawn as a built sheet is not named (the ended rows read the stand-ins alone)', [("    if (ended.has(id)) { if (drawnParts.has(id)) faults.push(", "    if (ended.has(id)) { if (asStandIn.has(id)) faults.push(")]),
]
def run():
    r = subprocess.run('NO_COLOR=1 npx vitest run tests/scenes/checks-parts.test.ts', shell=True, cwd=wt, capture_output=True, text=True)
    out = r.stdout + r.stderr
    marks = re.findall(r'^\s+([✓×]) ', out, re.M)
    m = re.search(r'Tests\s+(.*)', out)
    return [i + 1 for i, c in enumerate(marks) if c == '×'], len(marks), (m.group(1).strip() if m else 'NO TESTS LINE'), r.returncode
print('checks.ts as laid, sha256', sha[:16]); print('  as laid:', run())
allred = True
for name, reps in copies:
    s = src
    for old, new in reps:
        assert s.count(old) == 1, (name, old[:70])
        s = s.replace(old, new)
    open(p, 'w').write(s)
    try:
        red, n, line, rc = run()
    finally:
        open(p, 'wb').write(good)
    allred = allred and len(red) > 0
    print(f'{name}\n    red: cases {red} of {n}; {line}; rc {rc}')
assert hashlib.sha256(open(p, 'rb').read()).hexdigest() == sha
print('put back byte for byte:', sha[:16]); print('  after:', run()); print('EVERY COPY CAUGHT' if allred else 'A COPY WAS NOT CAUGHT')
