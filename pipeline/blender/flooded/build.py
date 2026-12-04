# Builds the stone of the flooded room (area 7) that the hall of roots shows through its way on: the stair mouth and what
# stands behind it (the lead's note n2482, Dec 4, 2026, 1:35 PM MT). The script is the hall's: pipeline/blender/roots/build.py
# builds the unit whose folder its file lies in, so this file runs it as a file of this folder, with shapes.json beside it.
#   blender -b --python pipeline/blender/flooded/build.py -- --out <folder>
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
import bpy, os

HERE = os.path.dirname(os.path.abspath(__file__))
HALLS = os.path.join(HERE, '..', 'roots', 'build.py')
exec(compile(open(HALLS, encoding='utf8').read(), HALLS, 'exec'), {'__file__': os.path.abspath(__file__), '__name__': '__main__'})
