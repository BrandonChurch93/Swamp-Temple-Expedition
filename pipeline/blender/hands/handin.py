# The hand-in of a chosen take: the files the bake wrote are copied to where config/showcase.json names them
# (hands.build.models), and two records are written beside the code that reads them: src/hands/skin.json (what
# the rig reads of each hand: the turns of its bones open and shut, the grip) and src/hands/model.json (the
# record: the branch and the commit of the scripts, the commands, the bytes and the sha256 of each file).
# Plain Python: it reads and writes files and never opens Blender.
#   python3 pipeline/blender/hands/handin.py <folder of the hand's take> <folder of the tools' take, or -> <root of the tree that takes them> <the folder of that tree the site is served from> <branch> <commit>
# Only the files hands.build.models names are copied: a thing the config does not name yet stays on its bake branch.
import hashlib, json, os, shutil, sys

def main(hand, tools, root, served, branch, commit):
    tools = None if tools == '-' else tools
    config = json.load(open(os.path.join(root, 'config', 'showcase.json')))
    models = config['hands']['build']['models']; under = os.path.join(root, served)
    made = {'handRight': os.path.join(hand, 'hand-right.glb'), 'handLeft': os.path.join(hand, 'hand-left.glb')}
    if tools: made.update({k: os.path.join(tools, k + '.glb') for k in ('machete', 'sheath', 'lantern')})
    files = {}
    for key, src in made.items():
        if key not in models: continue
        dst = os.path.join(under, models[key]); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst)
        files[key] = {'bytes': os.path.getsize(dst), 'sha256': hashlib.sha256(open(dst, 'rb').read()).hexdigest()}
    r6 = lambda v: [round(float(x), 6) for x in v]
    hands = {}
    for side in ('right', 'left'):
        rec = json.load(open(os.path.join(hand, 'hand-%s.nodes.json' % side)))
        hands[side] = {'open': {k: r6(q) for k, q in rec['turns']['open'].items()}, 'closed': {k: r6(q) for k, q in rec['turns']['closed'].items()},
                       'grip': {'centre': r6(rec['grip']['centre']), 'axis': r6(rec['grip']['axis']), 'radiusM': rec['grip']['radiusM']}}
    right = json.load(open(os.path.join(hand, 'hand-right.nodes.json')))
    skin = {'note': 'What the rig (./rig.ts) reads of the two built hands, and nothing else: this file goes onto the page, its record ./model.json does not. Written by the hand-in script from what the bake wrote beside each file (hand-right.nodes.json, hand-left.nodes.json); ./model.json names the scripts and their commit. No path of a file stands here: the paths are the config\'s, hands.build.models.',
            'turnsNote': 'For each hand, the turn of every bone of its skin with the hand open and with the hand shut round a grip of hands.build.macheteGripM, each as [x, y, z, w] in the frame of the bone\'s parent, as the file holds a node (the turn at rest is inside it). The left hand is the right one mirrored, as a file of its own.',
            'gripNote': right['grip']['note'],
            'hands': hands}
    json.dump(skin, open(os.path.join(root, 'src', 'hands', 'skin.json'), 'w'), indent=1); open(os.path.join(root, 'src', 'hands', 'skin.json'), 'a').write('\n')
    tool_rec = json.load(open(os.path.join(tools, 'tools.nodes.json'))) if tools else {}
    record = {'note': 'The record of the built hands and of the things they hold (kit/06-ASSETS.md, Built assets: the script is the recipe). The files are written by the scripts named here, which live only on their bake branch and are never merged into main; this record names that branch and its commit, the commands, and the bytes the scripts wrote. To make the files again: check out the commit on its branch, run each command from the root, then the hand-in. The words of the recipe stand in RECIPE.md beside the files.',
              'branch': branch, 'commit': commit,
              'scripts': ['pipeline/blender/hands/build.py', 'pipeline/blender/hands/proportions.json', 'pipeline/blender/hands/mirror.py', 'pipeline/blender/hands/tools.py', 'pipeline/blender/hands/tools.json', 'pipeline/blender/hands/handin.py'],
              'commands': ['<blender 4.5.17> -b --python pipeline/blender/hands/build.py -- --out <take>/model', 'python3 pipeline/blender/hands/mirror.py <take>/model',
                           'sh pipeline/blender/hands/render-tools.sh <blender 4.5.17> <tools take>', 'python3 pipeline/blender/hands/handin.py <take>/model <tools take, or -> <root> <served folder> <branch> <commit>'],
              'files': files,
              'hand': {k: right[k] for k in ('vertices', 'triangles', 'boxM', 'handBoxM', 'masks')}, 'bones': [b['name'] for b in right['bones']],
              'tools': {k: v for k, v in tool_rec.items() if k != 'unit'}}
    json.dump(record, open(os.path.join(root, 'src', 'hands', 'model.json'), 'w'), indent=1); open(os.path.join(root, 'src', 'hands', 'model.json'), 'a').write('\n')
    print('HANDIN', json.dumps(files))

main(*sys.argv[1:7])
