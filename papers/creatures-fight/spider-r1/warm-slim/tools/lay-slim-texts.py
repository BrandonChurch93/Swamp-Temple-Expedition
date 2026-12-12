# lay-slim-texts.py: the words of model.json's note and of the recipe for trial 71 (the slimmer legs), after lay-take.py.
import json
S = '/home/user/workspace/ste'
body = json.load(open(f'{S}/src/creatures/spider/body.json', encoding='utf8')); model = json.load(open(f'{S}/src/creatures/spider/model.json', encoding='utf8'))
short = model['script']['commit'][:8]; branch = model['script']['branch']
pts, thin = body['coat']['count'], body['thin']['coat']['count']
p = f'{S}/src/creatures/spider/model.json'; t = open(p, encoding='utf8').read()
old = 'The take is the body of 07eddffd of the bake branch agent/creatures-bake-spider-r1, packed by its pack.py (the fortieth take, trial 70 of the bake, whose'
new = (f'The take is the body of {short} of the bake branch {branch}, packed by its pack.py (trial 71 of the bake, a take for the deputy\'s look and no hand-in, on the deputy\'s note n4433 of Dec 12, 2026, point 5, where the reviewer\'s look at the rear beside S08 read every limb thick: the legs slimmer, one step, legs.radiusThick 1.8 for 2.2 in the bake\'s table, the thigh\'s skin 0.282 m across at its thickest where it was 0.345 m; no bone and no joint added or moved, 28 bones as before; {pts:,} points in the skin and {thin:,} in the thinner file; on the take of 07eddffd of the bake branch agent/creatures-bake-spider-r1, of which the rest of this sentence tells: the fortieth take, trial 70 of the bake, whose')
assert t.count(old) == 1; open(p, 'w', encoding='utf8').write(t.replace(old, new))
p = f'{S}/pipeline/blender/spider/RECIPE.md'; t = open(p, encoding='utf8').read()
a = 'and on Dec 11, 2026, for the take of `07eddffd` of the branch `agent/creatures-bake-spider-r1`, packed by `pack.py`'
b = f'on Dec 11, 2026, and on Dec 12, 2026, for the take of `{short}` of the branch `{branch}` (trial 71, a take for the deputy\'s look and no hand-in), packed by `pack.py`'
c = 'it holds the takes before it: `71785dba`'; d = 'it holds the takes before it: `07eddffd`, `71785dba`'
e = '- branch `agent/creatures-bake-spider-r1`, commit `07eddffd`: the fortieth take'
f = (f'- branch `{branch}`, commit `{short}`: trial 71, a take for the deputy\'s look and no hand-in (the legs slimmer, one step: `legs.radiusThick` 1.8 for 2.2 in `proportions.json`, a leg\'s thickest radius as a multiple of the config\'s leg thickness, so that the thigh\'s skin is 0.282 m across at its thickest where it was 0.345 m; a hair\'s length goes with the radius; no bone and no joint added or moved), laid on the deputy\'s note n4433 of Dec 12, 2026, point 5, as a commit of its own that one revert takes back, on the take of the next line.\n' + e)
for x, y in ((a, b), (c, d), (e, f)):
    assert t.count(x) == 1, x; t = t.replace(x, y)
open(p, 'w', encoding='utf8').write(t)
print(short, branch, pts, thin)
