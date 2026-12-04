# Builds the stone of the gate (the temple front's tiers, top blocks, jambs, lintel and the wall above it, the
# forecourt's paving and the sill) from world/layout.json and config/showcase.json, as binary glTF
# (kit/03-METHOD.md, The places and Hero things: by Blender script; kit/06-ASSETS.md, Built assets: the script is the recipe).
#   blender -b --python pipeline/blender/gate/stone.py -- --out <folder>
# It is the hall of roots' script (pipeline/blender/roots/build.py), run for this unit with this folder's
# stone-shapes.json: one way of laying stone for every room of the temple. Lives only on the bake branch.
# The dressing of the temple front (roots, limbs, moss, far trunks, the roof tree) is another script's
# (pipeline/blender/gate/RECIPE.md names it); this one makes none of it.
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
HALL = os.path.abspath(os.path.join(HERE, '..', 'roots', 'build.py'))
if '--shapes' not in sys.argv: sys.argv += ['--shapes', os.path.join(HERE, 'stone-shapes.json')]
# The hall's script takes its unit from the folder of the file it runs as: it runs as a file of this folder.
exec(compile(open(HALL, encoding='utf8').read(), HALL, 'exec'), {'__file__': os.path.join(HERE, 'stone.py'), '__name__': '__main__'})
