"""Swamp Temple Expedition: optional side-room iron spanner, no maps.

Blender 4.5.17 LTS, from the script worktree:
blender -b --factory-startup --python-exit-code 1 --python pipeline/blender/hands/spanner/bake.py -- <out/work/folder>
Only the selected mesh ships. Dimensions are hands.build.oldToolSizeM at
agent/side-read 86d4a06fe443f83e4a734b960459836720697efa, metres, Y up.
"""
import sys
from math import cos, sin, radians
from pathlib import Path

import bmesh
import bpy

assert bpy.app.background and bpy.app.version == (4, 5, 17)
folder = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
assert folder.is_dir() and ("out", "work") in zip(folder.parts, folder.parts[1:])
target = folder / "spanner.glb"
assert not target.exists()

# In millimetres, Z up. The pierced heel and the long open-jaw forging
# share a seam, not two overlapping solids. The ring stops at the neck.
angles = [radians(a) for a in range(30, 360, 30)]
rim = [(-77 + 23*cos(a), 23*sin(a)) for a in angles]
eye = [(-77 + 11*cos(a), 11*sin(a)) for a in angles]
outline = [
    (-46, -10), (23, -11), (36, -13), (43, -17),
    (51, -25), (60, -29), (70, -30), (82, -28),
    (92, -23), (97, -17), (96, -13), (68, -13),
    (62, -8), (62, 7), (68, 13), (99, 13),
    (100, 17), (94, 24), (84, 29), (73, 30),
    (61, 29), (52, 25), (44, 18), (36, 13),
    (23, 11), (-46, 10),
]
n = len(rim)
points = rim + eye + outline
body = [n-1, *range(2*n, len(points)), 0]
outer = list(range(n)) + body[1:-1]
hole = list(reversed(range(n, 2*n)))
caps = [body[3:-3]]
for i in range(3):
    caps.append([body[i], body[i+1], body[-i-2], body[-i-1]])
for i in range(n):
    j = (i+1) % n
    caps.append([i, j, n+j, n+i])

bm = bmesh.new()
low, high = [[bm.verts.new((x, y, z)) for x, y in points] for z in (-20, 20)]
for face in caps:
    bm.faces.new([high[i] for i in face])
    bm.faces.new([low[i] for i in reversed(face)])
for loop in (outer, hole):
    for i, j in zip(loop, loop[1:] + loop[:1]):
        bm.faces.new([low[i], low[j], high[j], high[i]])

bm.normal_update()
edges = [e for e in bm.edges if e.calc_face_angle() > 0.25]
bmesh.ops.bevel(bm, geom=edges, offset=1.7, segments=2, affect='EDGES',
                clamp_overlap=True, profile=0.5)
bmesh.ops.triangulate(bm, faces=list(bm.faces))
assert all(e.is_manifold and e.is_contiguous for e in bm.edges)
assert bm.calc_volume(signed=True) > 0

# A narrower web under the grip. Keep the upper face touching the palm;
# the two broad ends support the tool at rest on the cell floor.
for v in bm.verts:
    x, y, z = v.co
    if -47 < x < 25 and z < 0:
        v.co.z += 10
for axis, span in enumerate((0.20, 0.06, 0.04)):
    coords = [v.co[axis] for v in bm.verts]
    lo, hi = min(coords), max(coords)
    for v in bm.verts:
        v.co[axis] = span * ((v.co[axis] - lo)/(hi-lo) - 0.5)
bm.normal_update()
mesh = bpy.data.meshes.new("spanner")
bm.to_mesh(mesh)
bm.free()
mesh.update()
assert not mesh.validate()
obj = bpy.data.objects.new("spanner", mesh)
bpy.context.collection.objects.link(obj)

iron = bpy.data.materials.new("spanner-iron")
iron.diffuse_color = (0.22, 0.19, 0.16, 1)
iron.metallic = 0.34
iron.roughness = 0.72
mesh.materials.append(iron)

# Box projection gives every face a non-degenerate tangent basis. Dark
# oxide in the recesses and worn bevels use the one material throughout.
mesh.uv_layers.new(name="UVMap")
mesh.color_attributes.new(name="wear", type='FLOAT_COLOR', domain='CORNER')
# Layer creation can move Blender's corner storage. Acquire both handles
# only once the layout is final so UV writes cannot alias the colour buffer.
uv = mesh.uv_layers["UVMap"]
color = mesh.color_attributes["wear"]
for face in mesh.polygons:
    normal = face.normal
    axis = max(range(3), key=lambda k: abs(normal[k]))
    for li in face.loop_indices:
        p = mesh.vertices[mesh.loops[li].vertex_index].co
        uv.data[li].uv = tuple(0.5 + p[k]*4.9 for k in range(3) if k != axis)
        worn = 0.18 if 0.12 < abs(normal.z) < 0.96 else 0
        oxide = 0.5 + 0.5*sin(83*p.x + 49*p.y)*cos(119*p.y - 28*p.z)
        color.data[li].color = (0.72+worn, 0.72+worn-0.32*oxide, 0.68+worn-0.38*oxide, 1)

bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
bpy.context.view_layer.objects.active = obj
result = bpy.ops.export_scene.gltf(
    filepath=str(target), export_format='GLB', use_selection=True,
    export_yup=True, export_apply=True, export_tangents=True,
    export_vertex_color='ACTIVE', export_all_vertex_colors=True,
    export_active_vertex_color_when_no_material=True,
    export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
assert result == {'FINISHED'} and target.stat().st_size < 10_000_000
print(target, len(mesh.polygons), "triangles", target.stat().st_size, "bytes")
