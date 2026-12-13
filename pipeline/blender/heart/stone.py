# Builds the stone of the heart (the steps up, the passage, the round chamber's wall and paving, the piers, the altar,
# the stepping slabs and the two fallen carved pieces) from world/layout.json and config/showcase.json, as binary glTF
# (kit/03-METHOD.md, The places and Hero things: by Blender script; kit/06-ASSETS.md, Built assets: the script is the recipe).
#   blender -b --python pipeline/blender/heart/stone.py -- --out <folder>
# It is the hall of roots' script (pipeline/blender/roots/build.py), run for this unit with this folder's
# stone-shapes.json: one way of laying stone for every room of the temple. Lives only on the bake branch.
# The tree's crown is another script's (build.py in this folder; RECIPE.md names it); the tree, the roots, the idol
# and the waters are not made here.
import json, os, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
HALL = os.path.abspath(os.path.join(HERE, '..', 'roots', 'build.py'))
if '--shapes' not in sys.argv:
    SHAPES = os.path.join(HERE, 'stone-shapes.json')
    # The heart shape round, frame 3 (the deputy's note n4779 of Dec 12, 2026, terms 1 to 5): the shapes file may name keys
    # that this bake leaves out (`leftOutOfThisBake.keys`, each a path of keys with dots). The hall's script is handed the
    # shapes without them, written beside nothing of the repo (a folder of the system's own for the run); the hall's script
    # itself is not touched. A path that names no key stops the bake. Without the setting the file is handed on as it is.
    FOR = json.load(open(SHAPES, encoding='utf8')).get('leftOutOfThisBake') or {}
    LEFT, MOVED, SET = FOR.get('keys') or [], FOR.get('moved') or {}, FOR.get('set') or {}
    # Frame 4 of the same round (the deputy's note n4788, way 2): beside `keys` the setting may name keys that this bake
    # reads under another name (`moved`: from a path to a path) and keys whose value this bake takes from the setting
    # (`set`: a path and its value). In that order: moved, set, left out. Nothing else of the shapes is changed.
    if LEFT or MOVED or SET:
        S = json.load(open(SHAPES, encoding='utf8'))
        def place(path, must=True):
            o = S; keys = path.split('.')
            for k in keys[:-1]: o = o[k]
            if must and keys[-1] not in o: raise SystemExit(f'leftOutOfThisBake: no key {path} in {SHAPES}')
            return o, keys[-1]
        for src, dst in MOVED.items():
            o, k = place(src); o2, k2 = place(dst, must=False)
            if k2 in o2: raise SystemExit(f'leftOutOfThisBake.moved: {dst} is there already in {SHAPES}')
            o2[k2] = o.pop(k)
        for path, value in SET.items():
            o, k = place(path); o[k] = value
        for path in LEFT:
            o, k = place(path); del o[k]
        SHAPES = os.path.join(tempfile.mkdtemp(prefix='heart-stone-shapes-'), 'stone-shapes.json')
        open(SHAPES, 'w', encoding='utf8').write(json.dumps(S)); print('LEFT OUT OF THIS BAKE', LEFT, 'MOVED', MOVED, 'SET', SET)
    sys.argv += ['--shapes', SHAPES]
# The hall's script takes its unit from the folder of the file it runs as: it runs as a file of this folder.
exec(compile(open(HALL, encoding='utf8').read(), HALL, 'exec'), {'__file__': os.path.join(HERE, 'stone.py'), '__name__': '__main__'})
