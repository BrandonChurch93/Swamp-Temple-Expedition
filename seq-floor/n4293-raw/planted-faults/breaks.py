import subprocess,re,shutil,os
S='/dev/shm/s1-scratch/n4293'
core='tools/lib/seq-core.mjs'; tool='tools/seq.mjs'
def swap(path,a,b):
    s=open(path).read(); assert s.count(a)==1,(a[:60],s.count(a)); open(path,'w').write(s.replace(a,b))
REF="      return write({\n        line: 'refusal',"
START="      return write({\n        line: 'start',"
END="      return write({\n        line: 'end',"
STARTCALL="""    const begun = floorLog.start({ floor, folder: relative(rootPath(), outDir) });
    // No start line, no run: where it could not be written a kill would not show, so nothing is drawn.
    if (!begun.written) throw new Error(`${floor.flag}: the start line of this run could not be written to ${relative(rootPath(), linesFile)} (${begun.why}). Nothing was drawn.`);
    console.log(`seq: START LINE -> ${relative(rootPath(), linesFile)}`);
"""
def move_start(anchor, before):
    s=open(tool).read(); assert s.count(STARTCALL)==1 and s.count(anchor)==1
    s=s.replace(STARTCALL,''); s=s.replace(anchor, STARTCALL+anchor if before else anchor+STARTCALL); open(tool,'w').write(s)
def move_end_after_return():
    s=open(tool).read()
    a=s.index("      // The end line, at every ending"); b=s.index("      if (floorEnd.recorded) return;\n")
    block=s[a:b]; s=s[:a]+"      if (floorEnd.recorded) return;\n"+block+s[b+len("      if (floorEnd.recorded) return;\n"):]; open(tool,'w').write(s)
breaks=[
 ('a1-a-refusal-writes-no-line', lambda: swap(core,REF,"      return ({ line: null, written: true, why: null, x: {\n        line: 'refusal',") or swap(core,"words: String(words), drawn: 'nothing', argv,\n      });","words: String(words), drawn: 'nothing', argv,\n      } });")),
 ('a2-the-command-does-not-hand-its-refusal-to-the-lines', lambda: swap(tool,"main().catch((error) => { floorRefused(error); console.error(","main().catch((error) => { console.error(")),
 ('a3-a-refusal-writes-two-lines', lambda: swap(core,"      state.refused = true;\n      return write({","      state.refused = true;\n      append('{\"line\":\"refusal\",\"again\":true}\\n');\n      return write({")),
 ('a4-a-refusal-writes-a-line-without-the-flag-too', lambda: swap(tool,"  if (flags[LOWER_FLOOR.flag] !== undefined) {\n    floorLog = floorLines({","  {\n    floorLog = floorLines({")),
 ('a5-the-line-does-not-hold-the-words-of-the-refusal', lambda: swap(core,"words: String(words), drawn: 'nothing', argv,","words: 'refused', drawn: 'nothing', argv,")),
 ('a6-a-fault-after-the-start-line-is-written-as-a-refusal', lambda: swap(core,"    refusal(words) {\n      if (state.run !== null || state.refused) return null;","    refusal(words) {\n      if (state.refused) return null;")),
 ('a7-a-line-that-cannot-be-written-throws-and-hides-the-refusal', lambda: swap(core,"    try { append(`${JSON.stringify(line)}\\n`); return { line, written: true, why: null }; } catch (error) { return { line, written: false, why: String(error?.message ?? error) }; }","    append(`${JSON.stringify(line)}\\n`); return { line, written: true, why: null };")),
 ('a8-the-free-disk-that-was-read-is-not-in-the-line', lambda: swap(tool,"  if (floorLog) floorLog.read(floorDisk.freeMb, floorDisk.memory);\n","")),
 ('a9-a-second-refusal-writes-a-second-line', lambda: swap(core,"      if (state.run !== null || state.refused) return null;\n      state.refused = true;","      if (state.run !== null) return null;\n      state.refused = true;")),
 ('b1-the-start-line-is-written-after-the-note-of-the-run', lambda: move_start("    sayNote(null);\n", False)),
 ('b2-the-start-line-is-kept-back-and-written-with-the-end-line', lambda: swap(core,START,"      state.kept = ({\n        line: 'start',") or swap(core,"unit: floor.unit, frames: floor.frames, folder, argv,\n      });","unit: floor.unit, frames: floor.frames, folder, argv,\n      });\n      return { line: state.kept, written: true, why: null };") or swap(core,"      state.ended = true;\n","      state.ended = true;\n      write(state.kept);\n")),
 ('b3-a-run-writes-no-start-line', lambda: swap(core,START,"      return ({ line: null, written: true, why: null, x: {\n        line: 'start',") or swap(core,"unit: floor.unit, frames: floor.frames, folder, argv,\n      });","unit: floor.unit, frames: floor.frames, folder, argv,\n      } });")),
 ('b4-the-start-line-is-written-before-the-last-refusal', lambda: move_start("    if (diskAt(outDir).dev !== floorDisk.dev) throw new Error(", True)),
 ('b5-the-file-is-written-over-not-added-to', lambda: swap(tool,"appendFileSync(linesFile, text); }","writeOut(linesFile, text); }")),
 ('b7-a-run-goes-on-where-its-start-line-could-not-be-written', lambda: swap(tool,"    if (!begun.written) throw new Error(","    if (!begun.written) console.log(")),
 ('b6-the-start-line-lacks-the-free-disk-at-the-start', lambda: swap(core,"        freeMbAtStart: floor.freeMbAtStart, memory: floor.memory, unit: floor.unit, frames: floor.frames, folder, argv,","        memory: floor.memory, unit: floor.unit, frames: floor.frames, folder, argv,")),
 ('e1-a-run-writes-no-end-line', lambda: swap(core,END,"      return ({ line: null, written: true, why: null, x: {\n        line: 'end',") or swap(core,"        framesWritten, clipBytes,\n      });","        framesWritten, clipBytes,\n      } });")),
 ('e2-the-end-line-only-where-the-run-ended-without-its-record', move_end_after_return),
 ('e3-a-start-with-no-end-is-not-named', lambda: swap(core,"noEnd: runs.filter((run) => run.end === null).map((run) => run.start), unread };","noEnd: [], unread };")),
 ('e4-an-end-line-answers-any-start-line', lambda: swap(core,"runs.find((run) => run.start.run === line.run && run.end === null)","runs.find((run) => run.end === null)")),
 ('e5-a-run-that-still-draws-is-called-killed', lambda: swap(core,".noEnd.filter((start) => start.pid !== self && !alive(start.pid))",".noEnd.filter((start) => start.pid !== self)")),
 ('e6-the-command-does-not-look-for-a-run-that-was-killed', lambda: swap(tool,"console.log(`seq: NOTE: ${words}`);\n    // The start line:","void words;\n    // The start line:")),
 ('e7-a-second-end-line-is-written', lambda: swap(core,"      if (state.run === null || state.ended) return null;","      if (state.run === null) return null;")),
 ('e8-an-end-line-with-no-start-line', lambda: swap(core,"      if (state.run === null || state.ended) return null;\n      state.ended = true;","      if (state.ended) return null;\n      state.ended = true;\n      state.floor = state.floor ?? { freeMbAtStart: null };")),
 ('c1-the-lowest-seen-leaves-out-the-reading-at-the-end', lambda: swap(core,"const seen = [state.floor.freeMbAtStart, said.leastFreeMb, freeMbAtEnd]","const seen = [state.floor.freeMbAtStart, said.leastFreeMb]")),
 ('c2-the-lowest-seen-leaves-out-the-readings-while-drawing', lambda: swap(core,"const seen = [state.floor.freeMbAtStart, said.leastFreeMb, freeMbAtEnd]","const seen = [state.floor.freeMbAtStart, freeMbAtEnd]")),
 ('c3-the-free-disk-at-the-end-is-not-read-by-the-command', lambda: swap(tool,"watch, freeMbAtEnd: diskAt(outDir).freeMb, framesWritten","watch, freeMbAtEnd: floor.freeMbAtStart, framesWritten")),
 ('c4-the-end-line-lacks-the-free-disk-at-the-start', lambda: swap(core,"freeMb: { atStart: state.floor.freeMbAtStart, lowest: Math.min(...seen), atEnd: freeMbAtEnd }","freeMb: { lowest: Math.min(...seen), atEnd: freeMbAtEnd }")),
 ('c5-a-run-without-its-record-is-a-pass-in-its-end-line', lambda: swap(core,"ok: Boolean(recorded) && exitCode === 0,","ok: exitCode === 0 || Boolean(fault),")),
 ('n1-the-floor-of-930-is-lowered', lambda: swap(core,"leastMb: 930,","leastMb: 900,")),
]
env=dict(os.environ); env.pop('SOUND_CREDENTIAL',None)
for name,fn in breaks:
    fn()
    r=subprocess.run(['unshare','-rn','npm','test','--','tests/tools/seq-floor-lines.test.mjs'],capture_output=True,text=True,env=env)
    out=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr)
    open(f'{S}/break-{name}.log','w').write(out)
    m=re.search(r'Tests\s+(.*)',out)
    print(name,'RC',r.returncode,'|',m.group(1).strip() if m else 'no count',flush=True)
    shutil.copy(f'{S}/seq.mjs.good',tool); shutil.copy(f'{S}/seq-core.mjs.good',core)
