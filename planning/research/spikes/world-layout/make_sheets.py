# Draws the plan sheet and the side section sheet from the layout data, and writes the area table (area_table.json).
# Rulers with 1 m ticks sit in the margins. No grid lines are drawn unless --grid is given. Throwaway planning code.
import json, math, os, sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Circle, Rectangle
from matplotlib.ticker import MultipleLocator
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'planning', 'world-layout-sheets'); os.makedirs(OUT, exist_ok=True)
doc = json.load(open(os.path.join(HERE, '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json')))
EYE = doc.get('eye_height_m', 1.65); GRID = '--grid' in sys.argv; SPEED = doc.get('walk_speed_m_s', 1.3)
SIZE = {'1': 'dock platform 4.0 x 2.5; boat rest 4.5 beyond it', '2': 'boardwalk 21 long in all (6.4 of it counted in the landing), 1.2 wide, one bend, to the break', '2a': '18.3 of open water, waist-deep', '3': 'flight 1.75 (six risers), then 16 long; paved way 2.2 wide',
        '4': 'forecourt 3.4 deep x 11 wide; door 2.6 across', '5': '12 long x 2.5 wide x 3.2 high', '6': '15 long x 5 wide x 6.5 high', '7': 'stair 3.3, then 7.0 long x 4.1 wide; waist-deep floor 3.7 under the roof; wading ledge on three sides (landing 1.2, right 1.4, back 1.4); deep pool to the left wall, 2.0 deep',
        '7a': 'passage 3.2 long x 1.0 wide; cell 2.5 x 2.8 x 2.2 high', '8': 'passage 2.1; round chamber 10 across', '9': 'the whole route back, then 36 by boat'}
COL = {'water': '#cfe0ea', 'floor': '#e4e2dc', 'platform': '#c9b79a', 'step': '#cfcac0', 'wall': '#6f6b66', 'pillar': '#4a4744', 'plinth': '#8d8880', 'statue': '#a8876a', 'prop': '#c98f3a', 'tree': '#5d7a4f', 'root': '#7d8f64', 'rock': '#9a958c', 'ceiling': None, 'void': None}
ORDER = ['water', 'floor', 'platform', 'step', 'rock', 'root', 'wall', 'plinth', 'pillar', 'statue', 'prop', 'tree', 'void']
def corners(s):   # footprint on the plan as (z, x) pairs
    cx, _, cz = s['centre']; sx, _, sz = s['size']; t = math.radians(s.get('turn_y_deg', 0) or 0); out = []
    for dx, dz in ((-sx/2, -sz/2), (sx/2, -sz/2), (sx/2, sz/2), (-sx/2, sz/2)):
        out.append((cz + (-dx*math.sin(t) + dz*math.cos(t)), cx + (dx*math.cos(t) + dz*math.sin(t))))
    return out
def plan(ax, zr, xr, labels=True, fs=9):
    ax._mk = []; ax._lab = []; ax._pl = []   # markers (along, across, radius px, group) and labels still to be placed
    for kind in ORDER:
        for a in doc['areas']:
            for s in a['solids']:
                if s['kind'] != kind or (kind == 'water' and s['size'][0] > 30 and False): continue
                if kind == 'floor' and s['centre'][1] < -2.0 and s['size'][0] > 15: continue   # the open swamp bed is left out
                if kind == 'void':
                    ax.add_patch(Polygon(corners(s), closed=True, fill=False, ec='#b8860b', lw=1.2, ls=(0, (3, 2)), zorder=9)); continue
                if s['shape'] == 'cylinder' and s.get('axis', 'y') == 'y':
                    ax.add_patch(Circle((s['centre'][2], s['centre'][0]), s['size'][0]/2, fc=COL[kind], ec='#333', lw=0.4, alpha=0.55 if kind == 'tree' else 1, zorder=ORDER.index(kind)))
                else: ax.add_patch(Polygon(corners(s), closed=True, fc=COL[kind], ec='#333' if kind != 'water' else 'none', lw=0.35, zorder=ORDER.index(kind), alpha=0.8 if s.get('moves') else 1))
    for a in doc['areas']:
        esc = a['id'] == '9'; P = a['path']
        ax.plot([p['p'][2] for p in P], [p['p'][0] + (0.35 if esc else 0) for p in P], color='#1f5fbf' if esc else '#c0261c', lw=1.6 if not esc else 1.3, ls='--' if esc else '-', zorder=20)
        ax._pl.append([(p['p'][2], p['p'][0] + (0.35 if esc else 0)) for p in P])
        for p in P:
            if p['stop_s'] and zr[1] <= p['p'][2] <= zr[0]:
                ax.plot(p['p'][2], p['p'][0] + (0.35 if esc else 0), 'o', ms=5, color='#1f5fbf' if esc else '#c0261c', zorder=21)
                g = len(ax._mk); ax._mk.append((p['p'][2], p['p'][0] + (0.35 if esc else 0), 7.5, g))
                if labels: ax._lab.append((f"{p['stop_s']} s", p['p'][2], p['p'][0] + (0.35 if esc else 0), '#1f5fbf' if esc else '#8a1a12', fs-2, g))
        for o in a.get('openings', []):
            c = o['centre']
            if zr[1] <= c[2] <= zr[0] and labels: ax.plot(c[2], c[0], marker='D', ms=5, mfc='#12a37a', mec='white', mew=0.6, zorder=23); ax._mk.append((c[2], c[0], 8.5, len(ax._mk)))
        for c in a['cameras']:
            if zr[1] <= c['p'][2] <= zr[0]:
                dz, dx = c['look_at'][2] - c['p'][2], c['look_at'][0] - c['p'][0]; n = math.hypot(dz, dx) or 1
                ax.annotate('', xy=(c['p'][2] + 1.6*dz/n, c['p'][0] + 1.6*dx/n), xytext=(c['p'][2], c['p'][0]), arrowprops=dict(arrowstyle='-|>', color='#6a2fa0', lw=1.1), zorder=24)
                g = len(ax._mk)
                for i in range(9): ax._mk.append((c['p'][2] + 1.6*dz/n*i/8, c['p'][0] + 1.6*dx/n*i/8, 5 if i == 8 else 3.5, g))
                if labels: ax._lab.append((c['scene'].split(' ')[0], c['p'][2], c['p'][0], '#6a2fa0', fs-2, g))
    ax.set_xlim(zr[0], zr[1]); ax.set_ylim(xr[1], xr[0]); ax.set_aspect('equal'); ax.set_facecolor('#f4f1ea')
    ax.xaxis.set_major_locator(MultipleLocator(5)); ax.xaxis.set_minor_locator(MultipleLocator(1)); ax.yaxis.set_major_locator(MultipleLocator(5)); ax.yaxis.set_minor_locator(MultipleLocator(1))
    ax.tick_params(which='both', top=True, right=True, labelsize=fs-1); ax.tick_params(which='minor', length=3); ax.tick_params(which='major', length=7)
    if GRID: ax.grid(which='both', lw=0.3, color='#999')
SHORT = {'1': 'platform 4.0 x 2.5', '2': 'planks 1.2 wide', '2a': '18.3 of water, waist-deep', '3': 'flight 1.75, then 16; way 2.2 wide', '4': '3.4 deep, 11 wide', '5': '12 x 2.5, 3.2 high', '6': '15 x 5, 6.5 high', '7': 'stair 3.3; room 7.0 x 4.1; pool 2.0 deep', '8': 'round, 10 across'}
SPAN = {'1': (69.5, 54), '2': (54, 40), '2a': (40, 21.75), '3': (21.75, 4), '4': (4, -1), '5': (-1, -13), '6': (-13, -28.6), '7': (-28.6, -39.5), '7a': None, '8': (-39.5, -51.6)}
def brackets(ax, y, zr, fs=9, sizes=False):
    for a in doc['areas']:
        sp = SPAN.get(a['id'])
        if not sp or sp[0] < zr[1] or sp[1] > zr[0]: continue
        z0, z1 = min(sp[0], zr[0]), max(sp[1], zr[1])
        ax.annotate('', xy=(z1, y), xytext=(z0, y), arrowprops=dict(arrowstyle='|-|', color='#333', lw=0.9, shrinkA=0, shrinkB=0), annotation_clip=False)
        vis = abs(z0 - z1)
        if vis < min(4.5, abs(sp[0]-sp[1])): continue
        ax.text((z0+z1)/2, y, f"{a['id']} {a['name']}" + (f"\n{SHORT[a['id']]}" if (sizes and a['id'] != '4' and vis >= 9) else ''), ha='center', va='bottom', fontsize=fs, color='#111', clip_on=False, linespacing=1.2)

# ---------- labels: placed by code so that none sits on another label or on a marker ----------
from matplotlib.text import Text
import matplotlib.patheffects as pe
def hit(a, b): return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
CHECK = {}
LEAD = {}   # axes -> list of (group, little boxes along the leader line)
def place_labels(fig, ax, fixed=()):
    fig.canvas.draw(); R = fig.canvas.get_renderer(); T = ax.transData; inv = T.inverted(); A = ax.get_window_extent(R).extents
    M = []
    for (zd, xd, r, g) in ax._mk: px, py = T.transform((zd, xd)); M.append((px-r, py-r, px+r, py+r, g))
    placed = [tuple(t.get_window_extent(R).extents) for t in fixed]; leaders = []; LEAD[ax] = []
    ax._plpx = PL = path_boxes(ax)
    Mw = [(q[0]-3, q[1]-3, q[2]+3, q[3]+3) for q in M]   # labels keep 3 px more off every marker
    ANG = [45, -45, 135, -135, 90, -90, 0, 180, 68, -68, 112, -112, 22, -22, 158, -158]
    merged = []   # cameras that stand in one place (07, 08 and 13) share one label
    for lab in ax._lab:
        m = [k for k, q in enumerate(merged) if lab[3] == '#6a2fa0' and q[3] == lab[3] and math.hypot(q[1]-lab[1], q[2]-lab[2]) < 0.4]
        if m: q = merged[m[0]]; merged[m[0]] = (q[0] + ', ' + lab[0],) + q[1:]
        else: merged.append(lab)
    for (txt, zd, xd, col, fs, g) in merged:
        t = ax.text(zd, xd, txt, fontsize=fs, color=col, ha='center', va='center', zorder=30); e = t.get_window_extent(R); w, h = e.width + 10, e.height + 8
        t.set_path_effects([pe.withStroke(linewidth=1.6, foreground='#f4f1ea')])   # pale edge so a label reads over a dark wall
        ax_, ay_ = T.transform((zd, xd)); done = False
        for r, ang, soft in [(r, ang, soft) for soft in (True, False) for r in (13, 18, 24, 32, 42, 54, 68, 84, 102, 122, 145, 170, 200, 235, 275) for ang in ANG]:
            if True:
                ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang)); cx, cy = ax_ + ux*(r + w/2), ay_ + uy*(r + h/2); b = (cx-w/2, cy-h/2, cx+w/2, cy+h/2)
                if b[0] < A[0]+4 or b[1] < A[1]+4 or b[2] > A[2]-4 or b[3] > A[3]-4: continue
                if any(hit(b, q) for q in placed) or any(hit(b, q) for q in Mw) or any(hit(b, q) for q in leaders): continue
                if soft and any(hit(b, q) for q in PL): continue   # first choice: not on a path line either
                nx, ny = min(max(ax_, b[0]+3), b[2]-3), min(max(ay_, b[1]+3), b[3]-3); L = []
                if r > 17:
                    k = int(math.hypot(nx-ax_, ny-ay_)/3) + 1; L = [(ax_ + (nx-ax_)*i/k - 1.5, ay_ + (ny-ay_)*i/k - 1.5, ax_ + (nx-ax_)*i/k + 1.5, ay_ + (ny-ay_)*i/k + 1.5) for i in range(k+1)]
                    if any(hit(l, q) for l in L for q in placed) or any(hit(l, q) for l in L[4:] for q in M if q[4] != g and not (q[0]-2 <= ax_ <= q[2]+2 and q[1]-2 <= ay_ <= q[3]+2)): continue   # a leader may leave through markers that sit on its own start
                    (d0, d1) = inv.transform((ax_, ay_)), inv.transform((nx, ny)); ax.plot([d0[0], d1[0]], [d0[1], d1[1]], color=col, lw=0.6, zorder=29, solid_capstyle='butt')
                    LEAD[ax].append((t, L))
                t.set_position(inv.transform((cx, cy))); placed.append(b); leaders += L; done = True; break
        if not done: print('LABEL NOT PLACED:', txt, zd, xd); t.remove()
def path_boxes(ax):
    T = ax.transData; B = []
    for P in ax._pl:
        Q = [T.transform(p) for p in P]
        for (x0, y0), (x1, y1) in zip(Q, Q[1:]):
            k = int(math.hypot(x1-x0, y1-y0)/3) + 1
            B += [(x0 + (x1-x0)*i/k - 2.5, y0 + (y1-y0)*i/k - 2.5, x0 + (x1-x0)*i/k + 2.5, y0 + (y1-y0)*i/k + 2.5) for i in range(k+1)]
    return B
def count_overlaps(fig, axes, name):
    fig.canvas.draw(); R = fig.canvas.get_renderer(); FW, FH = fig.canvas.get_width_height(); bad = []
    TX = []; skip = set()   # tick numbers outside the ruler's range are not drawn, so they are not counted
    for ax in fig.axes:
        for axis in (ax.xaxis, ax.yaxis):
            lo, hi = sorted(axis.get_view_interval())
            for tk in axis.get_major_ticks() + axis.get_minor_ticks():
                if not (lo - 1e-9 <= tk.get_loc() <= hi + 1e-9): skip.add(id(tk.label1)); skip.add(id(tk.label2))
    for t in fig.findobj(Text):
        if not t.get_visible() or not t.get_text().strip() or id(t) in skip: continue
        e = t.get_window_extent(R).extents
        if e[2] - e[0] < 1 or e[2] < 0 or e[0] > FW or e[3] < 0 or e[1] > FH: continue
        TX.append((t, e))
    for i in range(len(TX)):
        for j in range(i+1, len(TX)):
            if hit(TX[i][1], TX[j][1]): bad.append(('text on text', TX[i][0].get_text()[:40], TX[j][0].get_text()[:40]))
    nm = 0
    for ax in axes:
        T = ax.transData; A = ax.get_window_extent(R).extents
        for (zd, xd, r, g) in getattr(ax, '_mk', []):
            px, py = T.transform((zd, xd)); q = (px-r, py-r, px+r, py+r); nm += 1
            if q[2] < A[0] or q[0] > A[2] or q[3] < A[1] or q[1] > A[3]: continue
            for t, e in TX:
                if hit(e, q): bad.append(('text on marker', t.get_text()[:40], (round(zd, 1), round(xd, 1))))
        on_path = sum(1 for t, e in TX if t.axes is ax and getattr(ax, '_pl', None) and any(hit(e, q) for q in path_boxes(ax))); CHECK.setdefault(name + ' labels on a path line', 0); CHECK[name + ' labels on a path line'] += on_path
        for own, L in LEAD.get(ax, []):
            for t, e in TX:
                if t is not own and any(hit(e, l) for l in L): bad.append(('leader line through text', t.get_text()[:40], own.get_text()))
    for t, e in TX:
        if e[0] < 0 or e[1] < 0 or e[2] > FW or e[3] > FH: bad.append(('text off the sheet', t.get_text()[:40], ''))
    print(f'LABEL CHECK {name}: {len(TX)} texts, {nm} markers, overlaps {len(bad)}; labels lying on a path line: ' + str(CHECK.get(name + ' labels on a path line', 0)))
    for b in bad[:60]: print('   ', b)
    CHECK[name] = dict(texts=len(TX), markers=nm, overlaps=len(bad), list=[list(map(str, b)) for b in bad])

# ---------- plan sheet ----------
W, H, DPI = 3840, 2160, 200
fig = plt.figure(figsize=(W/DPI, H/DPI), dpi=DPI); fig.patch.set_facecolor('#fbfaf7')
fig.text(0.012, 0.972, 'Swamp Temple Expedition - World Layout - Plan (seen from above)', fontsize=15, weight='bold')
fig.text(0.012, 0.951, 'Metres. The way in runs left to right. Zero is the threshold of the round door. The walker\'s right is down the page. Along the bottom: metres along the way in (minus is inside the temple). Rulers: small ticks 1 m, long ticks 5 m.' + ('' if GRID else ' No grid is drawn across the plan.'), fontsize=8.5, color='#333')
def panel(fig, top, zr, vr, left=0.04, wfrac=0.945):
    hfrac = abs(vr[1]-vr[0]) * (wfrac*W/abs(zr[0]-zr[1])) / H
    return fig.add_axes([left, top - hfrac, wfrac, hfrac]), top - hfrac
ax1, b1 = panel(fig, 0.875, (72, -54), (-13, 13)); plan(ax1, (72, -54), (-13, 13), fs=8.5); brackets(ax1, -13.9, (72, -54), fs=8); ax1.set_ylabel('across, m (the walker\'s right is +)', fontsize=7); ax1.set_title('Whole site', fontsize=9.5, loc='left', pad=24)
ax2, b2 = panel(fig, b1 - 0.095, (26, -53), (-8.8, 8.6)); plan(ax2, (26, -53), (-8.8, 8.6), fs=9.5); brackets(ax2, -9.35, (26, -53), fs=8, sizes=True); ax2.set_title('Causeway, gate and temple, larger', fontsize=9.5, loc='left', pad=34)
side_note = ax2.annotate('7a Side room (optional): passage 3.2 x 1.0, cell 2.5 x 2.8', (-32.6, -6.2), fontsize=8, ha='right', va='bottom')
place_labels(fig, ax1); place_labels(fig, ax2, fixed=[side_note])
from matplotlib.lines import Line2D
leg = [Rectangle((0, 0), 1, 1, fc=COL[k], ec='#333', lw=0.4) for k in ('water', 'floor', 'platform', 'step', 'wall', 'pillar', 'statue', 'prop', 'tree', 'root', 'rock')] + [Rectangle((0, 0), 1, 1, fill=False, ec='#b8860b', ls='--'),
       Line2D([0], [0], color='#c0261c', lw=1.6), Line2D([0], [0], color='#1f5fbf', lw=1.3, ls='--'), Line2D([0], [0], marker='o', color='#c0261c', lw=0), Line2D([0], [0], marker='D', mfc='#12a37a', mec='white', lw=0), Line2D([0], [0], color='#6a2fa0', lw=1.1)]
fig.legend(leg, ['water', 'floor', 'deck or raised slab', 'step', 'wall', 'pier or post', 'stone head or statue', 'thing in the room (dimmer if it moves)', 'tree trunk', 'root', 'fallen stone', 'hole to the sky, or door pocket', 'walker\'s path in', 'escape path (drawn 0.35 m to one side)', 'stop (seconds; thin line to its label)', 'opening between areas', 'picture camera and its number'],
           loc='lower center', bbox_to_anchor=(0.5, 0.004), ncol=9, fontsize=7.5, frameon=False)
count_overlaps(fig, [ax1, ax2], 'Plan')
fn = os.path.join(OUT, f'Swamp Temple Expedition - World Layout Plan - {W}x{H}.jpg'); fig.savefig(fn, dpi=DPI, pil_kwargs=dict(quality=92)); plt.close(fig); print(fn)

# ---------- section sheet ----------
def section(ax, zr, yr, fs=9, labels=True):
    WLv = doc.get('water_level_y', -1.2)
    ax.add_patch(Rectangle((21.75, -2.2), 60, WLv + 2.2, fc=COL['water'], ec='none', zorder=0)); ax.plot([81, 21.75], [WLv, WLv], color='#5b8fb0', lw=0.8, zorder=1)
    ax.plot([81, 21.75], [-2.2, -2.2], color='#777', lw=0.8, zorder=1)
    for a in doc['areas']:
        for s in a['solids']:
            k = s['kind']
            if k in ('void',) or (k in ('water', 'floor') and s['size'][0] > 15) or a['id'] == '9': continue
            cx, cy, cz = s['centre']; sx, sy, sz = s['size']; t = math.radians(s.get('turn_y_deg', 0) or 0)
            ez = abs(sx*math.sin(t)) + abs(sz*math.cos(t)); ex = abs(sx*math.cos(t)) + abs(sz*math.sin(t)); cut = (cx - ex/2 <= 0.35 and cx + ex/2 >= -0.35)
            if a['id'] == '7a': cut = False
            if k == 'tree' and not cut and cz > 4: continue
            fc = '#cfe0ea' if k == 'water' else (('#5b5853' if k in ('wall', 'ceiling') else '#8a857d' if k in ('floor', 'step', 'platform', 'plinth') else COL.get(k) or '#999') if cut else '#d9d5cc')
            ax.add_patch(Rectangle((cz - ez/2, cy - sy/2), ez, sy, fc=fc, ec='#444' if cut else '#aaa', lw=0.3, alpha=(0.6 if k == 'water' else 0.4 if k == 'tree' else 1.0) if cut else 0.55, zorder=(6 if k != 'water' else 4) if cut else 2))
    for a in doc['areas']:
        if a['id'] in ('7a',): continue
        esc = a['id'] == '9'; P = a['path']
        ax.plot([p['p'][2] for p in P], [p['p'][1] + (EYE if not esc else EYE + 0.15) for p in P], color='#1f5fbf' if esc else '#c0261c', lw=1.1, ls='--' if esc else '-', zorder=20)
        if not esc: ax.plot([p['p'][2] for p in P], [p['p'][1] for p in P], color='#c0261c', lw=0.7, ls=':', zorder=20)
    ax.set_xlim(zr[0], zr[1]); ax.set_ylim(yr[0], yr[1]); ax.set_aspect('equal'); ax.set_facecolor('#f4f1ea')
    ax.xaxis.set_major_locator(MultipleLocator(5)); ax.xaxis.set_minor_locator(MultipleLocator(1)); ax.yaxis.set_major_locator(MultipleLocator(5)); ax.yaxis.set_minor_locator(MultipleLocator(1))
    ax.tick_params(which='both', top=True, right=True, labelsize=fs-1); ax.tick_params(which='minor', length=3); ax.tick_params(which='major', length=7)
    if GRID: ax.grid(which='both', lw=0.3, color='#999')
fig = plt.figure(figsize=(W/DPI, H/DPI), dpi=DPI); fig.patch.set_facecolor('#fbfaf7')
fig.text(0.012, 0.972, 'Swamp Temple Expedition - World Layout - Side section (cut along the way in)', fontsize=15, weight='bold')
fig.text(0.012, 0.951, 'Metres. Seen from the walker\'s left, so the way in runs left to right. Dark: cut by the centre line. Pale: beside it. Red line: eye height (' + str(EYE) + ' m over the path; dotted: the feet). Blue dashes: the escape, drawn a little higher so both show. Rulers: small ticks 1 m, long ticks 5 m.' + ('' if GRID else ' No grid is drawn.'), fontsize=8.5, color='#333')
ax1, b1 = panel(fig, 0.885, (72, -54), (-4, 9)); section(ax1, (72, -54), (-4, 9), fs=8.5); brackets(ax1, 9.5, (72, -54), fs=8); ax1.set_title('Whole site (the trees run on up out of the sheet)', fontsize=9.5, loc='left', pad=22); ax1.set_ylabel('up, m', fontsize=7)
ax2, b2 = panel(fig, b1 - 0.075, (8, -53), (-3.6, 7.4)); section(ax2, (8, -53), (-3.6, 7.4), fs=9); brackets(ax2, 7.75, (8, -53), fs=8, sizes=True); ax2.set_title('Gate and temple, larger', fontsize=9.5, loc='left', pad=32); ax2.set_ylabel('up, m', fontsize=7)
ax3, b3 = panel(fig, b2 - 0.075, (72, 3), (-3.2, 5)); section(ax3, (72, 3), (-3.2, 5), fs=9); brackets(ax3, 5.35, (72, 3), fs=8, sizes=True); ax3.set_title('Landing to the gate, larger', fontsize=9.5, loc='left', pad=32); ax3.set_ylabel('up, m', fontsize=7); ax3.set_xlabel('along the way in, m (the door threshold is 0; minus is inside the temple)', fontsize=7)
for ax in (ax2, ax3): ax.text(0.995, 0.03, 'Water on arrival: 1.2 below the door threshold. Open swamp bed: 2.2 below.', transform=ax.transAxes, ha='right', fontsize=7, color='#335')
count_overlaps(fig, [ax1, ax2, ax3], 'Section')
json.dump(CHECK, open(os.path.join(HERE, 'label_check.json'), 'w'), indent=1)
fn = os.path.join(OUT, f'Swamp Temple Expedition - World Layout Section - {W}x{H}.jpg'); fig.savefig(fn, dpi=DPI, pil_kwargs=dict(quality=92)); plt.close(fig); print(fn)

# ---------- area table ----------
def dist(a, b): return math.dist(a, b)
WLv2 = doc.get('water_level_y', -1.2)
def wet_in(P, extra=None):   # metres of a path waded on the way in: both feet below the arrival water level
    pts = ([dict(p=extra)] if extra is not None else []) + P
    return sum(dist(pts[i]['p'], pts[i+1]['p']) for i in range(len(pts)-1) if (pts[i]['p'][1] + pts[i+1]['p'][1])/2 < WLv2 - 0.05)
def wet_esc(P, n):   # escape: in water from the foot of the heart steps to the round door (flooded room, hall and log run, chest-deep to knee-deep)
    return sum(dist(P[i]['p'], P[i+1]['p']) for i in range(n) if -39.6 < (P[i]['p'][2] + P[i+1]['p'][2])/2 < 0)
rows = []; total_m = total_s = 0.0; prev = None
for a in doc['areas']:
    P = a['path']; aid = a['id']
    if aid == '9':
        bi = a.get('boat_from_index', len(P)); walk = sum(dist(P[i]['p'], P[i+1]['p']) for i in range(bi - 1)); boat = sum(dist(P[i]['p'], P[i+1]['p']) for i in range(bi - 1, len(P) - 1))
        stops = [(p['stop_s'], p['note']) for p in P if p['stop_s']]; st = sum(s for s, _ in stops); t = walk/SPEED + st
        rows.append(dict(id=aid, name=a['name'], size=SIZE[aid], walk_m=round(walk, 1), walk_s=round(walk/SPEED), stops=stops, stop_s=st, area_s=round(t), boat_m=round(boat, 1), wet_m=round(wet_esc(P, bi - 1), 1), running_m=round(total_m + walk, 1), running_s=round(total_s + t))); total_m += walk; total_s += t; continue
    walk = sum(dist(P[i]['p'], P[i+1]['p']) for i in range(len(P) - 1)); wet = wet_in(P, prev if aid != '7a' else None)
    if aid != '7a':
        if prev is not None: walk += dist(prev, P[0]['p'])
        prev = P[-1]['p']
    stops = [(p['stop_s'], p['note']) for p in P if p['stop_s']]; st = sum(s for s, _ in stops); t = walk/SPEED + st
    if aid != '7a': total_m += walk; total_s += t
    rows.append(dict(id=aid, name=a['name'], size=SIZE[aid], walk_m=round(walk, 1), walk_s=round(walk/SPEED), stops=stops, stop_s=st, area_s=round(t), optional=(aid == '7a'), wet_m=round(wet, 1), running_m=round(total_m, 1), running_s=round(total_s)))
json.dump(rows, open(os.path.join(HERE, 'area_table.json'), 'w'), indent=1)
for r in rows: print(r['id'], r['name'], r['walk_m'], 'm', r['walk_s'], 's walk', r['stop_s'], 's stops', '| running', r['running_m'], 'm', r['running_s'], 's', r.get('boat_m', ''))
