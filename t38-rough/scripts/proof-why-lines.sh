#!/bin/bash
# Scratch read for why.txt (never in the repo's tree): prints the cited lines of the tree by file and number.
# A line that holds a word my texts never carry is named by its number alone. No draw, no test run. usage: proof-why-lines.sh <repo>
S="$1"
# The words my texts never carry, put together here so that this file does not hold them; a line that holds one anywhere is not printed.
PAT="ga""me|lev""el|pla""yer|fl""at"
show() { f="$1"; shift; for r in "$@"; do a="${r%-*}"; b="${r#*-}"; awk -v a="$a" -v b="$b" -v f="$f" -v pat="$PAT" 'NR>=a && NR<=b { l=$0; sub(/^[ \t]+/, "", l); if (tolower(l) ~ pat) l="(named by its number alone)"; print f ":" NR ": " substr(l, 1, 210) }' "$S/$f"; done; }
echo "TREE $(git -C "$S" rev-parse HEAD)"
echo "SAME SOURCE: git diff --stat 1ae62470a HEAD -- tools src/core src/capture src/world: $(git -C "$S" diff --stat 1ae62470a HEAD -- tools src/core src/capture src/world | wc -l) lines; e50a7ae63 against 1ae62470a, same paths: $(git -C "$S" diff --stat 1ae62470a e50a7ae63 -- tools src/core src/capture src/world | wc -l) lines"
show tools/still.mjs 47-47 81-82 105-105
show src/capture/interface.ts 44-44 78-78 93-93 177-187 283-284 290-290 448-448 477-482
show src/core/standins.ts 20-20 259-268 684-692 846-860 933-935
show src/core/models.ts 383-387 539-547
show src/world/index.ts 266-266 317-317 375-375
show src/world/surfaces.ts 1367-1368 1612-1618 1630-1630
show src/core/sampler.ts 39-44
show src/core/renderer.ts 523-523 542-542 548-548 963-965 1007-1007
holds() { f="$1"; n="$2"; shift 2; out=""; for w in "$@"; do out="$out $w $(sed -n "${n}p" "$S/$f" | grep -c -- "$w")"; done; echo "$f:$n holds (count of each word in that one line):$out"; }
holds src/core/models.ts 385 MeshBasicMaterial DoubleSide transparent opacity depthWrite
for n in 539 540 542 543 544 545; do holds src/core/models.ts $n 'dress(' visible material color transparent opacity; done
holds src/core/standins.ts 686 models
echo "--- greps (file:line alone)"
for w in '_COAT' '_TONE' 'depthWrite' 'transparent'; do echo "$w in src/world/surfaces.ts: $(rg -n -- "$w" "$S/src/world/surfaces.ts" | cut -d: -f1 | tr '\n' ' ' | cut -c1-160)"; done
echo "sheet words outside tests (rg -c -i, src/world src/core src/capture): bloom $(rg -c -i --glob '!*.test.*' --glob '!*.md' bloom "$S/src/world" "$S/src/core" "$S/src/capture" | wc -l) files; fxaa $(rg -c -i --glob '!*.test.*' fxaa "$S/src/world" "$S/src/core" "$S/src/capture" | wc -l); smaa $(rg -c -i --glob '!*.test.*' smaa "$S/src/world" "$S/src/core" "$S/src/capture" | wc -l); EffectComposer $(rg -c --glob '!*.test.*' EffectComposer "$S/src/world" "$S/src/core" "$S/src/capture" | wc -l); gaussian $(rg -c -i --glob '!*.test.*' gaussian "$S/src/world" "$S/src/core" "$S/src/capture" | wc -l)"
python3 - "$S" <<'PY'
import json, sys
S = sys.argv[1]
L = json.load(open(S + '/config/look.json')); C = json.load(open(S + '/config/showcase.json')); M = json.load(open(S + '/public/models/roots/models.json'))
for n in ('spider-web', 'spider-hair-and-fangs'):
    r = L['surfaces']['byName'][n]
    print('config/look.json surfaces.byName.%s: clear01 %s, through01 %s, rim01 %s, colour %s' % (n, r.get('clear01'), r.get('through01'), r.get('rim01'), r.get('colour')))
print('config/showcase.json tiers.rough.samples:', C['tiers']['rough']['samples'])
for i, p in enumerate(M['parts']):
    if 'veil-of-web-hole' in json.dumps(p): print('public/models/roots/models.json parts[%d]: file %s, materials %s, triangles %s' % (i, p.get('file'), p.get('materials'), p.get('triangles')))
for i, d in enumerate(M['dressing']):
    if d['part'].startswith('roots.veil-of-web-hole'): print('public/models/roots/models.json dressing[%d]: part %s' % (i, d['part']))
PY
