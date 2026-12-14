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
its own and `_FLOW` keeps its one meaning). A veil and the ridge are torn; a body is torn along its two edges
where the shapes say so (`fray`), else whole. The normals are smooth: every point is shared by the faces round it,
the seam of a jet included.

Since the deputy's notes n4840 and n4842 of Dec 13, 2026 (FF2, a fresh blind reader on the torn veils: "flat outlined
flakes"; it asks "fine material (many small drops, beads and blurred streaks with soft edges and spray ...)"): the
shapes name which veils are built (`veilsMade`: none), and beside the bodies stands the fine water (`spray`): some
thousands of small closed drops of eight faces, each on its own throw under the earth's pull out of the lip, drawn
as a streak as long as it flies in a blink or as a bead, and the splash thrown up where the bodies come down. They
are counted from the shapes' seed by numpy's RandomState (the same numbers on every run); the ridge carries froth. No ribbon, no drop: what flies is the page's (src/scenes/escape/torrents.ts).

Since the lead's EEE2 of Dec 13, 2026 (the deputy's notes n4883 and n4888; step A, "the shapes only (strap, edge, mound,
drops and threads as meshed geometry)", on a line cut from main, whose surfaces read no `_TORN`): the shape itself
carries what the tear carried. A body may run out toward a point at its foot (`endAt01`), so that no flat strap stands
to the floor; its two edges are pushed out and drawn in along the fall (`rag`); beside and through the bodies fly
closed pointed tongues and threads, each on its own throw (`strands`), and a crown of them is thrown up at the foot;
where the bodies come down lie many small lumps of froth (`froth`) over the ridge. A side's lip may be held to a box
of its own (`lip`), for a line whose config holds lips of its own. `tornWritten` false leaves `_TORN` out of the file.
The maker stops itself: with `mostBytes` in the shapes it makes both files in memory first and, if either is
larger, prints the figure, writes nothing and ends with 2.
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
    # A body may run out to a point (`endAt01` under 1: its section is that share of itself at the foot, from `endFrom01` of its way on).
    if 'endAt01' in j:
        run_out = 1 - (1 - j['endAt01']) * smooth01(j.get('endFrom01', 0.0), 1.0, s)
        a, b = a * run_out, b * run_out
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
    # The body's two edges are no hem: each is pushed out and drawn in along the fall (`rag`), as geometry, more toward the foot.
    rag = t.get('rag')
    if rag:
        edge = np.sign(ex) * np.abs(ex) ** rag['edgePower']
        tooth = fbm(ARC / rag['alongM'] + 13.0 * k, np.sign(ex) * 3.7 + 0 * ARC, 0 * ARC + 5.1 * k, seed + 301, 3, 0.55)
        u = u + edge * A * np.clip(rag['share01'] * 2.0 * tooth, -0.95, 2.0) * smooth01(rag['fromM'], rag['fromM'] + rag['overM'], ARC)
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
    # How torn the body is (_TORN): none at the lip; from there more toward the foot, most along its two edges, in
    # fine threads down the fall, so that its outline frays and is no cloth's hem. Left out of the shapes: whole.
    fray = t.get('fray')
    body_torn = None
    if fray:
        thread = fbm(ex * A / fray['threadAcrossM'] + 29.0 * k, ey * B / fray['threadAcrossM'] + 7.0 * k, ARC / fray['threadAlongM'], seed + 201, 2, 0.5)
        body_torn = np.clip((fray['atLip01'] + (fray['atFoot01'] - fray['atLip01']) * smooth01(0.0, 1.0, S) + fray['atEdge01'] * np.abs(ex) ** fray['edgePower']
                             + fray['thread01'] * 2.0 * thread) * smooth01(fray['fromM'], fray['fromM'] + fray['overM'], ARC), 0.0, 1.0).reshape(-1)
    mesh.add(p, flow, np.clip(tint, 0.0, 1.0).reshape(-1), uv, along, np.clip(open_, 0.0, 1.0).reshape(-1), tris, body_torn)
    # The veils: torn water round the body. Each is a shell of the body's own section, a little wider than the
    # body, that comes out of the body's face a short way under the lip and stands off it from there; its own
    # lumps are larger than the body's. Its _FLOW is its body's (the arc in metres); HOW TORN it is at the point stands
    # in _TORN, 0 (whole) to 1 (the look's whole tear01): long strands down the fall, more
    # of them torn away toward the foot and at the body's two edges, so that the water's outline is ragged and one
    # sees through its edges to the body and to what stands behind.
    ring0 = int(np.searchsorted(arc, t['veilFromM']))
    for vi, veil in enumerate(t['veils']):
        if j['name'] not in veil['jets'] or veil['name'] not in t.get('veilsMade', [v['name'] for v in t['veils']]):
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
    # Froth: round heads of foam with sharp folds between them (the size of a fist), highest on the heap, lower toward its rim.
    if f.get('frothM', 0) > 0:
        heads = np.abs(2.0 * fbm(X / f['frothSizeM'] + 21.0 * k, 0 * X + 6.3 * k, Z / f['frothSizeM'], seed + 91, 2, 0.5))
        h = h + f['frothM'] * heads * rim * (f['frothAtRim01'] + (1 - f['frothAtRim01']) * np.sqrt(heap))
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


def spindles(mesh, P, D, L, R, head, tint, flow_down):
    """Small closed drops, each a spindle of eight faces: a ring of four points round its middle, a tip ahead and a tip behind. P its middle ring's centre, D the way it flies, L its length, R its ring's radius, head the share of its length ahead of the ring."""
    n = len(P)
    if n == 0:
        return
    side_way = np.where(np.abs(D[:, 1:2]) < 0.9, np.array([[0.0, 1.0, 0.0]]), np.array([[1.0, 0.0, 0.0]]))
    U = np.cross(D, side_way)
    U /= np.linalg.norm(U, axis=1, keepdims=True)
    V = np.cross(D, U)
    Lc, Rc, hc = L[:, None], R[:, None], head[:, None]
    pts = np.stack([P + D * Lc * hc, P - D * Lc * (1 - hc), P + U * Rc, P + V * Rc, P - U * Rc, P - V * Rc], 1)  # ahead, behind, the ring
    base = 6 * np.arange(n)[:, None]
    faces = np.array([[0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 2], [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 2, 5]])
    tris = (base[:, :, None] + faces[None]).reshape(-1, 3)
    down = flow_down[:, None] + np.stack([Lc[:, 0] * hc[:, 0], -Lc[:, 0] * (1 - hc[:, 0]), 0 * R, 0 * R, 0 * R, 0 * R], 1)
    flow = np.stack([pts[:, :, 2], down], -1).reshape(-1, 2)
    uv = np.stack([np.tile(np.array([0.5, 0.5, 0.0, 0.25, 0.5, 0.75]), (n, 1)), down], -1).reshape(-1, 2)
    along = np.repeat(D, 6, axis=0)
    mesh.add(pts.reshape(-1, 3), flow, np.repeat(np.clip(tint, 0.0, 1.0), 6), uv, along, np.ones(6 * n), tris)


def spray(mesh, side, t, feet, k, seed, detail, box):
    """The fine water of a torrent: drops and streaks that leave the lip beside its bodies, each on its own throw under the earth's pull, and the splash thrown up where the bodies come down. What it says of itself is counted from the throw: where a drop is, how fast, and so how long its streak."""
    f = t.get('spray')
    if not f:
        return {'drops': 0}
    into, wall, g = side['into'], side['wallX'], t['pullMps2']
    y0, y1 = side['fromY']
    half_w = side['widthM'] / 2
    made = 0
    for which, row in (('fall', f['fall']), ('splash', f['splash'])):
        n = int(round(row['count'] * detail * detail))  # as the nets: fewer both ways
        u = np.random.RandomState(seed + 1009 * (k + 1) + (0 if which == 'fall' else 500)).random_sample((n, 14))
        bell = (u[:, 9] + u[:, 10] + u[:, 11] - 1.5) * 2.0  # about -3 to 3, most near 0
        if which == 'fall':
            # Out of the lip: anywhere in it, a little faster or slower than the bodies, some thrown up, some aside.
            sx = np.full(n, wall + into * 0.02)
            sy = y0 + 0.03 + (y1 - y0 - 0.1) * u[:, 0]
            sz = side['atZ'] + (2 * u[:, 1] - 1) * half_w * 0.97
            vx = into * side['outMps'] * (row['outTimes'][0] + (row['outTimes'][1] - row['outTimes'][0]) * u[:, 2])
            vy = row['upMps'][0] + (row['upMps'][1] - row['upMps'][0]) * u[:, 3] ** 2
            vz = row['asideMps'] * bell + row['fanMps'] * (2 * u[:, 1] - 1)
            hit = (vy + np.sqrt(vy * vy + 2 * g * (sy - t['endYM']))) / g
            tau = hit * (row['fromShare'] + (1 - row['fromShare']) * u[:, 4])
        else:
            # Thrown up from the foot: from the place the bodies come down, up and out, most of it into the hall and along the wall.
            foot_x = feet[0]['reachX']
            sx = foot_x + into * row['spreadM'] * (2 * u[:, 0] - 1)
            sy = np.full(n, row['fromYM'])
            sz = side['atZ'] + (2 * u[:, 1] - 1) * (half_w + row['spreadM'])
            turn = np.radians(row['turnDeg']) * (2 * u[:, 2] - 1)
            rise = np.radians(row['riseDeg'][0] + (row['riseDeg'][1] - row['riseDeg'][0]) * u[:, 3])
            speed0 = row['mps'][0] + (row['mps'][1] - row['mps'][0]) * u[:, 5] ** 1.5
            vx, vy, vz = into * speed0 * np.cos(rise) * np.cos(turn), speed0 * np.sin(rise), speed0 * np.cos(rise) * np.sin(turn)
            hit = 2 * vy / g
            tau = hit * (0.03 + 0.95 * u[:, 4])
        P = np.stack([sx + vx * tau, sy + vy * tau - g * tau * tau / 2, sz + vz * tau], -1)
        Vel = np.stack([vx, vy - g * tau, vz], -1)
        speed = np.linalg.norm(Vel, axis=1)
        D = Vel / np.maximum(speed, 1e-6)[:, None]
        R = row['radiusM'][0] + (row['radiusM'][1] - row['radiusM'][0]) * u[:, 6] ** 2
        # A streak as long as its drop flies while the eye is open (blurM seconds); a bead where it is slow or the row makes it one.
        L = np.clip(speed * row['blurS'] * (0.6 + 0.8 * u[:, 7]), 2.2 * R, row['longestM'])
        bead = u[:, 8] < row['bead01']
        # A bead: round, of its own size and its own foam (the bright points of the spray).
        R = np.where(bead, row['beadRadiusM'][0] + (row['beadRadiusM'][1] - row['beadRadiusM'][0]) * u[:, 6], R)
        L = np.where(bead, 2.2 * R, L)
        tint = row['foam01'][0] + (row['foam01'][1] - row['foam01'][0]) * u[:, 12] ** row['foamPower']
        tint = np.where(bead, row['beadFoam01'][0] + (row['beadFoam01'][1] - row['beadFoam01'][0]) * u[:, 13], tint)
        reach = np.maximum(L, R)
        ok = ((P[:, 1] + reach < t['topYM'] - 0.09) & (P[:, 1] - reach > row['leastYM'])
              & (np.abs(P[:, 0]) - reach > t['wayClearM'] + 0.01) & (np.abs(P[:, 0]) + reach < abs(wall) - 0.01)
              & (P[:, 2] - reach > box[0]) & (P[:, 2] + reach < box[1]))
        # The way it has come (the flow's second number, metres): its throw's length so far; a splash runs on from the fall's foot.
        down = tau * (np.sqrt(vx * vx + vy * vy + vz * vz) + speed) / 2 + (feet[0]['arcM'] if which == 'splash' else 0.0)
        spindles(mesh, P[ok], D[ok], L[ok], R[ok], np.where(bead, 0.5, row['head01'])[ok], tint[ok], down[ok])
        made += int(ok.sum())
    return {'drops': made}


def strands(mesh, side, t, feet, k, seed, detail, box):
    """The torn water of a torrent as geometry: long thin tongues and threads, each a closed tube that runs out to a point at both ends, on a throw of its own under the earth's pull: out of the lip beside and through the bodies (`fall`), and up from the foot (`splash`). Each is swollen and pinched along its way and wavers a little off its throw. What a strand says of itself (where, how thick) is counted from the throw."""
    rows = t.get('strands')
    if not rows:
        return {'strands': 0}
    into, wall, g = side['into'], side['wallX'], t['pullMps2']
    y0, y1 = side['fromY']
    half_w = side['widthM'] / 2
    made = 0
    for ri, row in enumerate(rows):
        n = int(round(row['count'] * detail * detail * side['widthM'] / 1.5))
        if n == 0:
            continue
        rings = max(4, int(round(row['rings'] * detail)))
        m = row['round']
        u = np.random.RandomState(seed + 7001 * (k + 1) + 97 * ri).random_sample((n, 16))
        bell = (u[:, 9] + u[:, 10] + u[:, 11] - 1.5) * 2.0
        if row['from'] == 'fall':
            across = 2 * u[:, 1] - 1
            if row.get('atEdge01', 0) > 0:  # more of them at the lip's two ends, where the body's edge is
                at_edge = u[:, 12] < row['atEdge01']
                across = np.where(at_edge, np.sign(across) * (1 - 0.25 * np.abs(across) ** 2), across)
            sx = np.full(n, wall + into * 0.03)
            sy = y0 + 0.04 + (y1 - y0 - 0.14) * u[:, 0]
            sz = side['atZ'] + across * half_w * 0.96
            vx = into * side['outMps'] * (row['outTimes'][0] + (row['outTimes'][1] - row['outTimes'][0]) * u[:, 2])
            vy = row['upMps'][0] + (row['upMps'][1] - row['upMps'][0]) * u[:, 3] ** 2
            vy = np.minimum(vy, np.sqrt(np.maximum(2 * g * (t['topYM'] - 0.16 - sy), 0.0)))  # its crest stays under the top
            vz = row['asideMps'] * bell + row['fanMps'] * across
            hit = (vy + np.sqrt(vy * vy + 2 * g * (sy - row['endYM']))) / g
            t0 = hit * (row['fromShare'][0] + (row['fromShare'][1] - row['fromShare'][0]) * u[:, 4])
            t1 = np.minimum(hit, t0 + hit * (row['lengthShare'][0] + (row['lengthShare'][1] - row['lengthShare'][0]) * u[:, 5]))
            before = 0.0
        else:
            foot_x = feet[0]['reachX']
            sx = foot_x + into * row['spreadM'] * (2 * u[:, 0] - 1)
            sy = np.full(n, row['fromYM'])
            sz = side['atZ'] + (2 * u[:, 1] - 1) * (half_w + row['spreadM'])
            turn = np.radians(row['turnDeg']) * (2 * u[:, 2] - 1)
            rise = np.radians(row['riseDeg'][0] + (row['riseDeg'][1] - row['riseDeg'][0]) * u[:, 3])
            speed0 = row['mps'][0] + (row['mps'][1] - row['mps'][0]) * u[:, 5] ** 1.5
            vx, vy, vz = into * speed0 * np.cos(rise) * np.cos(turn), speed0 * np.sin(rise), speed0 * np.cos(rise) * np.sin(turn)
            hit = 2 * vy / g
            t0 = hit * row['fromShare'][0] * u[:, 4]
            t1 = hit * (row['lengthShare'][0] + (row['lengthShare'][1] - row['lengthShare'][0]) * u[:, 12])
            t1 = np.maximum(t1, t0 + 0.02)
            before = feet[0]['arcM']
        sh = np.linspace(0.0, 1.0, rings)[None, :]
        tau = t0[:, None] + (t1 - t0)[:, None] * sh
        C = np.stack([sx[:, None] + vx[:, None] * tau, sy[:, None] + vy[:, None] * tau - g * tau * tau / 2, sz[:, None] + vz[:, None] * tau], -1)  # n, rings, 3
        Vel = np.stack([vx[:, None] + 0 * tau, vy[:, None] - g * tau, vz[:, None] + 0 * tau], -1)
        speed = np.linalg.norm(Vel, axis=2)
        D = Vel / np.maximum(speed, 1e-6)[:, :, None]
        way = tau * (np.sqrt(vx * vx + vy * vy + vz * vz)[:, None] + speed) / 2 + before  # metres flown, about
        # Across the strand: level and square to its way, and the third way square to both.
        level = np.cross(D, np.array([0.0, 1.0, 0.0]))
        ll = np.linalg.norm(level, axis=2, keepdims=True)
        level = np.where(ll > 1e-3, level / np.maximum(ll, 1e-9), np.array([0.0, 0.0, 1.0]))
        third = np.cross(D, level)
        # It wavers off its throw, more the further it has flown; and is swollen and pinched.
        own = u[:, 13][:, None] * 97.0
        wav1 = fbm(way / row['waverAlongM'] + own, 0 * way + 3.1 * k + ri, 0 * way + 1.7, seed + 401, 2, 0.5)
        wav2 = fbm(way / row['waverAlongM'] + own + 50.0, 0 * way + 3.1 * k + ri, 0 * way + 9.2, seed + 409, 2, 0.5)
        grown = smooth01(0.0, 1.0, sh) + 0 * way
        C = C + (level * wav1[:, :, None] + third * wav2[:, :, None]) * (2.0 * row['waverM'] * grown)[:, :, None]
        R = row['radiusM'][0] + (row['radiusM'][1] - row['radiusM'][0]) * u[:, 6] ** row['radiusPower']
        gout = fbm(way / row['goutM'] + own, 0 * way + 7.7, 0 * way + 2.0 * k, seed + 419, 2, 0.5)
        thick = R[:, None] * np.sin(np.pi * np.clip(sh, 0.0, 1.0) ** row['fullAt']) ** row['pointed'] * np.clip(1 + 2.0 * row['gout01'] * gout, 0.25, 2.0)
        th = (np.arange(m) / m * 2 * np.pi)[None, None, :] + (u[:, 14] * 6.2832)[:, None, None]
        ring = (C[:, :, None, :] + (level[:, :, None, :] * (np.cos(th) * row['wideTimes'])[..., None] + third[:, :, None, :] * np.sin(th)[..., None]) * thick[:, :, None, None])  # n, rings, m, 3
        reach = R * max(1.0, row['wideTimes']) * 2.0 + 2.0 * row['waverM']
        lo, hi = C.min(1), C.max(1)
        ok = ((hi[:, 1] + reach < t['topYM'] - 0.09) & (lo[:, 1] - reach > row['leastYM'])
              & (np.minimum(np.abs(lo[:, 0]), np.abs(hi[:, 0])) - reach > t['wayClearM'] + 0.01) & (np.maximum(np.abs(lo[:, 0]), np.abs(hi[:, 0])) + reach < abs(wall) - 0.01)
              & (lo[:, 0] * hi[:, 0] > 0) & (lo[:, 2] - reach > box[0]) & (hi[:, 2] + reach < box[1]))
        q = int(ok.sum())
        if q == 0:
            continue
        # The points of one strand: its tip behind, the rings between, its tip ahead.
        inner = ring[ok][:, 1:-1]  # q, rings - 2, m, 3
        per = (rings - 2) * m + 2
        pts = np.concatenate([C[ok][:, 0:1], inner.reshape(q, -1, 3), C[ok][:, -1:]], 1)
        way_ok = way[ok]
        down = np.concatenate([way_ok[:, 0:1], np.repeat(way_ok[:, 1:-1], m, axis=1), way_ok[:, -1:]], 1)
        round_share = np.concatenate([[0.5], np.tile(np.arange(m) / m, rings - 2), [0.5]])
        along = np.concatenate([D[ok][:, 0:1], np.repeat(D[ok][:, 1:-1], m, axis=1), D[ok][:, -1:]], 1)
        foam = row['foam01'][0] + (row['foam01'][1] - row['foam01'][0]) * u[:, 15] ** row['foamPower']
        tint = np.clip(foam[ok][:, None] + row['foamAhead01'] * np.concatenate([[0.0], np.repeat(np.linspace(0.0, 1.0, rings)[1:-1], m), [1.0]])[None, :], 0.0, 1.0)
        faces = []
        for c in range(m):
            d = (c + 1) % m
            faces.append([0, 1 + c, 1 + d])
            last = 1 + (rings - 3) * m
            faces.append([per - 1, last + d, last + c])
            for r in range(rings - 3):
                a_, b_ = 1 + r * m + c, 1 + r * m + d
                faces.append([a_, a_ + m, b_])
                faces.append([b_, a_ + m, b_ + m])
        faces = np.array(faces, np.int64)
        # Faces look out of the strand: turned if the first strand's first face looks in.
        f0 = pts[0][faces[0]]
        if np.dot(np.cross(f0[1] - f0[0], f0[2] - f0[0]), f0.mean(0) - C[ok][0, 1]) < 0:
            faces = faces[:, ::-1]
        tris = (per * np.arange(q)[:, None, None] + faces[None]).reshape(-1, 3)
        flow = np.stack([pts[:, :, 2], down], -1).reshape(-1, 2)
        uv = np.stack([np.tile(round_share, (q, 1)), down], -1).reshape(-1, 2)
        mesh.add(pts.reshape(-1, 3), flow, tint.reshape(-1), uv, along.reshape(-1, 3), np.ones(q * per), tris)
        made += q
    return {'strands': made}


ICO_T = (1 + 5 ** 0.5) / 2
ICO_P = np.array([[-1, ICO_T, 0], [1, ICO_T, 0], [-1, -ICO_T, 0], [1, -ICO_T, 0], [0, -1, ICO_T], [0, 1, ICO_T], [0, -1, -ICO_T], [0, 1, -ICO_T], [ICO_T, 0, -1], [ICO_T, 0, 1], [-ICO_T, 0, -1], [-ICO_T, 0, 1]]) / (1 + ICO_T * ICO_T) ** 0.5
ICO_F = np.array([[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]])


def froth(mesh, side, t, feet, k, seed, detail, box):
    """The froth where a torrent comes down: many small round lumps of foam, each a closed lump of twenty faces, a little flattened and uneven, thick where the bodies come down and thinner outward, some of them heaped on each other: in place of one smooth mound."""
    f = t.get('froth')
    if not f:
        return {'lumps': 0}
    into, wall = side['into'], side['wallX']
    half_w = side['widthM'] / 2
    n = int(round(f['count'] * detail * detail * side['widthM'] / 1.5))
    u = np.random.RandomState(seed + 9001 * (k + 1)).random_sample((n, 12))
    bell_x = (u[:, 0] + u[:, 1] + u[:, 2] - 1.5) * 2.0 / 3.0  # about -1 to 1, most near 0
    bell_z = (u[:, 3] + u[:, 4] + u[:, 5] - 1.5) * 2.0 / 3.0
    foot_x = feet[0]['reachX']
    x = foot_x + into * (np.where(bell_x > 0, f['runOutM'], f['backM']) * bell_x * 2.0)
    z = side['atZ'] + bell_z * 2.0 * (half_w + f['sideM'])
    near = np.exp(-(bell_x * 2.0) ** 2 - (bell_z * 2.0) ** 2)  # 1 at the foot, less outward
    R = (f['radiusM'][0] + (f['radiusM'][1] - f['radiusM'][0]) * u[:, 6] ** f['radiusPower']) * (0.6 + 0.4 * near)
    y = f['fromYM'] + (f['heapM'] * near * u[:, 7] ** 1.5)
    squash = f['squash'][0] + (f['squash'][1] - f['squash'][0]) * u[:, 8]
    ok = ((np.abs(x) - R > t['wayClearM'] + 0.01) & (np.abs(x) + R < abs(wall) - 0.01) & (z - R > box[0]) & (z + R < box[1]))
    x, y, z, R, squash, near = x[ok], y[ok], z[ok], R[ok], squash[ok], near[ok]
    q = len(x)
    if q == 0:
        return {'lumps': 0}
    # Each lump's twelve points, each pushed in or out a little, the lump turned by its own angle about the upright.
    bump = 1 + f['uneven01'] * (2 * np.random.RandomState(seed + 9101 * (k + 1)).random_sample((q, 12)) - 1)
    ang = u[ok][:, 9] * 6.2832
    co, si = np.cos(ang)[:, None], np.sin(ang)[:, None]
    lx = ICO_P[None, :, 0] * co - ICO_P[None, :, 2] * si
    lz = ICO_P[None, :, 0] * si + ICO_P[None, :, 2] * co
    ly = ICO_P[None, :, 1] + 0 * co
    pts = np.stack([x[:, None] + lx * R[:, None] * bump, y[:, None] + ly * (R * squash)[:, None] * bump, z[:, None] + lz * R[:, None] * bump], -1)
    tris = (12 * np.arange(q)[:, None, None] + ICO_F[None]).reshape(-1, 3)
    f0 = pts[0][ICO_F[0]]
    if np.dot(np.cross(f0[1] - f0[0], f0[2] - f0[0]), f0.mean(0) - np.array([x[0], y[0], z[0]])) < 0:
        tris = tris[:, ::-1]
    far = np.sqrt((pts[:, :, 0] - foot_x) ** 2 + (pts[:, :, 2] - side['atZ']) ** 2)
    down = feet[0]['arcM'] + far
    tint = np.clip(f['foam01'][0] + (f['foam01'][1] - f['foam01'][0]) * u[ok][:, 10], 0.0, 1.0)
    tint = np.clip(tint[:, None] + f['foamOnTop01'] * np.clip(ly, 0.0, 1.0), 0.0, 1.0)
    flow = np.stack([pts[:, :, 2], down], -1).reshape(-1, 2)
    uv = np.stack([np.tile(np.arange(12) / 12.0, (q, 1)), down], -1).reshape(-1, 2)
    out_way = np.stack([into * (pts[:, :, 0] - foot_x), 0 * far, pts[:, :, 2] - side['atZ']], -1) / np.maximum(far, 1e-6)[:, :, None]
    open_ = np.clip(0.7 + 0.3 * ly, 0.4, 1.0)
    mesh.add(pts.reshape(-1, 3), flow, tint.reshape(-1), uv, out_way.reshape(-1, 3), open_.reshape(-1), tris)
    return {'lumps': q}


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
        half_ = side['widthM'] / 2 + t['ridge']['pastM']
        box = (side['atZ'] - half_, side['atZ'] + half_)
        r['drops'] = spray(mesh, side, t, feet, k, shapes['seed'], detail, box)['drops']
        r['strands'] = strands(mesh, side, t, feet, k, shapes['seed'], detail, box)['strands']
        r['lumps'] = froth(mesh, side, t, feet, k, shapes['seed'], detail, box)['lumps']
        told.append({'wall': side['wall'], 'into': side['into'], 'atZ': side['atZ'], 'fromY': side['fromY'], 'widthM': side['widthM'],
                     'jets': len(feet), 'fallS': round(max(q['fallS'] for q in feet), 3), 'footX': round(r['footX'], 3), 'footHalfM': round(r['footHalfM'], 3), 'drops': r['drops'], 'strands': r['strands'], 'lumps': r['lumps']})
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
    # A side's lip may be held to a box of its own (`lip`: its least and greatest y and z in the wall's face): the points
    # in the wall's face, and they alone, are laid evenly into it. (On a line whose config holds lips of its own.)
    for side in t['each']:
        if 'lip' not in side:
            continue
        own = (p[:, 0] < 0) == (side['wallX'] < 0)
        face = own & (np.abs(p[:, 0]) >= np.abs(p[own, 0]).max() - 1e-3)
        for axis, (least, most) in ((1, side['lip']['y']), (2, side['lip']['z'])):
            was0, was1 = p[face, axis].min(), p[face, axis].max()
            p[face, axis] = least + (p[face, axis] - was0) * (most - least) / (was1 - was0)
    p = p.astype(np.float32)
    n = normals_of(p.astype(np.float64), tris)
    # The lips, as the tests read them from the file: the box of each side's points in its wall's face, to a millimetre.
    lips = {}
    for side in t['each']:
        own = p[(p[:, 0] < 0) == (side['wallX'] < 0)]
        face = own[np.abs(own[:, 0]) >= np.abs(own[:, 0]).max() - 1e-3]
        lips['left' if side['wallX'] < 0 else 'right'] = {'min': [round(float(v), 4) for v in face.min(0)], 'max': [round(float(v), 4) for v in face.max(0)], 'points': int(len(face))}
    # (A number of no water torn is written as 0, never as -0: 0 plus it.)
    return {'p': p, 'n': n.astype(np.float32), 'flow': flow.astype(np.float32), 'tint': tint.astype(np.float32), 'uv': uv.astype(np.float32),
            'along': along.astype(np.float32), 'open': open_.astype(np.float32), 'torn': (np.clip(torn, 0.0, 1.0) + 0.0).astype(np.float32), 'tris': tris.astype(np.uint32), 'each': told, 'broughtDown': brought, 'lips': lips, 'tornWritten': bool(t.get('tornWritten', True))}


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
    # `_TORN` is written unless the shapes say not (`tornWritten` false: a line whose surfaces read no such name).
    if not m.get('tornWritten', True):
        blocks = [b for b in blocks if b[0] != '_TORN']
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
        'strands': sum(e.get('strands', 0) for e in m['each']), 'lumps': sum(e.get('lumps', 0) for e in m['each']), 'drops': sum(e.get('drops', 0) for e in m['each']),
        'mostBytes': shapes['torrents'].get('mostBytes'), 'tornWritten': m.get('tornWritten', True),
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
    # The made file may not be larger than the shapes' `mostBytes` (the lead's EEE2 of Dec 13, 2026: it stops itself at
    # 10,000,000; the hosted limit of 10,485,760 stands beside it, word for word, in src/scenes/escape/made.test.ts):
    # both files are made in memory first, and if either is larger nothing is written at all.
    most = shapes['torrents'].get('mostBytes')
    if most is not None:
        for label, detail in (('full', 1.0), ('rough', shapes['torrents']['roughDetail'])):
            size = len(glb_of(build(shapes, detail)))
            if size > most:
                print(json.dumps({'stopped': True, 'set': label, 'bytes': size, 'mostBytes': most, 'written': 'nothing'}))
                sys.exit(2)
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
