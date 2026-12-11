# Reads the rows of a slow-set run (gates/<name>/ROWS.txt, written by probe/slow-set.sh and slow-set-rest.sh) and the
# logs of its files; prints the reading: counts, every file's seconds beside the list's, the reds by their logs.
import re, sys, os
G = sys.argv[1]
strip = lambda s: re.sub(r'\x1b\[[0-9;]*m', '', s)
rows = {}
for line in open(f'{G}/ROWS.txt'):
    m = re.match(r'(\d\d) RC (\d+)(?: green| RED)?\s+(\d+) s \(listed (\S+) s\)\s+(\S+)\s+\[(.*?)\]\s+(\S+) to (\S+)\s+disk (\d+) MB(.*)', line.rstrip('\n'))
    rows[int(m.group(1))] = dict(rc=int(m.group(2)), secs=int(m.group(3)), listed=m.group(4), file=m.group(5), words=m.group(6), began=m.group(7), ended=m.group(8), disk=m.group(9), note=m.group(10).strip())
listed = [l.split()[:2] for l in open(f'{G}/LIST.txt')]
files_green = files_red = passed = failed = total = other = 0
out = []; reds = []; twice = []; nocount = []
PICK = set(int(x) for x in sys.argv[2].split()) if len(sys.argv) > 2 else None
for k, (f, ls) in enumerate(listed, 1):
    if PICK is not None and k not in PICK: continue
    log = strip(open(f'{G}/files/{k:02d}.log').read()) if os.path.exists(f'{G}/files/{k:02d}.log') else None
    if log is None: out.append(f'{k:02d}  NOT RUN  {f} (listed {ls} s)'); continue
    cw = [l.strip() for l in log.split('\n') if re.match(r'\s+Tests\s', l)]
    fw = [l.strip() for l in log.split('\n') if re.match(r'\s+Test Files\s', l)]
    words = re.sub(r'\s+', ' ', cw[-1]) if cw else 'no count line'
    r = rows.get(k)
    p = int(m.group(1)) if (m := re.search(r'(\d+) passed', words)) else 0
    fl = int(m.group(1)) if (m := re.search(r'(\d+) failed', words)) else 0
    t = int(m.group(1)) if (m := re.search(r'\((\d+)\)', words)) else 0
    passed += p; failed += fl; total += t; other += t - p - fl
    if not cw: nocount.append(f)
    green = bool(fw) and 'failed' not in fw[-1] and 'passed' in fw[-1] and fl == 0
    if r is not None and r['rc'] != 0: green = False
    if green: files_green += 1
    else: files_red += 1; reds.append((k, f, log))
    if r is None:
        d = re.search(r'Duration\s+([\d.]+)s', log)
        out.append(f'{k:02d}  RC not caught (slip 63)  {d.group(1) if d else "?"} s by its own log (listed {ls} s)  {f}  [{words}]  {"green" if green else "RED"}')
    else:
        tw = ls.isdigit() and r['secs'] > 2 * int(ls)
        if tw: twice.append(f'{f}: {r["secs"]} s (listed {ls} s), {"green" if green else "RED"}')
        out.append(f'{k:02d}  RC {r["rc"]}  {r["secs"]} s (listed {ls} s)  {f}  [{words}]  {r["began"]} to {r["ended"]}  disk after {r["disk"]} MB  {"green" if green else "RED"}{"  MORE THAN TWICE LISTED" if tw else ""}{"  " + r["note"].replace("MORE THAN TWICE LISTED", "").strip() if r["note"].replace("MORE THAN TWICE LISTED", "").strip() else ""}')
print(f'FILES: {files_green} passed of {len(PICK) if PICK is not None else len(listed)}{" (the slice " + " ".join(str(x) for x in sorted(PICK)) + " of the " + str(len(listed)) + " of the list)" if PICK is not None else ""}; {files_red} red.')
print(f'CASES: {passed} passed of {total}; {failed} failed; {other} neither (skipped, expected to fail or the like), by the count line of each file summed.')
print(f'Seconds of the files summed: {sum(r["secs"] for r in rows.values())} s in {len(rows)} rows (the list sums {sum(int(l) for _, l in listed if l.isdigit())} s over the files it gives a number).')
print('MORE THAN TWICE ITS LISTED SECONDS: ' + ('; '.join(twice) if twice else 'none'))
if nocount: print('NO COUNT LINE: ' + '; '.join(nocount))
print('\nTHE REDS, each case by its title and its first fault line:')
for k, f, log in reds:
    print(f'- file {k:02d} {f}')
    L = log.split('\n')
    for i, l in enumerate(L):
        if re.match(r'\s*FAIL\s', l):
            fault = next((x for x in L[i+1:i+6] if x.strip()), '')
            where = next((x.strip() for x in L[i+1:i+200] if re.match(r'\s*❯ \S+:\d+:\d+', x)), '')
            print(f'    case: {re.sub(r"^\s*FAIL\s+\S+\s+", "", l)[:400]}\n    first fault line: {fault[:300]}\n    at: {where}')
if not reds: print('- none')
print('\nEVERY FILE, in the list\'s order:')
print('\n'.join(out))
