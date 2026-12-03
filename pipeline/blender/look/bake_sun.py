# The light bake of one group, `sun`, run inside Blender with no window:
#   blender -b --factory-startup --python bake_sun.py -- <job.json>
# bake.mjs writes the job and the mesh (the heavy test scene's pieces, already in Blender's frame,
# with their second UV set); this script builds the scene, path-traces the light alone into a float
# image, reads the image by code, and saves it in each format the job names. It opens no window and
# shows no picture. Nothing here ships.
import bpy
import hashlib
import json
import math
import os
import sys
import time

import numpy as np
from mathutils import Vector

job_path = sys.argv[sys.argv.index('--') + 1]
with open(job_path, 'r', encoding='utf8') as f:
    job = json.load(f)
mesh_dir = job['meshDir']
out_dir = job['outDir']
size = int(job['size'])
seconds = {}
clock = time.perf_counter  # for the report of how long a step took; it reaches no pixel
t_start = clock()

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# The renderer: Cycles on the CPU, a fixed count of samples, a fixed seed, a fixed count of threads.
scene.render.engine = 'CYCLES'
cy = scene.cycles
cy.device = 'CPU'
cy.samples = int(job['samples'])
cy.use_adaptive_sampling = False
cy.seed = int(job['seed'])
cy.use_animated_seed = False
cy.use_denoising = bool(job['denoise'])
if job['denoise']:
    cy.denoiser = 'OPENIMAGEDENOISE'
scene.render.threads_mode = 'FIXED'
scene.render.threads = int(job['threads'])
scene.view_settings.view_transform = 'Raw'
scene.view_settings.look = 'None'
scene.display_settings.display_device = 'sRGB'

# Nothing lit but by the sun: a black world, no sky.
world = bpy.data.worlds.new('black')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.0, 0.0, 0.0, 1.0)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.0
scene.world = world

# The pieces: one mesh, read from the arrays bake.mjs wrote.
co = np.fromfile(os.path.join(mesh_dir, 'co.f32'), dtype=np.float32)
tri = np.fromfile(os.path.join(mesh_dir, 'tri.u32'), dtype=np.uint32).astype(np.int32)
uv = np.fromfile(os.path.join(mesh_dir, 'uv.f32'), dtype=np.float32).reshape(-1, 2)
albedo = np.fromfile(os.path.join(mesh_dir, 'albedo.f32'), dtype=np.float32).reshape(-1, 3)
smooth = np.fromfile(os.path.join(mesh_dir, 'smooth.u8'), dtype=np.uint8)
n_points = co.size // 3
n_tris = tri.size // 3

mesh = bpy.data.meshes.new('pieces')
mesh.vertices.add(n_points)
mesh.vertices.foreach_set('co', co)
mesh.loops.add(n_tris * 3)
mesh.loops.foreach_set('vertex_index', tri)
mesh.polygons.add(n_tris)
mesh.polygons.foreach_set('loop_start', np.arange(0, n_tris * 3, 3, dtype=np.int32))
mesh.polygons.foreach_set('loop_total', np.full(n_tris, 3, dtype=np.int32))
mesh.polygons.foreach_set('use_smooth', smooth.astype(bool))
layer = mesh.uv_layers.new(name='light')
layer.data.foreach_set('uv', uv[tri].astype(np.float32).ravel())
colour = mesh.color_attributes.new('albedo', 'FLOAT_COLOR', 'POINT')
rgba = np.ones((n_points, 4), dtype=np.float32)
rgba[:, :3] = albedo
colour.data.foreach_set('color', rgba.ravel())
mesh.update(calc_edges=True)
changed = mesh.validate()
pieces = bpy.data.objects.new('pieces', mesh)
scene.collection.objects.link(pieces)

image = bpy.data.images.new('sun', size, size, alpha=True, float_buffer=True)
image.generated_color = (0.0, 0.0, 0.0, 0.0)
image.colorspace_settings.name = 'Non-Color'

material = bpy.data.materials.new('pieces')
material.use_nodes = True
nodes = material.node_tree.nodes
links = material.node_tree.links
nodes.clear()
out = nodes.new('ShaderNodeOutputMaterial')
diffuse = nodes.new('ShaderNodeBsdfDiffuse')
attribute = nodes.new('ShaderNodeAttribute')
attribute.attribute_name = 'albedo'
links.new(attribute.outputs['Color'], diffuse.inputs['Color'])
links.new(diffuse.outputs['BSDF'], out.inputs['Surface'])
target = nodes.new('ShaderNodeTexImage')
target.image = image
nodes.active = target
target.select = True
mesh.materials.append(material)

# The water: one flat sheet at the water's height. It takes no texel and gives no light back (black),
# and it stops the sun from what lies under it. The engine draws the water itself, each frame.
w = job['water']
half = w['size'] / 2
water_mesh = bpy.data.meshes.new('water')
water_mesh.from_pydata([(w['centre'][0] - half, w['centre'][1] - half, w['z']), (w['centre'][0] + half, w['centre'][1] - half, w['z']),
                        (w['centre'][0] + half, w['centre'][1] + half, w['z']), (w['centre'][0] - half, w['centre'][1] + half, w['z'])], [], [(0, 1, 2, 3)])
water_material = bpy.data.materials.new('water')
water_material.use_nodes = True
wn = water_material.node_tree.nodes
wn.clear()
w_out = wn.new('ShaderNodeOutputMaterial')
w_bsdf = wn.new('ShaderNodeBsdfDiffuse')
w_bsdf.inputs['Color'].default_value = (0.0, 0.0, 0.0, 1.0)
water_material.node_tree.links.new(w_bsdf.outputs['BSDF'], w_out.inputs['Surface'])
water_mesh.materials.append(water_material)
water = bpy.data.objects.new('water', water_mesh)
scene.collection.objects.link(water)

# The one lamp: a sun, white, of strength 1. The group holds the light alone; its colour and its
# strength are numbers of the look file, applied when the groups are added together.
lamp = bpy.data.lights.new('sun', 'SUN')
lamp.energy = float(job['sun']['strength'])
lamp.color = (1.0, 1.0, 1.0)
lamp.angle = math.radians(float(job['sun']['angleDegrees']))
sun = bpy.data.objects.new('sun', lamp)
sun.rotation_euler = Vector(job['sun']['directionTo']).to_track_quat('Z', 'Y').to_euler()
scene.collection.objects.link(sun)

bpy.context.view_layer.update()
seconds['build'] = clock() - t_start

# The bake: the diffuse light, direct and indirect, without the surface's colour.
for o in scene.objects:
    o.select_set(False)
pieces.select_set(True)
bpy.context.view_layer.objects.active = pieces
bake = scene.render.bake
bake.use_pass_direct = True
bake.use_pass_indirect = True
bake.use_pass_color = False
bake.margin = int(job['margin'])
bake.use_clear = True
bake.target = 'IMAGE_TEXTURES'
cy.bake_type = 'DIFFUSE'
t_bake = clock()
bpy.ops.object.bake(type='DIFFUSE')
seconds['bake'] = clock() - t_bake

# Read by code, never opened: how many texels were written, how many are lit, and the range.
t_read = clock()
px = np.empty(size * size * 4, dtype=np.float32)
image.pixels.foreach_get(px)
px = px.reshape(size, size, 4)
rgb = px[:, :, :3]
written = px[:, :, 3] > 0
peak = rgb.max(axis=2)
lit = peak > 0
stats = {
    'texels': size * size,
    'written': int(written.sum()),
    'lit': int(lit.sum()),
    'writtenAndLit': int((written & lit).sum()),
    'max': float(rgb.max()),
    'meanOfWritten': float(rgb[written].mean()) if written.any() else 0.0,
    'meanOfLit': float(rgb[lit].mean()) if lit.any() else 0.0,
    'notFinite': int((~np.isfinite(rgb)).sum()),
    'pixelSha256': hashlib.sha256(np.ascontiguousarray(px).tobytes()).hexdigest(),
    'rgbSha256': hashlib.sha256(np.ascontiguousarray(rgb).tobytes()).hexdigest(),
}
# How uneven the light is from texel to texel inside what is lit: the mean difference between a lit
# texel and its lit neighbour to the right, over the mean of the lit. It falls as samples rise.
both = lit[:, 1:] & lit[:, :-1]
if both.any():
    step = np.abs(peak[:, 1:] - peak[:, :-1])[both]
    stats['neighbourStepOverMean'] = float(step.mean() / max(1e-12, peak[lit].mean()))
# Held against the atlas as the packing made it: a texel written outside every chart, a texel of a
# chart that was not written, and the light of each kind of piece.
owner = np.fromfile(os.path.join(mesh_dir, 'owner.u8'), dtype=np.uint8).reshape(size, size)[::-1, :]
stats['writtenOutsideAChart'] = int((written & (owner == 0)).sum())
stats['inAChartNotWritten'] = int((~written & (owner > 0)).sum())
by_kind = {}
for n, kind in enumerate(job['kinds']):
    own = owner == n + 1
    own_lit = own & lit
    by_kind[kind] = {
        'texels': int(own.sum()), 'lit': int(own_lit.sum()),
        'mean': float(peak[own].mean()) if own.any() else 0.0,
        'over0p1': int((own & (peak > 0.1)).sum()),
    }
seconds['read'] = clock() - t_read

# Save in each format the job names. A format Blender cannot write here is recorded as not made.
t_save = clock()
files = []
settings = scene.render.image_settings


def save(name, setup, source):
    path = os.path.join(out_dir, name)
    try:
        setup()
        source.save_render(path, scene=scene)
        files.append({'file': name, 'made': os.path.exists(path)})
    except Exception as error:  # the format is not there in this build
        files.append({'file': name, 'made': False, 'why': str(error).strip().split('\n')[-1]})


def exr(codec):
    def setup():
        settings.file_format = 'OPEN_EXR'
        settings.color_mode = 'RGB'
        settings.color_depth = '16'
        settings.exr_codec = codec
    return setup


for codec in job['exrCodecs']:
    save(f"sun-{size}-half-{codec.lower()}.exr", exr(codec), image)

# For the formats that hold 0 to 1 only: the light over its own largest value, and that value kept
# in the record, so the range is not lost. Linear data, no curve.
scale = stats['max'] if stats['max'] > 0 else 1.0
unit = bpy.data.images.new('sun-unit', size, size, alpha=False, float_buffer=True)
unit.colorspace_settings.name = 'Non-Color'
scaled = np.ones((size, size, 4), dtype=np.float32)
scaled[:, :, :3] = np.clip(rgb / scale, 0.0, 1.0)
unit.pixels.foreach_set(scaled.ravel())


def png16():
    settings.file_format = 'PNG'
    settings.color_mode = 'RGB'
    settings.color_depth = '16'
    settings.compression = 100


def webp():
    settings.file_format = 'WEBP'
    settings.color_mode = 'RGB'
    settings.quality = 100


if 'PNG16' in job['others']:
    save(f"sun-{size}-over-max-16bit.png", png16, unit)
if 'WEBP' in job['others']:
    save(f"sun-{size}-over-max-8bit-lossless.webp", webp, unit)
seconds['save'] = clock() - t_save
seconds['all'] = clock() - t_start

result = {
    'blender': bpy.app.version_string,
    'blenderHash': bpy.app.build_hash.decode() if isinstance(bpy.app.build_hash, bytes) else str(bpy.app.build_hash),
    'python': sys.version.split()[0],
    'numpy': np.__version__,
    'mesh': {'points': n_points, 'triangles': n_tris, 'changedByValidate': bool(changed)},
    'settings': {
        'engine': scene.render.engine, 'device': cy.device, 'samples': cy.samples, 'adaptive': cy.use_adaptive_sampling, 'seed': cy.seed,
        'denoise': cy.use_denoising, 'denoiser': cy.denoiser if cy.use_denoising else None, 'threads': scene.render.threads,
        'maxBounces': cy.max_bounces, 'diffuseBounces': cy.diffuse_bounces, 'margin': bake.margin,
        'pass': 'DIFFUSE: direct and indirect, colour off', 'sunAngleDegrees': job['sun']['angleDegrees'], 'sunStrength': lamp.energy,
    },
    'overMax': scale,
    'stats': stats,
    'byKind': by_kind,
    'seconds': seconds,
    'files': files,
}
with open(os.path.join(out_dir, 'result.json'), 'w', encoding='utf8') as f:
    json.dump(result, f, indent=1)
print('BAKE_DONE ' + json.dumps({'seconds': seconds, 'stats': stats}))
