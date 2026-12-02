# Re-makes area_table.json from the layout data without drawing the Plan and Section sheets.
# It runs the area-table code of make_sheets.py as it stands (the SIZE list and everything from "# ---------- area table" on), so the two cannot drift.
# Also prints the unrounded sums and writes them to table_unrounded.json. Throwaway planning code.
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
doc = json.load(open(os.path.join(HERE, '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json')))
SPEED = doc.get('walk_speed_m_s', 1.3); WADE = doc.get('wade_speed_m_s', 0.7)
src = open(os.path.join(HERE, 'make_sheets.py')).read()
i = src.index('\nSIZE = {') + 1; j = src.index('\nCOL = {'); k = src.index('# ---------- area table')
exec(src[i:j]); exec(src[k:])
# unrounded sums, straight from the path points
A = {a['id']: a for a in doc['areas']}; d = math.dist
way_in = 0.0; prev = None; stops_in = 0; wet_in_m = 0.0; per = {}
for a in doc['areas']:
    if a['id'] in ('9', '7a'): continue
    P = a['path']; m = sum(d(P[n]['p'], P[n+1]['p']) for n in range(len(P)-1)) + (d(prev, P[0]['p']) if prev is not None else 0)
    wet_in_m += wet_in(P, prev); prev = P[-1]['p']; way_in += m; stops_in += sum(p['stop_s'] for p in P); per[a['id']] = (m, sum(p['stop_s'] for p in P))
P = A['9']['path']; bi = A['9']['boat_from_index']
esc = sum(d(P[n]['p'], P[n+1]['p']) for n in range(bi-1)); boat = sum(d(P[n]['p'], P[n+1]['p']) for n in range(bi-1, len(P)-1)); esc_wet = wet_esc(P, bi-1)
esc_stop_foot = sum(p['stop_s'] for p in P[:bi]); esc_stop_all = sum(p['stop_s'] for p in P)
U = dict(way_in_m=way_in, escape_foot_m=esc, whole_foot_m=way_in + esc, boat_m=boat, way_in_wet_m=wet_in_m, escape_wet_m=esc_wet, way_in_stop_s=stops_in, escape_stop_s_all=esc_stop_all, escape_stop_s_on_foot=esc_stop_foot,
         way_in_walk_s=way_in/SPEED, way_in_s=way_in/SPEED + stops_in, way_in_wading_s=(way_in - wet_in_m)/SPEED + wet_in_m/WADE + stops_in,
         escape_s=esc/SPEED + esc_stop_all, escape_wading_s=(esc - esc_wet)/SPEED + esc_wet/WADE + esc_stop_all, per_area={k: dict(m=v[0], stop_s=v[1]) for k, v in per.items()})
U['whole_s'] = U['way_in_s'] + U['escape_s']; U['whole_wading_s'] = U['way_in_wading_s'] + U['escape_wading_s']
# each row once more, unrounded: metres, metres waded, seconds at walking speed and with wading (walking and wading only, then with the stops)
R = {}; prev = None
for a in doc['areas']:
    P = a['path']; aid = a['id']; st = sum(p['stop_s'] for p in P)
    if aid == '9': m = esc; w = esc_wet
    else:
        m = sum(d(P[n]['p'], P[n+1]['p']) for n in range(len(P)-1)); w = wet_in(P, prev if aid != '7a' else None)
        if aid != '7a':
            if prev is not None: m += d(prev, P[0]['p'])
            prev = P[-1]['p']
    R[aid] = dict(m=m, wet_m=w, stop_s=st, walk_s=m/SPEED, wade_walk_s=(m - w)/SPEED + w/WADE, area_s=m/SPEED + st, wade_area_s=(m - w)/SPEED + w/WADE + st)
U['rows'] = R
json.dump(U, open(os.path.join(HERE, 'table_unrounded.json'), 'w'), indent=1)
print('UNROUNDED'); [print(' ', k, v) for k, v in U.items()]
