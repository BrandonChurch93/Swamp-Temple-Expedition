# Scratch (n3645 step 4): broken copies of tools/lib/parts-core.mjs and tools/parts.mjs in out/work/water-wt, each laid,
# tests/tools/parts-hash.test.mjs run, the file put back byte for byte. Prints the cases that go red.
import subprocess, re, hashlib
wt = 'out/work/water-wt'
core, cmd = wt + '/tools/lib/parts-core.mjs', wt + '/tools/parts.mjs'
good = {p: open(p, 'rb').read() for p in (core, cmd)}
copies = [
 ('V1 the first term left out: a row with every file at its kept sum is not read as such', core, "  if (changed.length === 0 && gone.length === 0) return", "  if (false) return"),
 ('V2 the second term left out: a row made by a script passes on any change', core, "    if (madeChanged.length === 0) return", "    if (false) return"),
 ('V3 a row with no kept sums passes', core, "return { verdict: HASH_VERDICTS[2], term: 'c',", "return { verdict: HASH_VERDICTS[0], term: null,"),
 ('V4 an ended row is given a verdict', core, "if (!isObject(row) || isEnded(settings, row) || row.state !== built) continue;", "if (!isObject(row) || row.state !== built) continue;"),
 ('V5 every row that is no stand-in is given a verdict (a fallback too)', core, "if (!isObject(row) || isEnded(settings, row) || row.state !== built) continue;", "if (!isObject(row) || isEnded(settings, row) || row.state === standInState(settings)) continue;"),
 ('V6 every file under public/ is read as a made file (a table, a map)', core, "path.startsWith('public/') && path.endsWith('.glb')", "path.startsWith('public/')"),
 ('V7 every made file must have changed', core, "    if (madeChanged.length === 0) return", "    if (madeChanged.length < made.length) return"),
 ('V8 a row made by code is held to made files too', core, "  if (row.madeOf?.by === settings.scriptMade) {\n    const made = files.filter", "  if (row.madeOf?.by !== undefined) {\n    const made = files.filter"),
 ('V9 a relabel is turned back to a stand-in in the register', core, "      rows.push({ id: row.id, unit, ...hashVerdict(row, settings) });", "      rows.push({ id: row.id, unit, ...hashVerdict(row, settings) });\n      if (rows.at(-1).verdict === HASH_VERDICTS[1]) row.state = standInState(settings);"),
 ('V10 a relabel is counted among the rows that pass', core, "[verdict, rows.filter((row) => row.verdict === verdict).length]", "[verdict, rows.filter((row) => row.verdict === verdict || (verdict === HASH_VERDICTS[0] && row.verdict === HASH_VERDICTS[1])).length]"),
 ('V11 a file of the stand-in that the row no longer names is not read', core, "  const gone = Object.keys(kept).filter((path) => !files.some((file) => file.path === path));", "  const gone = [];"),
 ('V12 the count line does not say that a relabel does not pass', core, " A ${relabel} keeps its word and does not pass.", ""),
 ('V13 the command fails where a relabel stands', cmd, "for (const line of hashLines(hash)) console.log(line);\n", "for (const line of hashLines(hash)) console.log(line);\nif (hash.counts.relabel > 0) process.exit(1);\n"),
 ('V14 the command does not print the verdicts', cmd, "for (const line of hashLines(hash)) console.log(line);\n", ""),
 ('V15 the command lets a relabel fail the check', cmd, "  process.exit(same ? 0 : 1);", "  process.exit(same && hash.counts.relabel === 0 ? 0 : 1);"),
]
def run():
    r = subprocess.run('NO_COLOR=1 npx vitest run tests/tools/parts-hash.test.mjs --reporter=verbose', shell=True, cwd=wt, capture_output=True, text=True)
    out = r.stdout + r.stderr
    marks = re.findall(r'^\s+([✓×]) ', out, re.M)
    m = re.search(r'Tests\s+(.*)', out)
    return [i + 1 for i, c in enumerate(marks) if c == '×'], len(marks), (m.group(1).strip() if m else 'NO TESTS LINE'), r.returncode
print('as laid:', run())
allred = True
for name, p, old, new in copies:
    s = good[p].decode()
    assert s.count(old) == 1, (name, s.count(old))
    open(p, 'w').write(s.replace(old, new))
    try: red, n, line, rc = run()
    finally: open(p, 'wb').write(good[p])
    allred = allred and len(red) > 0
    print(f'{name}\n    red: cases {red} of {n}; {line}; rc {rc}')
for p in good: assert open(p, 'rb').read() == good[p]
print('put back byte for byte:', ', '.join(hashlib.sha256(good[p]).hexdigest()[:16] for p in good)); print('after:', run()); print('EVERY COPY CAUGHT' if allred else 'A COPY WAS NOT CAUGHT')
