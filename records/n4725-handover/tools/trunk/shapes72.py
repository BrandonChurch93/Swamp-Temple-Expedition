# The heart's take 72 (the trunk): lays the take's numbers into the bake tree's stone-shapes.json, from the file as the bake branch's head holds it
# (so that a second trial starts from the same text). Text replacements, each asserted to stand once; the file's layout is kept.
#   python3 shapes72.py <ABS json of the numbers>      (cwd: out/work/wt-bake)
import json, subprocess, sys, os
assert os.getcwd().endswith('/out/work/wt-bake')
N = json.load(open(sys.argv[1])); p = 'pipeline/blender/heart/stone-shapes.json'
s = subprocess.run(['git', 'show', 'HEAD:' + p], capture_output=True, text=True, check=True).stdout
def rep(a, b):
    global s; assert s.count(a) == 1, a; s = s.replace(a, b)
old = json.loads(s)['tree']
for k, v in N['tree'].items(): rep(' "%s": %s,\n' % (k, json.dumps(old[k])), ' "%s": %s,\n' % (k, json.dumps(v)))
f0 = '"fine": ' + json.dumps(old['fine']); fine = dict(old['fine']); fine.update(N['fine']); rep(f0, '"fine": ' + json.dumps(fine))
if 'trunkFinestToM' in N: rep('  "trunkFineToM": %s,\n' % json.dumps(old['trunkFineToM']), '  "trunkFineToM": %s,\n  "trunkFinestToM": %s,\n  "trunkFinestStepM": %s,\n' % (json.dumps(old['trunkFineToM']), json.dumps(N['trunkFinestToM']), json.dumps(N['trunkFinestStepM'])))
if N.get('treeNew'): rep('  "barkBreak01": %s,\n' % json.dumps(N['tree'].get('barkBreak01', old['barkBreak01'])), '  "barkBreak01": %s,\n' % json.dumps(N['tree'].get('barkBreak01', old['barkBreak01'])) + ''.join('  "%s": %s,\n' % (k, json.dumps(v)) for k, v in N['treeNew'].items()))
if N.get('note'): rep(' "tree": {"take66Note": ', ' "tree": {"take72Note": %s, "take66Note": ' % json.dumps(N['note']))
if N.get('holdTone'): rep(' "tone": {"plate01"', ' "toneOfTakes49To66": {"plate01"')   # the scratch tone of takes 49 to 66 held aside under another key: the script reads `tone` alone, so the tree's files carry none, as main's do
new = json.loads(s)['tree']; open(p, 'w').write(s)
print({k: (old.get(k), new.get(k)) for k in list(N['tree']) + list(N.get('treeNew', {})) + ['trunkFinestToM', 'trunkFinestStepM', 'tone']}); print({k: (old['fine'][k], new['fine'][k]) for k in N['fine']})
