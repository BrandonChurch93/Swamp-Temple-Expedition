#!/usr/bin/env python3
"""The escape's torrents through the side walls of the hall of roots, made by this script alone.

Run from the root of the repo:

    python3 pipeline/escape/torrents/make_torrents.py              writes the full file and the rough one and their rows, prints their numbers
    python3 pipeline/escape/torrents/make_torrents.py --check      makes both in memory; exit 1 unless the files and rows on disk are the same bytes
    python3 pipeline/escape/torrents/make_torrents.py --to <dir>   a trial: writes the two files under <dir> and touches nothing of the repo

It reads `pipeline/escape/torrents/shapes.json` (every number of the shape, each with its note) and writes
`public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`, the same name under `rough/`, and in
the table beside each (`models.json`) this one part's row, the table's sum of triangles, the dressing's box and
`stone.torrents` (the maker, its command, the sums of the maker and of the shapes, the lips read from the file).
It needs Python 3 and numpy; no Blender, no picture, no network. The lips of `config/showcase.json`
(`units.escape.build.torrents.lips`) are set by hand from the lips it prints; src/scenes/escape/torrents.test.ts
holds the two together to a millimetre.

What it makes, in the frame of world/layout.json (metres, +y up): at each side wall one torrent, a handful of
thick bodies of water that leave the wall through one lip, each on its own arc under the earth's pull, swollen and
pinched along its fall into gouts and lumps; round each body its veils, shells of torn water that stand a
little off it; and at the foot of each a low wide ridge of boiling water. Every point carries `_FLOW`, `_TINT`
(how far it is foam) and `_TORN`, as the look's surface `torrent-water` reads them (src/world/surfaces.ts).
`_FLOW` is two numbers in metres, across the fall and down it along the body's own arc, on every point (a veil
has its body's). `_TORN` is one number, 0 to 1, no length: how torn the water is at the point, 0 whole, 1 the
row's tear01 in full (the lead's ruling DD3, the deputy's note n4837 of Dec 13, 2026: the number has a name of
its own and `_FLOW` keeps its one meaning). A body is 0 everywhere (whole); a veil and the ridge are torn. The
normals are smooth: every point is shared by the faces round it, the seam of a jet included. No ribbon, no drop: what flies is the page's (src/scenes/escape/torrents.ts).
"""
import hashlib
import json
import struct
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'public/models/escape/made'
NAME = 'torrents-through-the-side-walls-of-the-hall.glb'
NODE = 'escape.torrents-through-the-side-walls-of-the-hall:torrent-wate'
MESH = 'escape.torrents-through-the-side-walls-of-the-hall:torrent-wat'
MATERIAL = 'torrent-water'
PART = 'escape.torrents-through-the-side-walls-of-the-hall'


# ---------------------------------------------------------------------------------------------------------------
# Noise: whole numbers hashed to a number between 0 and 1, eased between the corners of a cube. Adding and
# multiplying alone, so the same seed gives the same bytes.
# ---------------------------------------------------------------------------------------------------------------
def _hash(ix, iy, iz, seed):
    h = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + iz.astype(np.int64) * 2147483647 + seed * 1274126177) & 0xFFFFFFFF
    h = (h ^ (h >> 13)) * 1274126177 & 0xFFFFFFFF
    h = (h ^ (h >> 16)) & 0xFFFFFFFF
    return h.astype(np.float64) / 4294967295.0


def noise3(x, y, z, seed):
    """Value noise, 0 to 1, at points (arrays of one shape)."""
    x0, y0, z0 = np.floor(x), np.floor(y), np.floor(z)
    fx, fy, fz = x - x0, y - y0, z - z0
    ux, uy, uz = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy), fz * fz * (3 - 2 * fz)
    ix, iy, iz = x0.astype(np.int64), y0.astype(np.int64), z0.astype(np.int64)
    out = 0.0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (ux if dx else 1 - ux) * (uy if dy else 1 - uy) * (uz if dz else 1 - uz)
                out = out + w * _hash(ix + dx, iy + dy, iz + dz, seed)
    return out


def fbm(x, y, z, seed, octaves=4, gain=0.5):
    """Layers of the noise, each twice as fine and `gain` as strong: -1 to 1, about 0 in the mean."""
    total, amp, norm, f = 0.0, 1.0, 0.0, 1.0
    for o in range(octaves):
        total = total + amp * (2 * noise3(x * f, y * f, z * f, seed + 17 * o) - 1)
        norm += amp
        amp *= gain
        f *= 2.0
    return total / norm


def smooth01(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------------------------------------------------------
# The shapes
# ---------------------------------------------------------------------------------------------------------------
class Mesh:
    def __init__(self):
        self.p, self.flow, self.tint, self.uv, self.along, self.open, self.tris, self.torn = [], [], [], [], [], [], [], []
        self.count = 0

    def add(self, p, flow, tint, uv, along, open_, tris, torn=None):
        self.p.append(p); self.flow.append(flow); self.tint.append(tint); self.uv.append(uv); self.along.append(along); self.open.append(open_)
        # How torn (_TORN): none where a shape hands none (a body).
        self.torn.append(np.zeros(len(p)) if torn is None else torn)
        self.tris.append(tris + self.count)
        self.count += len(p)

    def done(self):
        return (np.concatenate(self.p), np.concatenate(self.flow), np.concatenate(self.tint), np.concatenate(self.uv),
                np.concatenate(self.along), np.concatenate(self.open), np.concatenate(self.tris), np.concatenate(self.torn))


def grid_tris(rows, cols, wrap):
    """Two triangles a cell of a net of rows x cols points; `wrap` joins the last column to the first."""
    r = np.arange(rows - 1)[:, None]
    c = np.arange(cols if wrap else cols - 1)[None, :]
    a = r * cols + c
    b = r * cols + (c + 1) % cols
    d = (r + 1) * cols + c
    e = (r + 1) * cols + (c + 1) % cols
    return np.concatenate([np.stack([a, d, b], -1).reshape(-1, 3), np.stack([b, d, e], -1).reshape(-1, 3)]).astype(np.int64)


def jet(mesh, side, t, j, k, seed, detail):
    """One body of a torrent: a thick slab of water round its own arc from the lip to the floor."""
    into = side['into']
    wall = side['wallX']
    y0, y1 = side['fromY']
    half_w, half_h = side['widthM'] / 2, (y1 - y0) / 2
    g = t['pullMps2']
    along_n = max(12, int(round(j['alongSteps'] * detail)))
    round_n = max(12, 4 * int(round(j['roundSteps'] * detail / 4)))  # by fours, so that the section's four outermost points are points of the net
    # Its size at the lip, and where in the lip it leaves: held inside the lip.
    a0 = half_w * min(1.0, j['halfWidthShare'])
    b0 = half_h * min(1.0, j['halfThickShare'])
    zc = side['atZ'] + float(np.clip(j['acrossShare'] * half_w, -(half_w - a0), half_w - a0))
    yc = float(np.clip(y0 + (y1 - y0) * j['upShare'], y0 + b0, y1 - b0))
    v, vy, vz = side['outMps'] * j['outTimes'], j['upMps'], j['driftMps']
    # The time to the floor, and the arc.
    T = (vy + np.sqrt(vy * vy + 2 * g * (yc - t['endYM']))) / g
    s = np.linspace(0.0, 1.0, along_n) ** 1.15  # a little closer at the lip, where the arc turns most
    tt = s * T
    cx = wall + into * v * tt
    cy = yc + vy * tt - g * tt * tt / 2
    cz = zc + vz * tt
    dx, dy, dz = into * v + 0 * tt, vy - g * tt, vz + 0 * tt
    speed = np.sqrt(dx * dx + dy * dy + dz * dz)
    arc = np.concatenate([[0.0], np.cumsum((speed[1:] + speed[:-1]) / 2 * np.diff(tt))])
    # The way the section faces: straight out of the wall at the lip (so that the lip lies in the wall's face), the arc's own way after a short fall.
    turn = smooth01(0.0, t['lipTurnM'], arc)
    tx, ty, tz = into * (1 - turn) + turn * dx / speed, turn * dy / speed, turn * dz / speed
    tl = np.sqrt(tx * tx + ty * ty + tz * tz)
    tx, ty, tz = tx / tl, ty / tl, tz / tl
    # Across the body: the wall's own way (z), made square to that; and the third way, square to both, up at the lip.
    bx, by, bz = -tz * tx, -tz * ty, 1 - tz * tz
    bl = np.sqrt(bx * bx + by * by + bz * bz)
    bx, by, bz = bx / bl, by / bl, bz / bl
    nx, ny, nz = into * (by * tz - bz * ty), into * (bz * tx - bx * tz), into * (bx * ty - by * tx)
    # Wider (and thinner or thicker) as it falls, swollen and pinched into gouts.
    gout = fbm(arc / t['goutM'] + 31.7 * k, 0 * arc + 7.3 * k, 0 * arc + 1.9, seed + 3, 3) * smooth01(0.0, t['lumpOverM'], arc)
    a = a0 * (1 + j['widen'] * s) * (1 + 0.4 * t['gout01'] * gout)
    b = b0 * (1 + j['thicken'] * s) * (1 + t['gout01'] * gout)
    th = np.linspace(0.0, 2 * np.pi, round_n, endpoint=False)
    S, TH = np.meshgrid(s, th, indexing='ij')
    A, B, ARC = a[:, None] + 0 * TH, b[:, None] + 0 * TH, arc[:, None] + 0 * TH
    co, si = np.cos(TH), np.sin(TH)
    e = 2.0 / j['square']
    ex, ey = np.sign(co) * np.abs(co) ** e, np.sign(si) * np.abs(si) ** e  # a rounded slab's section, -1 to 1 each way
    # The way out of the section's face at a point, in the section's own two ways.
    ox, oy = ex * B, ey * A
    ol = np.sqrt(ox * ox + oy * oy)
    ox, oy = ox / ol, oy / ol
    # The face's lumps: a noise in the body's own metres, long down the fall and short round it.
    lx, ly, lz = ex * A / t['lumpRoundM'] + 11.0 * k, ey * B / t['lumpRoundM'] + 5.0 * k, ARC / t['lumpAlongM']
    lump = fbm(lx, ly, lz, seed + 11, 3, 0.5)
    fine = fbm(lx * 2.2 + 40.0, ly * 2.2, lz * 2.0, seed + 23, 2, 0.5)
    grow = smooth01(0.0, t['lumpOverM'], ARC) * (t['lumpAtLip01'] + (1 - t['lumpAtLip01']) * smooth01(0.0, 1.0, S))
    out = grow * (t['lumpM'] * lump + t['fineLumpM'] * fine)
    u, w = ex * A + ox * out, ey * B + oy * out
    px = cx[:, None] + bx[:, None] * u + nx[:, None] * w
    py = cy[:, None] + by[:, None] * u + ny[:, None] * w
    pz = cz[:, None] + bz[:, None] * u + nz[:, None] * w
    # Only the lip's own ring lies in the wall's face: every later point stands off it.
    off = 0.004
    if into > 0:
        px[1:] = np.maximum(px[1:], wall + off)
    else:
        px[1:] = np.minimum(px[1:], wall - off)
    px[0] = wall
    p = np.stack([px, py, pz], -1).reshape(-1, 3)
    # Foam: little at the lip, more toward the foot; in long streaks down the fall, more of them the further it has
    # fallen; on the lumps' crests; along the body's two edges; in flecks.
    streak = fbm(ex * A / t['streakAcrossM'] + 23.0 * k, ey * B / t['streakAcrossM'] + 3.0 * k, ARC / t['streakAlongM'], seed + 31, 2, 0.5)
    cover = t['streakAtLip01'] + (t['streakAtFoot01'] - t['streakAtLip01']) * smooth01(0.0, 1.0, S)
    streaks = smooth01(-t['streakSoft01'], t['streakSoft01'], streak * 2.0 - (1 - 2 * cover))
    fleck = fbm(lx * 4.1 + 90.0, ly * 4.1, lz * 5.0, seed + 41, 2)
    tint = (t['foamAtLip01'] + (t['foamAtFoot01'] - t['foamAtLip01']) * smooth01(0.0, 1.0, S) ** 1.5
            + t['foamStreak01'] * streaks
            + t['foamOnCrest01'] * np.clip(lump * 2.0, -0.5, 1.0) * grow
            + t['foamOnEdge01'] * np.abs(ex) ** 6
            + t['foamFleck01'] * np.clip(fleck * 2.0, -1.0, 1.0) * grow)
    # How open a point lies to the light (the mask's blue): less in the hollows between the lumps and under the body.
    open_ = np.clip(0.78 + 0.9 * lump * grow, 0.35, 1.0) * (1 - 0.2 * np.clip(-ey, 0.0, 1.0))
    # The body's own way down (_FLOW's second number) is its arc from the lip, in metres. The body hands no _TORN
    # (0 on every point): the look tears nothing of it, and the body under the veils stays whole.
    flow = np.stack([cz[:, None] + ex * A, ARC], -1).reshape(-1, 2)
    uv = np.stack([TH / (2 * np.pi), ARC], -1).reshape(-1, 2)
    along = np.stack([tx[:, None] + 0 * TH, ty[:, None] + 0 * TH, tz[:, None] + 0 * TH], -1).reshape(-1, 3)
    tris = grid_tris(along_n, round_n, True)
    # Faces look out of the body: turned if the first face looks in.
    a_, b_, c_ = p[tris[0, 0]], p[tris[0, 1]], p[tris[0, 2]]
    centre = np.array([cx[0], cy[0], cz[0]])
    if np.dot(np.cross(b_ - a_, c_ - a_), (a_ + b_ + c_) / 3 - centre) < 0:
        tris = tris[:, ::-1]
    mesh.add(p, flow, np.clip(tint, 0.0, 1.0).reshape(-1), uv, along, np.clip(open_, 0.0, 1.0).reshape(-1), tris)
    # The veils: torn water round the body. Each is a shell of the body's own section, a little wider than the
    # body, that comes out of the body's face a short way under the lip and stands off it from there; its own
    # lumps are larger than the body's. Its _FLOW is its body's (the arc in metres); HOW TORN it is at the point stands
    # in _TORN, 0 (whole) to 1 (the look's whole tear01): long strands down the fall, more
    # of them torn away toward the foot and at the body's two edges, so that the water's outline is ragged and one
    # sees through its edges to the body and to what stands behind.
    ring0 = int(np.searchsorted(arc, t['veilFromM']))
    for vi, veil in enumerate(t['veils']):
        if j['name'] not in veil['jets']:
            continue
        vr = max(12, 4 * int(round(j['roundSteps'] * veil['roundTimes'] * detail / 4)))
        vth = np.linspace(0.0, 2 * np.pi, vr, endpoint=False)
        VS, VTH = np.meshgrid(s[ring0:], vth, indexing='ij')
        VARC = arc[ring0:, None] + 0 * VTH
        vco, vsi = np.cos(VTH), np.sin(VTH)
        vex, vey = np.sign(vco) * np.abs(vco) ** e, np.sign(vsi) * np.abs(vsi) ** e
        # How far it stands off the body: under the body's face where it starts, out by outM after veilOverM of fall, less again at the very foot.
        off_m = (-t['veilInM'] + (veil['outM'] + t['veilInM']) * smooth01(t['veilFromM'], t['veilFromM'] + t['veilOverM'], VARC)) * (1 - 0.5 * smooth01(0.85, 1.0, VS))
        VA, VB = a[ring0:, None] + off_m, b[ring0:, None] + off_m
        vox, voy = vex * VB, vey * VA
        vol = np.sqrt(vox * vox + voy * voy)
        vox, voy = vox / vol, voy / vol
        seed_v = seed + 101 + 13 * vi
        vlx, vly, vlz = vex * VA / t['veilLumpRoundM'] + 11.0 * k + 3.0 * vi, vey * VB / t['veilLumpRoundM'] + 5.0 * k, VARC / t['veilLumpAlongM']
        vlump = fbm(vlx, vly, vlz, seed_v, 3, 0.5)
        vfine = fbm(vlx * 2.6 + 40.0, vly * 2.6, vlz * 2.0, seed_v + 5, 2, 0.5)
        vgrow = smooth01(t['veilFromM'], t['veilFromM'] + t['veilOverM'], VARC)
        vout = vgrow * (t['veilLumpM'] * veil['lumpTimes'] * vlump + t['fineLumpM'] * vfine)
        vu, vw = vex * VA + vox * vout, vey * VB + voy * vout
        vpx = cx[ring0:, None] + bx[ring0:, None] * vu + nx[ring0:, None] * vw
        vpy = cy[ring0:, None] + by[ring0:, None] * vu + ny[ring0:, None] * vw
        vpz = cz[ring0:, None] + bz[ring0:, None] * vu + nz[ring0:, None] * vw
        vpx = np.maximum(vpx, wall + 2 * off) if into > 0 else np.minimum(vpx, wall - 2 * off)
        vp = np.stack([vpx, vpy, vpz], -1).reshape(-1, 3)
        # How torn: strands long down the fall and narrow round it; more toward the foot and at the two edges; none where the veil leaves the body's face.
        strand = fbm(vex * VA / t['strandAcrossM'] + 17.0 * k + 5.0 * vi, vey * VB / t['strandAcrossM'] + 3.0 * k, VARC / t['strandAlongM'], seed_v + 9, 3, 0.5)
        torn = (veil['tornAtLip01'] + (veil['tornAtFoot01'] - veil['tornAtLip01']) * smooth01(0.0, 1.0, VS)
                + veil['strand01'] * 2.0 * strand + veil['tornAtEdge01'] * np.abs(vex) ** 4)
        torn = np.clip(torn, 0.0, 1.0) * smooth01(t['veilFromM'], t['veilFromM'] + 0.5 * t['veilOverM'], VARC)
        vfleck = fbm(vlx * 4.1 + 90.0, vly * 4.1, vlz * 5.0, seed_v + 15, 2)
        vtint = veil['foam01'] + veil['foamOnStrand01'] * np.clip(-strand * 2.0, -1.0, 1.0) + t['foamOnCrest01'] * np.clip(vlump * 2.0, -0.5, 1.0) + t['foamFleck01'] * np.clip(vfleck * 2.0, -1.0, 1.0)
        vopen = np.clip(0.82 + 0.9 * vlump * vgrow, 0.4, 1.0)
        vflow = np.stack([cz[ring0:, None] + vex * VA, VARC], -1).reshape(-1, 2)
        vuv = np.stack([VTH / (2 * np.pi), VARC], -1).reshape(-1, 2)
        valong = np.stack([tx[ring0:, None] + 0 * VTH, ty[ring0:, None] + 0 * VTH, tz[ring0:, None] + 0 * VTH], -1).reshape(-1, 3)
        vtris = grid_tris(along_n - ring0, vr, True)
        a_, b_, c_ = vp[vtris[0, 0]], vp[vtris[0, 1]], vp[vtris[0, 2]]
        centre = np.array([cx[ring0], cy[ring0], cz[ring0]])
        if np.dot(np.cross(b_ - a_, c_ - a_), (a_ + b_ + c_) / 3 - centre) < 0:
            vtris = vtris[:, ::-1]
        mesh.add(vp, vflow, np.clip(vtint, 0.0, 1.0).reshape(-1), vuv, valong, np.clip(vopen, 0.0, 1.0).reshape(-1), vtris, smooth01(0.0, 1.0, torn).reshape(-1))
    return {'reachX': float(cx[-1]), 'fallS': float(T), 'arcM': float(arc[-1]), 'z': float(cz[-1]), 'halfM': float(a[-1])}


def ridge(mesh, side, t, feet, k, seed, detail):
    """The ridge at a torrent's foot: one low wide body of boiling water where its bodies come down, run out over the floor."""
    into = side['into']
    wall = side['wallX']
    f = t['ridge']
    half_w = side['widthM'] / 2
    foot_x = feet[0]['reachX']
    arc_m = feet[0]['arcM']
    z0, z1 = side['atZ'] - half_w - f['pastM'], side['atZ'] + half_w + f['pastM']
    x_wall, x_way = wall + into * f['offWallM'], -into * t['wayClearM']
    nx_, nz_ = max(12, int(round(f['acrossSteps'] * detail))), max(12, int(round(f['alongSteps'] * detail)))
    U, W = np.meshgrid(np.linspace(0.0, 1.0, nx_), np.linspace(0.0, 1.0, nz_), indexing='ij')
    X = x_wall + (x_way - x_wall) * U
    Z = z0 + (z1 - z0) * W
    # The heap: highest where the bodies come down, long along the wall, running out toward the way.
    dx = (X - foot_x) * into
    dz = Z - side['atZ']
    sx = np.where(dx > 0, f['runOutM'], f['backM'])
    heap = np.exp(-(dx / sx) ** 2 - (dz / (half_w + f['sideM'])) ** 2)
    # It goes to nothing at the net's rim, where its skirt lies under the floor.
    rim = smooth01(0.0, 0.15, U) * smooth01(0.0, 0.15, 1 - U) * smooth01(0.0, 0.12, W) * smooth01(0.0, 0.12, 1 - W)
    big = fbm(X / f['boilM'] + 3.0 * k, 0 * X + 9.1 * k, Z / f['boilM'], seed + 53, 3, 0.5)
    small = fbm(X / f['fineM'] + 70.0, 0 * X + 2.0 * k, Z / f['fineM'], seed + 67, 2, 0.5)
    h = f['heightM'] * heap * rim * np.exp(f['boil01'] * 2.0 * big) + f['fine01M'] * small * np.sqrt(heap) * rim
    Y = h - f['underM'] * (1 - smooth01(0.0, 0.06, h))
    p = np.stack([X, Y, Z], -1).reshape(-1, 3)
    far = np.sqrt(dx * dx + dz * dz)
    fleck = fbm(X / 0.09 + 13.0, 0 * X + 4.0, Z / 0.09, seed + 79, 2)
    tint = f['foam01'] + f['foamOnCrest01'] * np.clip(big * 2.0, -1.0, 1.0) + f['foamFleck01'] * np.clip(fleck * 2.0, -1.0, 1.0) + f['foamAtFoot01'] * heap
    open_ = np.clip(0.8 + 0.9 * big, 0.4, 1.0)
    # The ridge's _TORN is how torn it is, as a veil's: whole on the heap's middle (tornOnHeap01), more torn toward
    # its rim (tornAtRim01), in patches of the heaps' own size: froth that thins out over the water. Its _FLOW's
    # second number is the fall's arc and on from the foot, in metres.
    torn = np.clip(f['tornAtRim01'] + (f['tornOnHeap01'] - f['tornAtRim01']) * smooth01(0.0, f['tornHeap01'], heap) + f['tornPatch01'] * 2.0 * big, 0.0, 1.0)
    flow = np.stack([Z, arc_m + far], -1).reshape(-1, 2)
    uv = np.stack([W, arc_m + far], -1).reshape(-1, 2)
    fl = np.maximum(far, 1e-6)
    along = np.stack([into * dx / fl, 0 * dx, dz / fl], -1).reshape(-1, 3)
    tris = grid_tris(nx_, nz_, False)
    a_, b_, c_ = p[tris[0, 0]], p[tris[0, 1]], p[tris[0, 2]]
    if np.cross(b_ - a_, c_ - a_)[1] < 0:
        tris = tris[:, ::-1]
    mesh.add(p, flow, np.clip(tint, 0.0, 1.0).reshape(-1), uv, along, open_.reshape(-1), tris, smooth01(0.0, 1.0, torn).reshape(-1))
    return {'footX': foot_x, 'footHalfM': half_w + f['sideM']}


def normals_of(p, tris):
    a, b, c = p[tris[:, 0]], p[tris[:, 1]], p[tris[:, 2]]
    fn = np.cross(b - a, c - a)
    n = np.zeros_like(p)
    for i in range(3):
        np.add.at(n, tris[:, i], fn)
    length = np.sqrt((n * n).sum(1))
    length[length == 0] = 1.0
    return n / length[:, None]


def build(shapes, detail):
    t = shapes['torrents']
    mesh = Mesh()
    told = []
    for k, side in enumerate(t['each']):
        feet = [jet(mesh, side, t, j, 10 * k + i, shapes['seed'], detail) for i, j in enumerate(t['jets'])]
        r = ridge(mesh, side, t, feet, k, shapes['seed'], detail)
        told.append({'wall': side['wall'], 'into': side['into'], 'atZ': side['atZ'], 'fromY': side['fromY'], 'widthM': side['widthM'],
                     'jets': len(feet), 'fallS': round(max(q['fallS'] for q in feet), 3), 'footX': round(r['footX'], 3), 'footHalfM': round(r['footHalfM'], 3)})
    p, flow, tint, uv, along, open_, tris, torn = mesh.done()
    # Held in the hall: never over the top (brought down softly, so that no crest is cut flat), never far under the floor.
    top, soft = t['topYM'] - 0.004, 0.08
    over = p[:, 1] > top - soft
    brought = int(over.sum())
    p[over, 1] = top - soft + soft * (1 - np.exp(-(p[over, 1] - (top - soft)) / soft))
    p[:, 1] = np.maximum(p[:, 1], -0.1)
    # Never nearer the way than it may come, never behind its wall.
    for side in t['each']:
        own = (p[:, 0] < 0) == (side['wallX'] < 0)
        if side['wallX'] < 0:
            p[own, 0] = np.clip(p[own, 0], side['wallX'], -t['wayClearM'])
        else:
            p[own, 0] = np.clip(p[own, 0], t['wayClearM'], side['wallX'])
    p = p.astype(np.float32)
    n = normals_of(p.astype(np.float64), tris)
    # The lips, as the tests read them from the file: the box of each side's points in its wall's face, to a millimetre.
    lips = {}
    for side in t['each']:
        own = p[(p[:, 0] < 0) == (side['wallX'] < 0)]
        face = own[np.abs(own[:, 0]) >= np.abs(own[:, 0]).max() - 1e-3]
        lips['left' if side['wallX'] < 0 else 'right'] = {'min': [round(float(v), 4) for v in face.min(0)], 'max': [round(float(v), 4) for v in face.max(0)], 'points': int(len(face))}
    return {'p': p, 'n': n.astype(np.float32), 'flow': flow.astype(np.float32), 'tint': tint.astype(np.float32), 'uv': uv.astype(np.float32),
            'along': along.astype(np.float32), 'open': open_.astype(np.float32), 'torn': np.clip(torn, 0.0, 1.0).astype(np.float32), 'tris': tris.astype(np.uint32), 'each': told, 'broughtDown': brought, 'lips': lips}


# ---------------------------------------------------------------------------------------------------------------
# The file: one mesh, one material, the attributes in the order the bake's files have them.
# ---------------------------------------------------------------------------------------------------------------
def glb_of(m):
    count = len(m['p'])
    tangent = np.concatenate([m['along'], np.ones((count, 1), np.float32)], 1).astype(np.float32)
    colour = np.zeros((count, 4), np.uint16)
    colour[:, 2] = np.round(np.clip(m['open'], 0.0, 1.0) * 65535).astype(np.uint16)
    colour[:, 3] = 65535
    blocks = [
        ('_TINT', m['tint'].reshape(-1, 1), 5126, 'SCALAR', 34962),
        ('_FLOW', m['flow'], 5126, 'VEC2', 34962),
        ('_TORN', m['torn'].reshape(-1, 1), 5126, 'SCALAR', 34962),
        ('POSITION', m['p'], 5126, 'VEC3', 34962),
        ('NORMAL', m['n'], 5126, 'VEC3', 34962),
        ('TEXCOORD_0', m['uv'], 5126, 'VEC2', 34962),
        ('TANGENT', tangent, 5126, 'VEC4', 34962),
        ('COLOR_0', colour, 5123, 'VEC4', 34962),
        (None, m['tris'].reshape(-1, 1), 5125, 'SCALAR', 34963),
    ]
    views, accessors, attributes, chunks, offset = [], [], {}, [], 0
    for i, (name, data, kind, shape, target) in enumerate(blocks):
        raw = np.ascontiguousarray(data).tobytes()
        pad = (4 - len(raw) % 4) % 4
        views.append({'buffer': 0, 'byteLength': len(raw), 'byteOffset': offset, 'target': target})
        acc = {'bufferView': i, 'componentType': kind, 'count': int(data.shape[0]), 'type': shape}
        if name == 'POSITION':
            acc['max'] = [float(v) for v in data.max(0)]
            acc['min'] = [float(v) for v in data.min(0)]
        if name == 'COLOR_0':
            acc['normalized'] = True
        accessors.append(acc)
        if name:
            attributes[name] = i
        chunks.append(raw + b'\x00' * pad)
        offset += len(raw) + pad
    binary = b''.join(chunks)
    doc = {
        'asset': {'generator': 'pipeline/escape/torrents/make_torrents.py', 'version': '2.0'},
        'scene': 0, 'scenes': [{'name': 'Scene', 'nodes': [0]}],
        'nodes': [{'mesh': 0, 'name': NODE}],
        'materials': [{'doubleSided': True, 'name': MATERIAL, 'pbrMetallicRoughness': {'baseColorFactor': [0.8, 0.8, 0.8, 1], 'metallicFactor': 0, 'roughnessFactor': 0.4}}],
        'meshes': [{'name': MESH, 'primitives': [{'attributes': attributes, 'indices': len(blocks) - 1, 'material': 0}]}],
        'accessors': accessors, 'bufferViews': views, 'buffers': [{'byteLength': len(binary)}],
    }
    text = json.dumps(doc, separators=(',', ':')).encode()
    text += b' ' * ((4 - len(text) % 4) % 4)
    body = struct.pack('<II', len(text), 0x4E4F534A) + text + struct.pack('<II', len(binary), 0x004E4942) + binary
    return struct.pack('<III', 0x46546C67, 2, 12 + len(body)) + body


def tables(folder, shapes, m, data, sums):
    """The made file's rows of the table beside it, as text: the part's row, the table's sum of triangles, the dressing's box, and what the maker says of the torrents."""
    path = folder / 'models.json'
    table = json.loads(path.read_text())
    row = next(r for r in table['parts'] if r['part'] == PART)
    row.update({'triangles': int(len(m['tris'])), 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
    table['triangles'] = sum(r['triangles'] for r in table['parts'])
    for d in table['dressing']:
        if d['part'] == PART:
            d['min'] = [round(float(v), 4) for v in m['p'].min(0)]
            d['max'] = [round(float(v), 4) for v in m['p'].max(0)]
    table['stone']['torrents'] = {
        'torrents': len(m['each']),
        'maker': 'pipeline/escape/torrents/make_torrents.py',
        'command': 'python3 pipeline/escape/torrents/make_torrents.py',
        'shapes': 'pipeline/escape/torrents/shapes.json',
        'makerSha256': sums['maker'], 'shapesSha256': sums['shapes'],
        'bodies': len(m['each']) * len(shapes['torrents']['jets']), 'ridges': len(m['each']),
        'each': m['each'], 'lips': m['lips'],
        'top': {'isM': round(float(m['p'][:, 1].max()), 3), 'pointsBroughtDown': m['broughtDown'], 'floorY': 0},
        'nearestToTheWayM': round(float(np.abs(m['p'][:, 0]).min()), 3),
    }
    return path, json.dumps(table, indent=1)


def main():
    shapes_text = (HERE / 'shapes.json').read_bytes()
    shapes = json.loads(shapes_text)
    sums = {'maker': hashlib.sha256(Path(__file__).read_bytes()).hexdigest(), 'shapes': hashlib.sha256(shapes_text).hexdigest()}
    check = '--check' in sys.argv
    to = Path(sys.argv[sys.argv.index('--to') + 1]) if '--to' in sys.argv else None
    same = True
    for label, folder, detail in (('full', OUT, 1.0), ('rough', OUT / 'rough', shapes['torrents']['roughDetail'])):
        m = build(shapes, detail)
        data = glb_of(m)
        path = folder / NAME
        table_path, table_text = tables(folder, shapes, m, data, sums)
        told = {'set': label, 'file': str(path.relative_to(ROOT)), 'triangles': int(len(m['tris'])), 'points': int(len(m['p'])), 'bytes': len(data),
                'sha256': hashlib.sha256(data).hexdigest(), 'min': [round(float(v), 4) for v in m['p'].min(0)], 'max': [round(float(v), 4) for v in m['p'].max(0)],
                'pointsBroughtDown': m['broughtDown'], 'nearestToTheWayM': round(float(np.abs(m['p'][:, 0]).min()), 4), 'lips': m['lips'], 'each': m['each']}
        if check:
            told['sameAsOnDisk'] = path.exists() and path.read_bytes() == data and table_path.read_text() == table_text
            same = same and told['sameAsOnDisk']
        elif to is not None:
            (to / label).mkdir(parents=True, exist_ok=True)
            (to / label / NAME).write_bytes(data)
        else:
            path.write_bytes(data)
            table_path.write_text(table_text)
        print(json.dumps(told))
    if check and not same:
        sys.exit(1)


if __name__ == '__main__':
    main()
