import subprocess,re,shutil
S='/dev/shm/s1-scratch/n4280b'
core='tools/lib/clock-core.mjs'; tool='tools/clock.mjs'
def drop(path,key):
    L=open(path).read().split('\n'); hits=[i for i,l in enumerate(L) if key in l]
    assert len(hits)==1,(key,len(hits)); del L[hits[0]]; open(path,'w').write('\n'.join(L))
def swap(path,a,b):
    s=open(path).read(); assert s.count(a)==1,(a,s.count(a)); open(path,'w').write(s.replace(a,b))
breaks=[
 ('01-the-project-is-given-a-number-while-units-are-unjudged', lambda: swap(core,"if (scores.judged.length < scores.units.length) return `Project score: none yet,","if (scores.judged.length === 0) return `Project score: none yet,")),
 ('02-a-reading-taken-for-a-score', lambda: swap(core,"  const judged = units.filter((u) => u.score !== null);","  for (const u of units) { const r = readReadings(progressText).readings.find((x) => x.unit === u.unit); if (r && u.score === null) u.score = r.number; }\n  const judged = units.filter((u) => u.score !== null);")),
 ('03-a-tie-names-one-unit-only', lambda: swap(core,".filter((x) => x.r.number === least)",".filter((x) => x.r.number === least).slice(0, 1)")),
 ('04-a-tie-in-the-order-of-the-list-not-the-table', lambda: swap(core,".sort((a, b) => place(a.r.unit) - place(b.r.unit) || a.at - b.at)",".sort((a, b) => a.at - b.at)")),
 ('05-no-list-says-other-than-none', lambda: swap(core,"if (lowest.length === 0) return 'Lowest in hand: none.';","if (lowest.length === 0) return 'Lowest in hand: none yet.';")),
 ('06-the-list-runs-on-past-the-next-heading', lambda: swap(core," && !/^#{1,6}\\s/.test(lines[i]); i += 1)","; i += 1)")),
 ('07-a-score-taken-for-a-reading-in-hand', lambda: swap(core,"  const lowest = scores?.readings?.lowest ?? [];","  const lowest = scores?.lowest ? [{ unit: scores.lowest.unit, numberText: String(scores.lowest.score) }] : scores?.readings?.lowest ?? [];")),
 ('08-a-reading-under-the-lowest-score-changes-the-first-sentence', lambda: swap(core,"units judged${scores.judged.map(","units judged${scores.readings.lowest.length && scores.lowest && scores.readings.lowest[0].number < scores.lowest.score ? `, ${scores.readings.lowest[0].unit} ${scores.readings.lowest[0].number}` : ''}${scores.judged.map(")),
 ('09-the-reading-is-not-called-a-reading-not-a-score', lambda: swap(core,", a reading, not a score.`",", a reading.`")),
 ('10-a-line-out-of-form-is-dropped-in-silence', lambda: swap(core,"{ unread.push(lines[i]); continue; }","{ continue; }")),
 ('11-a-unit-named-twice-is-read-twice', lambda: swap(core,"if (!m || readings.some((r) => r.unit === m[1]))","if (!m)")),
 ('12-the-json-gives-the-project-the-lowest-score', lambda: swap(tool,"projectScore: scores && scores.units.length > 0 && scores.judged.length === scores.units.length ? scores.lowest.score : null","projectScore: scores && scores.lowest ? scores.lowest.score : null")),
 ('13-the-old-line-so-far', lambda: swap(core,"  lines.push(`${scoreSentence(scores)} ${inHandSentence(scores)}`);","  lines.push(scores && scores.lowest ? `Project score: ${scores.lowest.score} so far (${scores.judged.length} of ${scores.units.length} units judged). Lowest scene: ${scores.lowest.unit} (${scores.lowest.scoreText}).` : `${scoreSentence(scores)} ${inHandSentence(scores)}`);")),
 ('14-the-number-of-a-tie-is-the-highest-not-the-lowest', lambda: swap(core,"Math.min(...readings.map((r) => r.number))","Math.max(...readings.map((r) => r.number))")),
]
for name,fn in breaks:
    fn()
    r=subprocess.run(['npm','test','--','tests/tools/clock-score.test.mjs'],capture_output=True,text=True)
    out=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr)
    open(f'{S}/break-{name}.log','w').write(out)
    m=re.search(r'Tests\s+(.*)',out)
    print(name,'RC',r.returncode,'|',m.group(1).strip() if m else 'no count',flush=True)
    shutil.copy(f'{S}/clock.mjs.good',tool); shutil.copy(f'{S}/clock-core.mjs.good',core)
