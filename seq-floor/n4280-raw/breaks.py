import sys,subprocess,re,shutil
S='/dev/shm/s1-scratch/n4280'
core='tools/lib/seq-core.mjs'; tool='tools/seq.mjs'
def drop(path,key):
    L=open(path).read().split('\n'); hits=[i for i,l in enumerate(L) if key in l]
    assert len(hits)==1,(key,len(hits)); del L[hits[0]]; open(path,'w').write('\n'.join(L))
def swap(path,a,b):
    s=open(path).read(); assert s.count(a)==1,(a,s.count(a)); open(path,'w').write(s.replace(a,b))
breaks=[
 ('01-handed-figure-beside-it-let-by', lambda: drop(core,"if (handed !== undefined) throw")),
 ('02-blockout-and-motion-let-by', lambda: drop(core,"if (blockout || motion) throw")),
 ('03-any-tier-let-by', lambda: drop(core,"if (tier !== clipTier) throw")),
 ('04-no-unit-let-by', lambda: drop(core,"if (named.length === 0) throw")),
 ('05-more-than-one-unit-let-by', lambda: drop(core,"if (named.length > 1) throw")),
 ('06-a-name-that-is-no-unit-let-by', lambda: drop(core,"if (!units.includes(named[0])) throw")),
 ('07-a-longer-run-let-by', lambda: drop(core,"frames > most) throw")),
 ('08-a-figure-that-is-no-whole-number-let-by', lambda: swap(core,"/^[0-9]+$/.test(flag.trim()) ? Number(flag.trim()) : NaN","flag.trim() !== '' ? Number.parseFloat(flag) : 930")),
 ('09-a-figure-under-930-let-by', lambda: drop(core,"if (figure < leastMb) throw")),
 ('10-a-disk-that-cannot-be-read-let-by', lambda: drop(core,"The free disk of the machine could not be read, and this run needs")),
 ('11-free-disk-under-the-figure-let-by', lambda: drop(core,"if (free < figure) throw")),
 ('12-the-stop-line-at-400', lambda: swap(core,"if (readable && free >= floor.stopMb) return null;","if (readable && free >= floor.stopMb - 100) return null;")),
 ('13-a-folder-that-holds-files-let-by', lambda: drop(core,"if (!entries.length) return null;") or swap(core,"export function floorFolderFault({ folder, entries }) {","export function floorFolderFault({ folder, entries }) {\n  if (entries.length >= 0) return null;")),
 ('14-a-second-run-let-by', lambda: swap(core,"|| !alive(note.pid)) return null;","|| alive(note.pid)) return null;")),
 ('15-the-tool-clears-the-folder-under-the-floor', lambda: swap(tool,"if (!floor) rmSync(framesDir","rmSync(framesDir")),
 ('16-the-tool-does-not-ask-the-watch-in-the-loop', lambda: drop(tool,"if (watch && watch.before(place, index)) break;")),
 ('17-the-tool-removes-frames-after-a-fault-under-the-floor', lambda: drop(tool,"      throw error;")),
 ('18-the-tool-hands-the-floor-a-figure-of-the-flag', lambda: swap(tool,"freeMb: () => floorDisk.freeMb, memory: floorDisk?.memory,","freeMb: () => Number(flags['free-disk-gb'] ?? 1) * 1000, memory: floorDisk?.memory,")),
 ('19-the-tool-leaves-the-departure-out-of-the-record', lambda: drop(tool,"...(floor ? { diskDeparture: floorEnd.departureNow() } : {}),")),
 ('20-the-count-refusal-let-by', lambda: drop(core,"if (free - count < stop) throw")),
 ('21-the-memory-disk-held-to-500', lambda: swap(core,"const stop = memory ? memoryStopMb : stopMb;","const stop = stopMb;")),
 ('22-the-clip-counted-at-nothing', lambda: swap(core,"return Math.ceil((frames * LOWER_FLOOR.largestClipMb) / mostFrames);","return 0;")),
 ('23-the-tool-never-says-memory-disk', lambda: swap(tool,"memory: floorDisk?.memory,","memory: false,")),
 ('24-no-disk-is-known-as-memory', lambda: swap(core,"return Object.values(MEMORY_DISKS).includes(Number(type));","return false;")),
 ('25-the-tool-reads-the-repo-disk-not-the-frames-disk', lambda: swap(tool,"const s = statfsSync(at);","const s = statfsSync(rootPath());")),
 ('26-a-run-without-its-record-writes-none', lambda: drop(tool,"writeOut(`${outDir}/departure.json`")),
 ('27-the-record-leaves-out-the-clip-sum', lambda: swap(core," clipSum: clip?.sha256 ?? null,","")),
 ('28-the-record-leaves-out-the-free-disk-after', lambda: swap(core,"freeMbBefore: floor.freeMbAtStart, freeMbAfter,","freeMbBefore: floor.freeMbAtStart,")),
 ('29-the-tool-does-not-read-the-free-disk-after', lambda: swap(tool,"clip, freeMbAfter: diskAt(outDir).freeMb, fault","clip, fault")),
 ('30-the-record-leaves-out-the-count', lambda: swap(core,"floorMb: floor.figureMb, countMb: floor.countMb,","floorMb: floor.figureMb,")),
 ('31-the-fault-of-a-thrown-run-is-not-kept', lambda: drop(tool,"      floorEnd.fault = error.message;")),
 ('32-the-clip-sum-takes-frames-out-of-order', lambda: swap(core,"const list = [...files].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));","const list = [...files];")),
 ('33-a-folder-on-another-disk-let-by', lambda: drop(tool,"if (diskAt(outDir).dev !== floorDisk.dev) throw")),
 ('34-the-record-leaves-out-the-floor', lambda: swap(core,"floorMb: floor.figureMb, countMb","countMb")),
 ('35-a-run-marked-recorded-before-its-record', lambda: drop(tool,"    floorEnd.recorded = true;") or swap(tool,"  let watch = null; let floorEnd = null;","  let watch = null; let floorEnd = null; if (floorEnd) floorEnd.recorded = true;")),
]
for name,fn in breaks:
    if fn is None: continue
    fn()
    r=subprocess.run(['npm','test','--','tests/tools/seq-floor.test.mjs'],capture_output=True,text=True)
    out=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr)
    open(f'{S}/break-{name}.log','w').write(out)
    m=re.search(r'Tests\s+(.*)',out)
    print(name,'RC',r.returncode,'|',m.group(1).strip() if m else 'no count')
    shutil.copy(f'{S}/seq.mjs.good',tool); shutil.copy(f'{S}/seq-core.mjs.good',core)
