# World Map for Brandon: one clean picture of the whole walk, drawn from the final layout JSON. No rulers, no grid, no stop or camera labels.
# Reads the layout JSON and totals.json; writes only the World Map sheet and map_check.json. Throwaway planning code.
import json, math, os, sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Circle, Rectangle
from matplotlib.lines import Line2D
from matplotlib.path import Path
from matplotlib.transforms import Bbox
from matplotlib.text import Text
from matplotlib.textpath import TextPath
from matplotlib.font_manager import FontProperties
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'planning', 'world-layout-sheets')
doc = json.load(open(os.path.join(HERE, '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json'))); tot = json.load(open(os.path.join(HERE, 'totals.json')))
COL = {'water': '#cfe0ea', 'floor': '#e4e2dc', 'platform': '#c9b79a', 'step': '#cfcac0', 'wall': '#6f6b66', 'pillar': '#4a4744', 'plinth': '#8d8880', 'statue': '#a8876a', 'prop': '#c98f3a', 'tree': '#5d7a4f', 'root': '#7d8f64', 'rock': '#9a958c'}
ORDER = ['water', 'floor', 'platform', 'step', 'rock', 'root', 'wall', 'plinth', 'pillar', 'statue', 'prop', 'tree']
DEEP = '#7aa7cf'   # the deep pool
RED, BLUE, OFF = '#c0261c', '#1f5fbf', 0.5   # the way out is drawn 0.5 m to one side so both lines show
W, H, DPI = 3840, 2160, 200; S = 54.0   # px per metre, the same in both strips
FS = 16.5; MARGIN = 6
def corners(s):
    cx, _, cz = s['centre']; sx, _, sz = s['size']; t = math.radians(s.get('turn_y_deg', 0) or 0); out = []
    for dx, dz in ((-sx/2, -sz/2), (sx/2, -sz/2), (sx/2, sz/2), (-sx/2, sz/2)): out.append((cz + (-dx*math.sin(t) + dz*math.cos(t)), cx + (dx*math.cos(t) + dz*math.sin(t))))
    return out
def outline(s):
    if s['shape'] == 'cylinder' and s.get('axis', 'y') == 'y': return [(s['centre'][2] + s['size'][0]/2*math.cos(a*math.pi/18), s['centre'][0] + s['size'][0]/2*math.sin(a*math.pi/18)) for a in range(36)]
    return corners(s)
def drawn(s): return s['kind'] in ORDER and not (s['kind'] == 'floor' and s['centre'][1] < -2.0 and s['size'][0] > 15)
fig = plt.figure(figsize=(W/DPI, H/DPI), dpi=DPI); fig.patch.set_facecolor('#fbfaf7')
def strip(top_px, zr, xr, left_px=60):
    wpx, hpx = abs(zr[0]-zr[1])*S, abs(xr[1]-xr[0])*S
    ax = fig.add_axes([left_px/W, 1 - (top_px + hpx)/H, wpx/W, hpx/H]); ax._sol = []; ax._pl = []; ax._zr = zr
    for kind in ORDER:
        for a in doc['areas']:
            for s in a['solids']:
                if s['kind'] != kind or not drawn(s): continue
                if kind == 'water' and a['id'] == '9': continue   # escape water is not drawn
                inside_water = kind == 'water' and s['centre'][2] < -1   # water inside the temple on the way in lies over the floor and the steps it covers
                o = outline(s)
                if max(p[0] for p in o) < zr[1] or min(p[0] for p in o) > zr[0] or max(p[1] for p in o) < xr[0] or min(p[1] for p in o) > xr[1]: continue
                if s['shape'] == 'cylinder' and s.get('axis', 'y') == 'y': ax.add_patch(Circle((s['centre'][2], s['centre'][0]), s['size'][0]/2, fc=COL[kind], ec='#333', lw=0.5, alpha=0.6 if kind == 'tree' else 1, zorder=ORDER.index(kind)))
                else:
                    pa = ax.add_patch(Polygon(o, closed=True, fc=COL[kind], ec='#333' if kind != 'water' else 'none', lw=0.5, zorder=3.5 if inside_water else ORDER.index(kind), alpha=0.8 if s.get('moves') else 1))
                    if inside_water:   # shown only where that area has floor or steps under it, so no water shows outside the walls
                        V, C = [], []
                        for q in a['solids']:
                            if q['kind'] in ('floor', 'step') and q['shape'] != 'cylinder':
                                c4 = corners(dict(q, size=[q['size'][0] + 0.4, q['size'][1], q['size'][2] + 0.4])); V += c4 + [c4[0]]; C += [Path.MOVETO, Path.LINETO, Path.LINETO, Path.LINETO, Path.CLOSEPOLY]   # 0.2 m wider all round, to close the seam between one step and the next floor; the overlap lies under the walls
                            elif q['kind'] == 'floor': c36 = outline(q); V += c36 + [c36[0]]; C += [Path.MOVETO] + [Path.LINETO]*35 + [Path.CLOSEPOLY]
                        if V: pa.set_clip_path(Path(V, C), ax.transData)
                ax._sol.append((kind, o, s.get('name', '')))
    for a in doc['areas']:   # the deep pool of the flooded room, in a deeper blue, over the wading water
        for part in (a.get('pool') or {}).get('parts', []):
            o = [(part['min'][2], part['min'][0]), (part['min'][2], part['max'][0]), (part['max'][2], part['max'][0]), (part['max'][2], part['min'][0])]
            if max(p[0] for p in o) < zr[1] or min(p[0] for p in o) > zr[0]: continue
            ax.add_patch(Polygon(o, closed=True, fc=DEEP, ec='none', zorder=3.6)); ax._sol.append(('water', o, 'deep pool'))
    way_in = [(p['p'][2], p['p'][0]) for a in doc['areas'] if a['id'] not in ('7a', '9') for p in a['path']]   # one unbroken line, landing to idol, in area order
    for aid, P in [('in', way_in)] + [(a['id'], [(p['p'][2], p['p'][0] + (OFF if a['id'] == '9' else 0)) for p in a['path']]) for a in doc['areas'] if a['id'] in ('7a', '9')]:
        esc = aid == '9'
        ax.plot([p[0] for p in P], [p[1] for p in P], color=BLUE if esc else RED, lw=3.0 if esc else 3.4, ls=(0, (3.2, 2.0)) if esc else '-', zorder=20, solid_capstyle='round', solid_joinstyle='round'); ax._pl.append((P, 3.0 if esc else 3.4))
    ax.set_xlim(zr[0], zr[1]); ax.set_ylim(xr[1], xr[0]); ax.set_facecolor('#f1ede4'); ax.set_xticks([]); ax.set_yticks([])
    for sp in ax.spines.values(): sp.set_color('#8a857d'); sp.set_linewidth(0.8)
    return ax, top_px, top_px + hpx
ZA, XA, ZB, XB = (71, 2.5), (-5.0, 9.0), (5.5, -53), (-9.0, 6.6)
axA, a0, a1 = strip(292, ZA, XA); axB, b0, b1 = strip(a1 + 150, ZB, XB)
# ---------- texts ----------
def ftext(xpx, ypx, s, **k): return fig.text(xpx/W, 1 - ypx/H, s, **k)
title = ftext(60, 40, 'Swamp Temple Expedition - World Map', fontsize=28, weight='bold', va='top', ha='left')
sub = ftext(60, 150, f"The way in is about {tot['route_in_m']:.0f} m on foot, from the landing to the idol. The way out is about {tot['escape_foot_m']:.0f} m on foot back to the boat, then about {tot['escape_boat_m']:.0f} m by boat.", fontsize=FS, va='top', ha='left', color='#222')
SPAN = {'1': (69.5, 54), '2': (54, 40), '2a': (40, 21.75), '3': (21.75, 4), '4': (4, -1), '5': (-1, -13), '6': (-13, -28.6), '7': (-28.6, -39.5), '7a': (-35.45, -39.45), '8': (-39.5, -51.6), '9': (58, 23)}
NAMES = {a['id']: f"{a['id']} {a['name']}" for a in doc['areas']}
def band(ax, ypx, ids):
    out = []
    for i in ids:
        z0, z1 = SPAN[i]; z0, z1 = min(z0, ax._zr[0]), max(z1, ax._zr[1]); xpx = ax.get_position().x0*W + (ax._zr[0] - (z0+z1)/2)*S
        out.append(ftext(xpx, ypx, NAMES[i], fontsize=FS, ha='center', va='center', color='#111'))
    return out
names = band(axA, a0 - 36, ['1', '2', '2a', '3']) + band(axB, b0 - 36, ['7a']) + band(axB, b1 + 36, ['4', '5', '6', '7', '8'])
cues = [ftext(60 + abs(ZA[0]-ZA[1])*S, a1 + 36, 'continues below', fontsize=FS, ha='right', va='center', color='#333'), ftext(60, b0 - 36, 'continued from above', fontsize=FS, ha='left', va='center', color='#333')]
# legend and scale bar, in the clear space to the right of the lower strip
lx = 60 + abs(ZB[0]-ZB[1])*S + 70; ly = b0 + 150; extra = []   # extra: lines that texts must also keep off
def fline(x0, y0, x1, y1, **k):
    fig.add_artist(Line2D([x0/W, x1/W], [1 - y0/H, 1 - y1/H], **k)); extra.append((x0, y0, x1, y1, k.get('lw', 1)))
leg = []
fline(lx, ly, lx + 130, ly, color=RED, lw=3.4); leg.append(ftext(lx + 160, ly, 'The way in', fontsize=FS, va='center', ha='left'))
fline(lx, ly + 90, lx + 130, ly + 90, color=BLUE, lw=3.0, ls=(0, (3.2, 2.0))); leg.append(ftext(lx + 160, ly + 90, 'The way out', fontsize=FS, va='center', ha='left'))
fig.add_artist(Rectangle(((lx)/W, 1 - (ly + 180 + 24)/H), 130/W, 48/H, fc=COL['water'], ec='#666', lw=0.6)); extra.append((lx, ly + 180 - 24, lx + 130, ly + 180 + 24, 1)); leg.append(ftext(lx + 160, ly + 180, 'Water', fontsize=FS, va='center', ha='left'))
fig.add_artist(Rectangle(((lx)/W, 1 - (ly + 270 + 24)/H), 130/W, 48/H, fc=DEEP, ec='#666', lw=0.6)); extra.append((lx, ly + 270 - 24, lx + 130, ly + 270 + 24, 1)); leg.append(ftext(lx + 160, ly + 270, 'Deep water', fontsize=FS, va='center', ha='left'))
sy = ly + 430; fline(lx, sy, lx + 10*S, sy, color='#111', lw=2.2); fline(lx, sy - 14, lx, sy + 14, color='#111', lw=1.6); fline(lx + 10*S, sy - 14, lx + 10*S, sy + 14, color='#111', lw=1.6)
leg.append(ftext(lx + 5*S, sy - 50, '10 m', fontsize=FS, va='center', ha='center'))
# ---------- boxes in sheet pixels (y down is not used; all boxes are in display coordinates, y up) ----------
fig.canvas.draw(); R = fig.canvas.get_renderer()
def hit(a, b): return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
def grow(b, m): return (b[0]-m, b[1]-m, b[2]+m, b[3]+m)
def path_boxes(ax):
    T = ax.transData; B = []
    for P, lw in ax._pl:
        hw = lw*DPI/72/2; Q = [T.transform(p) for p in P]
        for (x0, y0), (x1, y1) in zip(Q, Q[1:]):
            k = int(math.hypot(x1-x0, y1-y0)/3) + 1; B += [(x0 + (x1-x0)*i/k - hw, y0 + (y1-y0)*i/k - hw, x0 + (x1-x0)*i/k + hw, y0 + (y1-y0)*i/k + hw) for i in range(k+1)]
    return B
def solid_hits(ax, b):   # b in display px. Things and walls: any touch counts. Floor and water fills: only their edges count, so a name lies wholly on one fill.
    T = ax.transData; bb = Bbox([[b[0], b[1]], [b[2], b[3]]]); n = []
    for kind, o, name in ax._sol:
        P = Path([tuple(T.transform(p)) for p in o] + [tuple(T.transform(o[0]))])
        if P.intersects_bbox(bb, filled=kind not in ('water', 'floor')): n.append((kind, name))
    return n
def FILLS(ax): return {(kind, name) for kind, o, name in ax._sol if kind in ('water', 'floor', 'platform', 'step')}   # a pointer may cross ground
PB = {ax: path_boxes(ax) for ax in (axA, axB)}
EX = [(min(x0, x1) - lw*DPI/144, H - max(y0, y1) - lw*DPI/144, max(x0, x1) + lw*DPI/144, H - min(y0, y1) + lw*DPI/144) for (x0, y0, x1, y1, lw) in extra]
FRAMES = [tuple(ax.get_window_extent(R).extents) for ax in (axA, axB)]
# ---------- the three labels inside the plan, placed by code on clear floor or water ----------
inside = []
def place(ax, txt, z, x, bold=True, pointer=True):
    T = ax.transData; inv = T.inverted(); A = ax.get_window_extent(R).extents; t = ax.text(z, x, txt, fontsize=FS, weight='bold' if bold else 'normal', color='#111', ha='center', va='center', zorder=30)
    e = t.get_window_extent(R); w, h = e.width, e.height; px, py = T.transform((z, x)); others = [tuple(q.get_window_extent(R).extents) for q in inside]
    for r in (40, 55, 70, 90, 110, 135, 160, 190, 225, 265, 310, 360, 420):
        for ang in (90, -90, 60, 120, -60, -120, 30, 150, -30, -150, 0, 180):
            ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang)); cx, cy = px + ux*(r + w/2), py + uy*(r + h/2); b = (cx-w/2, cy-h/2, cx+w/2, cy+h/2); g = grow(b, MARGIN + 8)   # inside the plan a name keeps 14 px off everything
            if g[0] < A[0] or g[1] < A[1] or g[2] > A[2] or g[3] > A[3]: continue
            if any(hit(g, q) for q in PB[ax]) or any(hit(g, q) for q in others) or solid_hits(ax, g): continue
            nx, ny = min(max(px, b[0]), b[2]), min(max(py, b[1]), b[3]); d = math.hypot(nx-px, ny-py)
            if pointer and d > 30:   # the pointer may not cross a wall or a thing, other than the thing it points at
                own = {(k, n) for k, n in solid_hits(ax, (px-1, py-1, px+1, py+1))}; k = int(d/6) + 1
                if any(set(solid_hits(ax, (px + (nx-px)*i/k - 2, py + (ny-py)*i/k - 2, px + (nx-px)*i/k + 2, py + (ny-py)*i/k + 2))) - own - {s_ for s_ in own} - FILLS(ax) for i in range(k+1)): continue
            t.set_position(inv.transform((cx, cy)))
            if d > 30 and pointer:   # thin pointer from the name toward the place, stopping short of both
                p0 = inv.transform((px + (nx-px)*16/d, py + (ny-py)*16/d)); p1 = inv.transform((px + (nx-px)*(d-8)/d, py + (ny-py)*(d-8)/d)); ax.plot([p0[0], p1[0]], [p0[1], p1[1]], color='#111', lw=1.0, zorder=29)
            inside.append(t); return t
    print('NOT PLACED', txt); t.remove()
start = doc['areas'][0]['path'][0]['p']; a9 = [a for a in doc['areas'] if a['id'] == '9'][0]; boat = a9['boat']['to_p']
idol = [s for a in doc['areas'] for s in a['solids'] if 'idol' in s.get('name', '').lower()]; ip = idol[0]['centre'] if idol else [a for a in doc['areas'] if a['id'] == '8'][0]['path'][-1]['p']
print('idol solid:', idol[0].get('name') if idol else 'none (end of the way in used)', [round(v, 1) for v in ip])
place(axA, 'Start', start[2], start[0]); place(axA, NAMES['9'], 46.0, 5.2 + OFF, bold=False, pointer=False); place(axA, 'The boat', boat[2], boat[0]); place(axB, 'The idol', ip[2], ip[0])
# ---------- the check ----------
fig.canvas.draw(); R = fig.canvas.get_renderer(); bad = []; TX = [(t, tuple(t.get_window_extent(R).extents)) for t in fig.findobj(Text) if t.get_visible() and t.get_text().strip()]
for i in range(len(TX)):
    for j in range(i+1, len(TX)):
        if hit(grow(TX[i][1], MARGIN), TX[j][1]): bad.append(('text near text', TX[i][0].get_text()[:30], TX[j][0].get_text()[:30]))
npb = nsol = 0
for t, e in TX:
    g = grow(e, MARGIN)
    if e[0] < 0 or e[1] < 0 or e[2] > W or e[3] > H: bad.append(('text off the sheet', t.get_text()[:30], ''))
    if any(hit(g, q) for q in EX): bad.append(('text near a legend line or the scale bar', t.get_text()[:30], ''))
    for ax, fr in zip((axA, axB), FRAMES):
        if t.axes is ax:
            if any(hit(g, q) for q in PB[ax]): bad.append(('text near a path line', t.get_text()[:30], ''))
            for kind, name in solid_hits(ax, g): bad.append(('text near a wall or thing' if kind not in ('water', 'floor') else 'text across the edge of a fill', t.get_text()[:30], f'{kind} {name}'))
        elif hit(g, fr): bad.append(('text near the plan frame', t.get_text()[:30], ''))
npb = sum(len(v) for v in PB.values()); nsol = len(axA._sol) + len(axB._sol)
caps = {}
for t, e in TX:
    fp = FontProperties(size=t.get_fontsize(), weight=t.get_weight()); caps[t.get_text()[:30]] = round(TextPath((0, 0), 'H', prop=fp).get_extents().height * DPI/72, 1)
small = {k: v for k, v in caps.items() if v < 30}
for k in small: bad.append(('cap height under 30 px', k, str(small[k])))
print(f'MAP CHECK: {len(TX)} texts, {npb} path-line boxes, {nsol} solids drawn, {len(EX)} legend and scale lines, margin {MARGIN} px, overlaps {len(bad)}; smallest cap height {min(caps.values())} px')
for b in bad: print('   ', b)
json.dump(dict(texts=[t.get_text() for t, e in TX], n_texts=len(TX), path_line_boxes=npb, solids=nsol, legend_and_scale_lines=len(EX), margin_px=MARGIN, overlaps=len(bad), list=[list(map(str, b)) for b in bad], cap_height_px=caps, px_per_m=S), open(os.path.join(HERE, 'map_check.json'), 'w'), indent=1)
fn = os.path.join(OUT, f'Swamp Temple Expedition - World Map - {W}x{H}.jpg') if '--test' not in sys.argv else '/tmp/map_test.jpg'
fig.savefig(fn, dpi=DPI, pil_kwargs=dict(quality=92)); print(fn, 'strips px rows', a0, a1, b0, b1)
