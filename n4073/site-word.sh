#!/bin/bash
# note n4073: builds the site's scripts (no copy of the public folder) from out/work/wt-far2 into out/work/n4073/<name>-dist and
# searches every built file for /Brandon/i as tests/core/site.test.mjs line 235 does (all but assets/_virtual_showcase-world-*.js).
R=/home/user/workspace/ste; T=$R/out/work/wt-far2; O=$R/out/work/n4073; N=${1:?name}
[ -e "$O/$N.head" ] && { echo "name used: $N"; exit 2; }
pgrep -af 'vitest|vite.js|tsc ' | grep -v pgrep && { echo "a process of an earlier start lives"; exit 2; }
FREE=$(df -m /home/user | tail -1 | awk '{print $4}'); [ "$FREE" -lt 600 ] && { echo "free $FREE MB"; exit 2; }
CMD="node node_modules/vite/bin/vite.js build --config $O/vite.scripts.config.ts --outDir $O/$N-dist --emptyOutDir --logLevel error"
{ echo "WHO: scenes_far_builder (far), note n4073"; echo "START: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "TREE: $T"; echo "BRANCH: $(git -C $T rev-parse --abbrev-ref HEAD)"; echo "HEAD: $(git -C $T rev-parse HEAD)"; echo "git status --short: $(git -C $T status --short | tr '\n' ';')"; echo "free before: $FREE MB"; echo "COMMAND: (cd $T && $CMD) ; then the search by code below"; } > "$O/$N.head"
(cd "$T" && $CMD) > "$O/$N.raw.log" 2>&1; RC=$?
python3 - "$O/$N-dist" >> "$O/$N.raw.log" 2>&1 <<'PY'
import os, re, sys
d = sys.argv[1]; n = 0; hits = []
for at, _, names in os.walk(d):
    for name in sorted(names):
        p = os.path.join(at, name); rel = os.path.relpath(p, d); n += 1
        text = open(p, 'rb').read().decode('utf8', 'replace')
        if re.match(r'^assets/_virtual_showcase-world-[\w-]+\.js$', rel): print(f'left out, as the test leaves it: {rel}'); continue
        for m in re.finditer(r'Brandon', text, re.I): hits.append(f'{rel}: ...{text[max(0, m.start()-70):m.end()+12]}...')
print(f'files in the built site (scripts; no public folder): {n}; size {sum(os.path.getsize(os.path.join(a, x)) for a, _, ns in os.walk(d) for x in ns)} B')
print(f'matches of /Brandon/i: {len(hits)}')
for h in hits: print(h.replace('\n', ' '))
sys.exit(1 if hits else 0)
PY
RC2=$?
{ echo "RC of the build: $RC"; echo "RC of the search (1 = the word is found): $RC2"; echo "END: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "free after: $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "git status --short after: $(git -C $T status --short | tr '\n' ';')"; } > "$O/$N.end"
tail -12 "$O/$N.raw.log" | cut -c1-300; cat "$O/$N.end"
