# Writes the World Layout report (part C) from the layout data, the area table and the camera fits. Throwaway planning code.
import json, os, glob, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
doc = json.load(open(os.path.join(ROOT, 'planning', 'Swamp Temple Expedition - World Layout.json'))); rows = json.load(open(os.path.join(HERE, 'area_table.json')))
now = subprocess.run(['date', '+%-d %B %Y, %-I:%M %p'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip()
mmss = lambda s: f'{int(s)//60}:{int(s)%60:02d}'
SH = 'world-layout-sheets/'
sheets = sorted(os.path.basename(p) for p in glob.glob(os.path.join(ROOT, 'planning', 'world-layout-sheets', '*.jpg')))
L = []
L += ['# Swamp Temple Expedition - World Layout', '', f'Written {now} Mountain Time by the layout helper, for the manager. Parts A, B and C of the World Layout brief. Part D was cancelled.', '',
      'This is the site drawn to scale in simple boxes: every area, how big it is, where the walker goes, where each scene picture was taken from, and what had to be chosen. Nothing here is built yet.', '',
      '## How to read it', '',
      '- All sizes are in metres. Zero is the threshold of the round door. The way in runs toward minus on the "along" ruler; the walker\'s right is plus on the "across" ruler; up is plus.',
      '- STATED: a brief, the outline or the manager says so. ESTIMATED: read off a picture. CHOSEN: picked in this step where the sources give a range, disagree or say nothing. MEASURED: a number that came from code. UNKNOWN: could not be found.',
      '- Walk times use 1.3 m/s (STATED in the brief). Wading is slower than that, so the two wet areas will run longer than the table says.',
      '- The sheets carry rulers in their margins (small ticks 1 m, long ticks 5 m). No grid is drawn across them. If the manager wants the 1 m grid on the plan and section, run make_sheets.py with --grid.', '',
      '## Files', '',
      '- Data (part A): `planning/Swamp Temple Expedition - World Layout.json`',
      '- Check page and scripts (part B): `spikes/world-layout/` (page.html, render.mjs, build_layout.py, fit_cameras.py, make_sheets.py, make_match_sheets.py, make_report.py)',
      '- Sheets: `planning/world-layout-sheets/`', '- Working notes: `NOTES.md`', '', '## Sheets', '']
for s in sheets:
    if 'Plan' in s or 'Section' in s: L.append(f'- [{s[:-4]}]({SH}{s.replace(" ", "%20")})')
L += ['', 'One camera-match sheet per scene picture. Each has the picture, the grey boxes from the solved camera, and the two laid half and half:', '']
for s in sheets:
    if 'Camera Match' in s: L.append(f'- [{s[:-4]}]({SH}{s.replace(" ", "%20")})')
L += ['', '## Area table', '', '| Area | Size (m) | Walk (m) | Walk time (s) | Stops (s) | Area time (s) | Running total |', '|---|---|---|---|---|---|---|']
for r in rows:
    if r['id'] == '9': L.append(f"| 9 {r['name']} (on foot, heart to boat) | {r['size']} | {r['walk_m']} | {r['walk_s']} | {r['stop_s']} | {r['area_s']} | {r['running_m']} m, {mmss(r['running_s'])} |")
    elif r.get('optional'): L.append(f"| {r['id']} {r['name']} | {r['size']} | {r['walk_m']} (there and back) | {r['walk_s']} | {r['stop_s']} | {r['area_s']} | not counted |")
    else: L.append(f"| {r['id']} {r['name']} | {r['size']} | {r['walk_m']} | {r['walk_s']} | {r['stop_s']} | {r['area_s']} | {r['running_m']} m, {mmss(r['running_s'])} |")
main = [r for r in rows if r['id'] not in ('9', '7a')]; esc = [r for r in rows if r['id'] == '9'][0]; side = [r for r in rows if r['id'] == '7a'][0]
in_m = sum(r['walk_m'] for r in main); in_w = sum(r['walk_m'] for r in main)/doc.get('walk_speed_m_s', 1.3); in_s = sum(r['stop_s'] for r in main)
tot = dict(route_in_m=round(in_m, 1), route_in_walk_s=round(in_w), route_in_stop_s=in_s, route_in_total_s=round(in_w + in_s), side_room_m=side['walk_m'], side_room_s=side['area_s'], escape_foot_m=esc['walk_m'], escape_foot_s=esc['area_s'], escape_boat_m=esc['boat_m'],
           whole_m=round(in_m + esc['walk_m'], 1), whole_s=round(in_w + in_s + esc['area_s']))
json.dump(tot, open(os.path.join(HERE, 'totals.json'), 'w'), indent=1)
L += ['', 'Totals (MEASURED from the path points in the data; the stop lengths are CHOSEN):', '',
      f"- Way in, landing to the idol: {tot['route_in_m']} m. Walking {mmss(tot['route_in_walk_s'])}, stops {mmss(in_s)}, together {mmss(tot['route_in_total_s'])}.",
      f"- Side room, if taken: adds {side['walk_m']} m and {side['area_s']} s (10 s of it reading the journal).",
      f"- Escape on foot, idol to the boat: {esc['walk_m']} m, {esc['area_s']} s at walking speed with {esc['stop_s']} s of stops (5 s on foot; the 6 s last look back is in the boat). The walker would run, so this is the slow end.",
      f"- Escape by boat: {esc['boat_m']} m more. Boat speed is UNKNOWN, so no time is given.",
      f"- Whole film on foot, without the side room and without the boat leg: {tot['whole_m']} m, {mmss(tot['whole_s'])}.",
      '- The hall of roots is long in the table because the walker steps back up the hall for the spider fight (25 s CHOSEN) and returns.',
      '- Needs a ruling: the way in alone comes to about four minutes at walking speed with these stops. If the film is to run three minutes, either the stops or the lengths have to come down. The stops are the easier place.', '',
      'Stops, area by area:', '']
for r in rows:
    if r['stops']: L.append(f"- {r['id']} {r['name']}: " + ' '.join(n for _, n in r['stops']))
L += ['', '## Cameras', '', 'Pass mark: the worst checked point within 5 percent of the picture width (136 px on the 2720 pictures, 124 px on picture 06). Errors are MEASURED by fit_cameras.py.', '',
      '| Picture | Area | Result | Mean error | Worst error | Points |', '|---|---|---|---|---|---|']
npass = 0; fails = []; cams = []
for a in doc['areas']:
    for c in a['cameras']: cams.append((c['scene'], a, c))
for scene, a, c in sorted(cams, key=lambda t: t[0]):
    n = c['fit_numbers']; ok = n['passes']; npass += ok
    if not ok: fails.append(scene)
    pts = n.get('points', n.get('n', 'as 07')) if 'same_as' not in n else 'same camera as 07'
    L.append(f"| {scene} | {a['id']} | {'Pass' if ok else 'Does not pass'} | {n['mean_px']:.0f} px ({n['mean_pct']:.1f}%) | {n['worst_px']:.0f} px ({n['worst_pct']:.1f}%) | {pts} |")
L += ['', f'{npass} of {len(cams)} pass. What to know about them:', '',
      '- 02 The broken boardwalk does not pass. The picture draws the causeway about 23 m long; the layout has 16 m, which pictures 03 and 04 sit on. The temple sits right; the flight and the near stone heads sit too near. The room was not bent to fit.',
      '- 10 Under the water does not pass. The picture draws about 1.9 m of water; the layout has the room waist-deep (1.0 m) as the outline says. See the choice on the depth of the flooded room (for Brandon).',
      '- 07, 08 and 13 share one camera (08 and 13 are painted over 07; MEASURED: their right wall sits within 12 px of 07). It rests on five fixed points, sits 0.3 m over the floor with a wide lens, and does not pass if held at eye height. Treat it as a weak pass.',
      '- 13 shows the hall as seen walking in. Per ruling the round door it shows is at the gate, and the picture stands for the look of the collapse. Water does not race over the floor (logged; timing).',
      '- 11 was set by hand and rests on the two jambs and one corner only. The things in the cell were then placed where that camera sees them. Weak pass.',
      '- 12b was set by hand on the idol alone (0.3 m tall, STATED). Nothing else in it can be checked.',
      '- 14 is held near the line of the boat, 1 to 2 m over the high water. The picture has the water about 4.2 m above the arrival level.',
      '- 06 is held inside the corridor. Left free it backs out through the doorway.',
      '- 01: the dock posts were placed from this picture in the first place, so its pass says only that the picture agrees with a flat deck and posts 1 m tall.',
      '- Things known from one picture only were placed from that picture by its solved camera and are not counted as checks: the far right dock post (01), the fallen head by the flight (03), the two fallen heads by the causeway (04), the near roof hole and the gap in the right wall of the hall (07), the things in the cell (11), the two near piers of the heart (12).', '',
      '## Choices', '', 'Each line: what was chosen between, what is recommended, and why. "For Brandon" marks the ones that change the story, a room or a creature. The rest are for the manager.', '']
for c in doc['choices']:
    who = 'For Brandon' if 'Brandon' in c['who'] else 'For the manager'; extra = c['who'].replace('for Brandon', '').replace('manager', '').strip()
    L.append(f"- {c['what']}. Options: " + '; or '.join(o.rstrip('.') for o in c['options']) + f". Recommended: {c['recommended'].rstrip('.')}. Why: {c['why'].rstrip('.')}. {who}{(' ' + extra) if extra else ''}.")
L += ['', '## Could not be determined', '']
for c in doc['could_not_determine']: L.append(f'- {c}')
L += ['', '## How the check page works', '',
      '- `spikes/world-layout/page.html` loads the data and draws every solid as a flat grey box or cylinder. A list at the top left switches between an overview and each picture camera.',
      '- To open it: in `spikes/world-layout/` run `node render.mjs --serve` and open the address it prints. To re-make the grey views: `node render.mjs` (headless, 1600x900, one page, one camera at a time).',
      '- Order to re-make everything: build_layout.py, fit_cameras.py, render.mjs, make_match_sheets.py, make_sheets.py, make_report.py.',
      '- `node_modules` in that folder is a link to the copy already on this machine (three 0.187.0 and Playwright). Nothing was installed.', '']
open(os.path.join(ROOT, 'planning', 'Swamp Temple Expedition - World Layout.md'), 'w').write('\n'.join(L))
print('written', npass, 'of', len(cams), 'pass; fail:', fails); print(tot)
