# Builds the stone of the log run (the floor slabs, the two walls, the roof slabs, the two wall piers and the beam
# between them) from world/layout.json and config/showcase.json, as binary glTF
# (kit/03-METHOD.md, The places: by Blender script; kit/06-ASSETS.md, Built assets: the script is the recipe).
#   blender -b --python pipeline/blender/logrun/stone.py -- --out <folder>
# It is the hall of roots' script (pipeline/blender/roots/build.py, scenes_far_builder's, merged here from
# agent/scenes-far-bake), run for this unit with this folder's stone-shapes.json: one way of laying stone for
# every room of the temple. Lives only on the bake branch. The three spiked logs and their ropes are not made
# here: they stay stand-ins, posed by the walk's state.
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
HALL = os.path.abspath(os.path.join(HERE, '..', 'roots', 'build.py'))
if '--shapes' not in sys.argv: sys.argv += ['--shapes', os.path.join(HERE, 'stone-shapes.json')]
# The hall's script takes its unit from the folder of the file it runs as: it runs as a file of this folder.
exec(compile(open(HALL, encoding='utf8').read(), HALL, 'exec'), {'__file__': os.path.join(HERE, 'stone.py'), '__name__': '__main__'})
