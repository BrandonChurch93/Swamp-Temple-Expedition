# lay-take.py <take folder> <bake branch> <bake commit> <old folder name> <new folder name>: lays a take of the spider's built body
# on the tree as it stands: the two files, body.json as the record wrote it (the note and `under` of the standing file kept), and the
# script's branch and commit in model.json and parts.json. The texts of model.json's note and of the recipe are the caller's; so is
# parts/PARTS.json (node tools/parts.mjs). Every path is read from body.json and config/showcase.json's own reading of it is left alone.
import sys, json, shutil, re
S = '/home/user/workspace/ste'
take, branch, commit, old, new = sys.argv[1:6]
bp = f'{S}/src/creatures/spider/body.json'
cur = open(bp, encoding='utf8').read().split('\n'); rec = open(f'{take}/full/spider.body.json', encoding='utf8').read().split('\n')
assert cur[1].lstrip().startswith('"note"') and cur[2].lstrip().startswith('"under"') and rec[0] == '{'
open(bp, 'w', encoding='utf8').write('\n'.join([rec[0], cur[1], cur[2]] + rec[1:]))
body = json.load(open(bp, encoding='utf8'))
under = f'{S}/{body["under"]}/models/spider'
shutil.copyfile(f'{take}/full/spider.glb', f'{under}/spider.glb'); shutil.copyfile(f'{take}/thin/spider.glb', f'{under}/spider.rough.glb')
for name in ('model.json', 'parts.json'):
    p = f'{S}/src/creatures/spider/{name}'; t = open(p, encoding='utf8').read()
    m = json.load(open(f'{S}/src/creatures/spider/model.json', encoding='utf8'))['script'] if name == 'model.json' else None
    if m: was_branch, was_commit = m['branch'], m['commit']
    n1 = t.count(f'"branch": "{was_branch}"'); n2 = t.count(f'"commit": "{was_commit}"')
    t = t.replace(f'"branch": "{was_branch}"', f'"branch": "{branch}"').replace(f'"commit": "{was_commit}"', f'"commit": "{commit}"')
    if name == 'model.json': n3 = t.count(f'/{old}/'); t = t.replace(f'/{old}/', f'/{new}/'); print(name, n1, n2, n3)
    else: print(name, n1, n2)
    open(p, 'w', encoding='utf8').write(t)
print('was', was_branch, was_commit)
