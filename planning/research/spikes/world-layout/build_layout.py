# Part A: builds "planning/Swamp Temple Expedition - World Layout.json" (without cameras; fit_cameras.py adds them).
# Throwaway planning code. Frame: metres, +y up, right-handed, walker goes in along -z, +x is the walker's right.
import json, math, subprocess, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json')
WL = -1.2      # water level on arrival (CHOSEN: six 0.2 m risers show above the water in pictures 02 and 03)
BED = -2.2     # bed under the path (waist-deep = 1.0 m, outline)
DECK = -0.7    # dock and boardwalk deck top (0.5 m above the water, inventory)
E, S, C = 'ESTIMATED', 'STATED', 'CHOSEN'

def box(name, kind, c, s, basis=E, note='', turn=0, moves=False, **kw):
    d = dict(name=name, kind=kind, shape='box', centre=[round(v, 3) for v in c], size=[round(v, 3) for v in s], turn_y_deg=turn, moves=moves, basis=basis, note=note); d.update(kw); return d
def bx(name, kind, x0, x1, y0, y1, z0, z1, basis=E, note='', moves=False, **kw):
    return box(name, kind, [(x0+x1)/2, (y0+y1)/2, (z0+z1)/2], [abs(x1-x0), abs(y1-y0), abs(z1-z0)], basis, note, 0, moves, **kw)
def cyl(name, kind, x, z, dia, y0, y1, basis=E, note='', moves=False, axis='y', **kw):
    d = dict(name=name, kind=kind, shape='cylinder', centre=[round(x, 3), round((y0+y1)/2, 3), round(z, 3)], size=[dia, round(y1-y0, 3), dia], turn_y_deg=0, moves=moves, basis=basis, note=note, axis=axis)
    if 'thick' in kw: d['size'][2] = kw.pop('thick')   # a disc standing on edge: the third size is its thickness
    d.update(kw); return d
def trunk(name, x, z, dia, basis=E, note=''):
    return cyl(name, 'tree', x, z, dia, BED, 16.0, basis, (note + ' Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.').strip())
def opening(name, c, w, h, leads, basis=C):
    return dict(name=name, centre=c, width=w, height=h, leads_to=leads, basis=basis)
def pt(x, y, z, stop=0, note=''):
    return dict(p=[round(x, 3), round(y, 3), round(z, 3)], stop_s=stop, note=note)

areas = []
# ------------------------------------------------------------------ area 1: the landing
posts = [('Near mooring post (machete stuck in its top, iron hook with the lantern)', 3.79, 64.38), ('Dock post, far right', 4.80, 63.78), ('Dock post, leaning, left', 2.87, 60.6),
         ('Dock post, far left', 1.80, 59.5), ('Dock post, centre far', 3.59, 58.6), ('Dock post, right far', 4.52, 60.2), ('Boardwalk post', 2.2, 56.0)]
a1 = dict(id='1', name='The landing',
  bounds=dict(min=[-18, BED, 44], max=[24, 16, 72]), fog_end_m=40, water_level_y=WL, bed_y=BED,
  note='Open to the sky. Fog distance ESTIMATED 40 m (inventory). Escape: the boat is no longer here (see area 9).',
  solids=[
    bx('Swamp water, landing', 'water', -18, 24, WL-0.02, WL, 44, 72, C, 'One water level for the whole site on arrival: y -1.2.'),
    bx('Bed under the landing', 'floor', -18, 24, BED-0.2, BED, 44, 72, C, 'Bottom under the path, 1.0 m below the surface (waist-deep, outline).'),
    bx('Landing platform of the dock', 'platform', 2.9, 5.4, DECK-0.1, DECK, 60.4, 64.4, E, '4 long, 2.5 wide, deck 0.5 above the water (inventory). Set square to the frame (CHOSEN); picture 01 sees it at an angle.'),
    box('Boardwalk, first run from the platform', 'platform', [2.95, DECK-0.05, 57.2], [1.2, 0.1, 6.4], E, '1.2 wide (inventory). Leaves the far left of the platform. The inventory has 12 m in frame; the first 6.4 m is in this area, the rest in area 2.', turn=math.degrees(math.atan2(3.0-2.9, 60.4-54))),
    bx('Flat boat', 'prop', 2.5, 3.7, WL-0.15, WL+0.3, 64.95, 69.45, C, 'Rest: bow against the near corner of the platform. 1.2 wide (ESTIMATED), 4.5 long (CHOSEN: only the front 1.5 m is pictured). Travel: drifts in the last 3 m along -z and nudges the dock. At the end it waits at the foot of the causeway flight (area 9), about 43 m from here in a straight line. RULED: the flood lifts it off its mooring and the water running in toward the temple carries it there.', moves=True),
    box('Alligator (wake)', 'prop', [-4.0, WL-0.15, 55.0], [0.9, 0.4, 3.8], E, 'Rest at the first sight: 15 m from the bow, ahead and left (picture 01). 3.8 long is CHOSEN from the inventory 3.5 to 4. Line through the water (field "line"): away from the landing, past the broken end of the boardwalk, to the duckweed right of the causeway steps. About 50 m in all.', turn=40, moves=True,
        line=[[-4.0, WL, 55.0], [-9.0, WL, 48.0], [-7.0, WL, 41.0], [4.0, WL, 38.6], [8.0, WL, 34.0], [7.0, WL, 28.5]]),
    box('Sunken plank beside the dock', 'prop', [1.6, BED+0.3, 63.2], [0.25, 0.05, 1.5], E, '', turn=50),
    box('Pale roots under the surface beside the dock', 'root', [1.4, BED+0.25, 62.4], [3.0, 0.3, 2.0], E, 'Not on the path.'),
  ] + [bx(n, 'pillar', x-0.1, x+0.1, BED, DECK+1.0, z-0.1, z+0.1, C, '0.2 thick (ESTIMATED). Top 1.0 above the deck (CHOSEN, low end of 1.0 to 1.5). Position read from picture 01.') for n, x, z in posts] + [
    trunk('Giant trunk beside the dock (left of the boardwalk)', 1.2, 58.0, 3.0, E, 'Read from picture 01.'),
    trunk('Trunk, left', -2.85, 51.0, 2.5, E, 'Read from picture 01.'),
    trunk('Trunk, right of the boardwalk', 5.2, 55.5, 2.2, E, 'Read from picture 01.'),
    trunk('Trunk, far right', 13.6, 48.3, 2.5, E, 'Read from picture 01.'),
    trunk('Trunk, right near', 9.0, 61.0, 2.8, E, 'Read from picture 01 (right edge of frame).'),
    trunk('Trunk, far left', -11.0, 50.0, 2.4, E, 'Read loosely from picture 01; in the fog.'),
    trunk('Trunk, left far', -8.0, 58.0, 2.2, E, 'Read loosely from picture 01; in the fog.'),
  ],
  openings=[opening('Boardwalk on toward the break', [2.9, DECK, 54.0], 1.2, 0, '2')],
  path=[pt(3.1, WL+0.1, 66.0, 0, 'In the boat (floor about 0.1 above the water).'), pt(3.4, DECK, 64.2, 6, 'Step off onto the platform. Pull the machete out of the mooring post (3 s). Lift the lantern off its hook (3 s).'),
        pt(3.0, DECK, 60.4, 0, 'Onto the boardwalk at the far left of the platform.'), pt(2.9, DECK, 54.0, 0, 'Along the first run.')],
  fires=[dict(name='Low sun through the fog between the trunks', p=[12.0, 9.0, 40.0], state='sun shaft', note='Outdoor shafts come from the one site sun (see "sun"). Point is where the brightest fan starts in picture 01, ESTIMATED.')],
  cameras=[])
areas.append(a1)
# ------------------------------------------------------------------ area 2: the boardwalk
def seg(name, x0, z0, x1, z1, w=1.4, note=''):
    L = math.hypot(x1-x0, z1-z0); return box(name, 'platform', [(x0+x1)/2, DECK-0.05, (z0+z1)/2], [w, 0.1, L], C, note, turn=round(math.degrees(math.atan2(x1-x0, z1-z0)), 1))
a2 = dict(id='2', name='The boardwalk',
  bounds=dict(min=[-12, BED, 38], max=[14, 16, 56]), fog_end_m=45, water_level_y=WL, bed_y=BED,
  note='Length is UNKNOWN in the inventory. CHOSEN: 14.6 m in this area (21 m of boardwalk from the platform to the break), with one bend round the big trunk so it winds as the outline says. Escape: not walked again (the boat leaves from the causeway).',
  solids=[
    bx('Swamp water, boardwalk', 'water', -12, 14, WL-0.02, WL, 38, 56, C), bx('Bed under the boardwalk', 'floor', -12, 14, BED-0.2, BED, 38, 56, C),
    seg('Boardwalk, bend 1', 2.9, 54, 1.5, 49, note='Not pictured (the middle of the boardwalk). CHOSEN.'), seg('Boardwalk, bend 2', 1.5, 49, 0, 46, note='Not pictured. CHOSEN.'),
    seg('Boardwalk, last run to the break', 0, 46, 0, 40, note='1.4 wide (ESTIMATED). Ends broken at z 40. On the temple axis, so picture 02 looks straight at the door.'),
    bx('Vine curtain across the boardwalk', 'prop', -0.9, 0.9, DECK, DECK+3.5, 44.35, 44.65, C, 'Not pictured: size and place CHOSEN. Cut by the walker: strands fall up to 3.5 m and float. 4.5 m before the break.', moves=True),
    box('Fallen branch across the planks', 'prop', [-0.2, DECK+0.06, 41.3], [3.0, 0.12, 0.12], E, 'Picture 02.', turn=20),
    bx('Loose plank standing on end at the break', 'prop', 0.5, 0.75, DECK-0.4, DECK+0.8, 40.0, 40.1, E, 'Picture 02. The outline also asks for planks hanging and floating: not pictured.'),
    bx('Snapped posts at the break', 'pillar', -0.75, -0.6, BED, DECK-0.2, 39.4, 39.55, C, 'Outline asks for snapped posts; not pictured.'),
    trunk('Near trunk left of the break', -4.6, 37.6, 2.8, E, 'Picture 02.'), trunk('Near trunk right of the break', 4.7, 38.0, 2.8, E, 'Picture 02.'),
    trunk('Trunk, boardwalk left', -5.5, 47.0, 2.4, C, 'The outline has the boardwalk winding between giant trunks; not pictured.'), trunk('Trunk, boardwalk right', 4.6, 47.5, 2.6, C, 'Not pictured.'),
  ],
  openings=[opening('Broken end, climb down into the water', [0, DECK, 40.0], 1.4, 0, '2a')],
  path=[pt(1.5, DECK, 49.0, 0, 'Round the bend.'), pt(0, DECK, 46.0), pt(0, DECK, 44.8, 5, 'Cut the hanging vine curtain (5 s).'), pt(0, DECK, 40.6, 8, 'The broken end. The alligator glides past below, its eyes shine in the lantern, it slides under (8 s).')],
  fires=[], cameras=[])
areas.append(a2)
# ------------------------------------------------------------------ area 2a: the crossing
FT = 20.0; TREAD = 0.35   # top of the causeway flight (z), tread depth
ZW = FT + 5*TREAD         # 21.75: where the flight meets the water (riser 6 stands in the water)
a2a = dict(id='2a', name='The crossing',
  bounds=dict(min=[-10, BED, ZW], max=[10, 16, 40]), fog_end_m=45, water_level_y=WL, bed_y=BED,
  note='Length CHOSEN 18.25 m from the break to the water edge of the flight. The outline says about 25; the inventory read 18 to 25 off picture 02. Width 20 (inventory). Escape: crossed by boat, not on foot; the wave rolls over it (1 to 1.5 m high, picture 14).',
  solids=[
    bx('Swamp water, crossing', 'water', -10, 10, WL-0.02, WL, ZW, 40, C), bx('Bed under the crossing', 'floor', -10, 10, BED-0.2, BED, FT, 40, C, 'Waist-deep: 1.0 m (outline). Picture 03 reads 0.5 to 1.0 near the camera.'),
    bx('Old post, left 1', 'pillar', -4.5, -4.3, BED, WL+2.0, 28.9, 29.1, E, 'Picture 03.'), bx('Old post, left 2', 'pillar', -3.7, -3.5, BED, WL+1.6, 26.9, 27.1, E, 'Picture 03.'),
    bx('Old post, left 3', 'pillar', -5.6, -5.4, BED, WL+0.8, 32.4, 32.6, E, 'Inventory counts 3 on the left; this one is placed loosely.'),
    bx('Old post, right 1', 'pillar', 2.1, 2.3, BED, WL+1.0, 24.3, 24.5, E, 'Picture 03.'), bx('Old post, right 2', 'pillar', 2.9, 3.1, BED, WL+1.2, 26.9, 27.1, E, 'Picture 03.'),
    box('Fallen head lying in the water, left of the steps', 'statue', [-4.4, WL-0.1, 23.2], [1.8, 1.8, 1.2], E, '1.8 long, 1.0 showing above the water (inventory). Picture 03.', turn=15),
    cyl('Stone disc in the shallows by the steps', 'prop', 1.3, 23.0, 0.85, BED+0.2, BED+0.32, C, 'Not pictured in place. Size UNKNOWN: 0.85 is the socket hole it has to fit (picture 05). Picked up here and carried to the gate, about 23 m.', moves=True),
    box('Pale roots under the surface on the path', 'root', [0.6, BED+0.15, 33.0], [4.0, 0.3, 1.2], E, 'Picture 03 foreground. The path steps over them.', turn=25),
    box('Sunken plank on the path', 'prop', [-0.8, BED+0.1, 34.5], [0.3, 0.06, 2.5], E, 'Picture 03 foreground.', turn=35),
    trunk('Trunk, crossing left', -7.2, 28.0, 2.8, E, 'Picture 03.'), trunk('Trunk, crossing right 1', 6.6, 27.5, 2.6, E, 'Picture 03.'), trunk('Trunk, crossing right 2', 8.0, 31.5, 2.6, E, 'Picture 03.'),
    trunk('Trunk, crossing left far', -8.5, 34.0, 2.4, E, 'Inventory counts 6 near; placed loosely.'), trunk('Trunk, crossing right far', 8.8, 36.0, 2.4, E, 'Placed loosely.'),
    trunk('Trunk behind the platform, left', -8.5, 17.0, 2.2, E, 'Picture 03 (behind the retaining wall).'),
  ],
  openings=[opening('Up the causeway flight', [0, WL, ZW], 4.0, 0, '3', E)],
  path=[pt(0, BED, 39.4, 4, 'Climb down off the broken end (4 s). Lantern held up.'), pt(-0.6, BED, 33.0, 0, 'Wade. Things brush past under the water.'), pt(0.6, BED, 28.0, 3, 'The alligator eyes shine once more, off to the right (3 s).'),
        pt(1.2, BED, 23.9, 5, 'Find the carved stone disc in the shallows and lift it (5 s).')],
  fires=[], cameras=[])
areas.append(a2a)
# ------------------------------------------------------------------ area 3: the causeway
steps = [bx(f'Flight step {k}', 'step', -2, 2, BED, -0.2*k, FT+TREAD*(k-1), FT+TREAD*k, C, 'Riser 0.2 (inventory), tread 0.35 (CHOSEN). Steps 1 to 5 are dry, step 6 is awash, 7 to 10 are under water.' if k == 1 else '') for k in range(1, 11)]
def head(name, x, z, base_y, h, note, w=1.8, turn=0, basis=E):
    return box(name, 'statue', [x, base_y+h/2, z], [w, h, w], basis, note, turn=turn)
a3 = dict(id='3', name='The causeway',
  bounds=dict(min=[-9, BED, 4], max=[9, 16, ZW]), fog_end_m=35, water_level_y=WL, bed_y=BED,
  note='Length CHOSEN: 16 m from the forecourt edge (z 4) to the top of the flight (z 20). Ratios MEASURED in the pictures give 12 m (03), about 20 m (04) and about 23 m (02). The inventory had 25 m against under 8 m. Deck 1.2 above the water (CHOSEN; inventory 1.0 and 1.2). Escape: run back along it with the temple sinking behind; the water rises over the deck.',
  solids=steps + [
    bx('Swamp water, causeway left', 'water', -9, -1.4, WL-0.02, WL, 4, ZW, C), bx('Swamp water, causeway right', 'water', 1.4, 9, WL-0.02, WL, 4, ZW, C), bx('Bed beside the causeway', 'floor', -9, 9, BED-0.2, BED, 4, FT, C),
    bx('Flight side wall, left', 'wall', -2.4, -2.0, BED, 0.1, FT, FT+2.1, E, '0.4 wide, 1.3 high, sloping with the steps in pictures 02 and 03; drawn as a block.'), bx('Flight side wall, right', 'wall', 2.0, 2.4, BED, 0.1, FT, FT+2.1, E),
    bx('Head platform, left wing', 'platform', -5, -1.4, BED, 0, 17, FT, E, 'Retaining wall 1.2 above the water (inventory). 10 m wide in all, 3 m deep (CHOSEN from pictures 02 and 03).'), bx('Head platform, right wing', 'platform', 1.4, 5, BED, 0, 17, FT, E),
    bx('Causeway deck (paved way)', 'floor', -1.4, 1.4, BED, 0, 4, FT, C, '2.2 paved between kerbs (inventory, picture 04), 2.8 over the kerbs. The flight below it is 4 wide (pictures 02 and 03); picture 04 shows steps as narrow as the paved way.'),
    bx('Kerb, left', 'wall', -1.4, -1.1, 0, 0.25, 4, FT, E, '0.3 wide, 0.25 high.'), bx('Kerb, right', 'wall', 1.1, 1.4, 0, 0.25, 4, FT, E),
    bx('Plinth of the near left head', 'plinth', -4.4, -2.4, 0, 0.6, 17.6, 19.6, E, 'Carved with ripple rings. 0.6 high, 2 wide.'), bx('Plinth of the near right head', 'plinth', 2.4, 4.4, 0, 0.6, 17.6, 19.6, E),
    head('Near left head (wrapped in roots)', -3.4, 18.6, 0.6, 2.6, '2.6 tall on its plinth (CHOSEN from 2.6 to 2.8), 1.8 wide.', basis=C), head('Near right head (flat disc and fringe)', 3.4, 18.6, 0.6, 2.6, '', basis=C),
    bx('Plinth of the far left head', 'plinth', -5.3, -3.3, BED, WL+0.1, 4.5, 6.5, C, 'Stands in the water beside the causeway (picture 04).'), bx('Plinth of the far right head', 'plinth', 3.3, 5.3, BED, WL+0.1, 4.5, 6.5, C),
    head('Far left head (wrapped in roots)', -4.3, 5.5, WL+0.1, 2.5, '2.5 tall (inventory).'), head('Far right head (plain, brow band)', 4.3, 5.5, WL+0.1, 2.5, ''),
    box('Fallen head in the water, left', 'statue', [-6.0, WL-0.2, 10.0], [2.2, 1.6, 1.6], E, '2.2 long, tilted (picture 04).', turn=-20), box('Fallen head in the water, right', 'statue', [6.0, WL-0.2, 10.0], [2.2, 1.6, 1.6], E, '2.2 long, on its side (picture 04).', turn=25),
    bx('Thick vines that close the way', 'prop', -1.3, 1.3, 0, 3.5, 16.2, 16.6, C, 'The outline has them closing the way; pictures show vines at the sides only. Place CHOSEN: where the paved way leaves the head platform. Cut by the walker; pieces fall up to 3.5 m.', moves=True),
  ],
  openings=[opening('Onto the forecourt', [0, 0, 4.0], 2.2, 0, '4')],
  path=[pt(0, WL, ZW, 0, 'Out of the water onto the flight.'), pt(0, 0, FT, 0, 'Top of the flight.'), pt(0, 0, 16.9, 6, 'Cut through the thick vines (5 s). A snake slides off the near left head into the water (1 s).'), pt(0, 0, 4.0, 0, 'Between the heads to the forecourt.')],
  fires=[], cameras=[])
areas.append(a3)
# ------------------------------------------------------------------ area 4: the gate
def sym(name, kind, xa, xb, y0, y1, z0, z1, basis=C, note=''):
    return [bx(name + ', left', kind, -xb, -xa, y0, y1, z0, z1, basis, note), bx(name + ', right', kind, xa, xb, y0, y1, z0, z1, basis, '')]
a4 = dict(id='4', name='The gate',
  bounds=dict(min=[-9, BED, -3.2], max=[9, 20, 4]), fog_end_m=25, water_level_y=WL, bed_y=BED,
  note='Forecourt 4 deep, temple front 11 wide and 5.5 high (inventory). Tier heights and setbacks are CHOSEN from picture 05. Escape: the round door is rolling shut; the walker gets through a gap about 0.5 m wide at its left edge as seen from outside (x -1.5 to -1.0).',
  solids=[
    bx('Forecourt paving', 'floor', -5.5, 5.5, BED, 0, 0.6, 4, E, 'Slabs 0.5 to 0.9. Top at y 0, level with the causeway.'),
    bx('Sill slabs under the door', 'floor', -1.5, 1.5, BED, 0, -1.0, 0.6, E, 'The origin of the frame is the centre of this threshold.'),
    bx('Water round the forecourt, left', 'water', -9, -5.5, WL-0.02, WL, -3.2, 4, C), bx('Water round the forecourt, right', 'water', 5.5, 9, WL-0.02, WL, -3.2, 4, C),
  ] + sym('Temple front, base tier', 'wall', 2.0, 5.5, 0, 1.1, -1.0, 0.3, C, '11 wide over all (inventory). Ripple-ring relief panels on its face.')
    + sym('Temple front, second tier', 'wall', 2.0, 4.65, 1.1, 2.35, -1.8, -0.5) + sym('Temple front, third tier', 'wall', 2.0, 4.3, 2.35, 3.75, -2.6, -1.3)
    + sym('Top blocks', 'wall', 1.9, 3.9, 3.75, 5.5, -3.2, -2.2, C, 'Two groups of three blocks (inventory). Top at 5.5.')
    + sym('Door jamb', 'wall', 1.5, 2.0, 0, 3.0, -1.0, 0.6, E, 'Opening 3.0 wide, 3.0 high (inventory).') + [
    bx('Door lintel', 'wall', -2.0, 2.0, 3.0, 3.75, -1.0, 0.6, E), bx('Wall above the lintel', 'wall', -2.0, 2.0, 3.75, 4.4, -2.6, -1.3, C, 'Under the tree.'),
    cyl('Round stone door', 'prop', 0, -0.15, 2.6, 0.15, 2.75, C, thick=0.3, note= '2.6 across (CHOSEN from 2.4 to 2.7), 0.3 thick. Rest: shut, centred in the opening. Travel: rolls 2.9 m to the walker\'s right (+x) into a pocket behind the right jamb. CHOSEN: picture 13 leaves the last gap at the door\'s right edge seen from inside, so the pocket is on the +x side. Socket hole 0.85 across, right through the door.', moves=True, axis='z', travel=[2.9, 0, 0]),
    bx('Pocket for the round door', 'void', 1.5, 4.3, 0, 2.9, -0.3, 0.0, C, 'Slot inside the right jamb and base tiers. No picture shows a slot.'),
    bx('Leafy vines and hanging roots over the door', 'prop', -1.5, 0.3, 0.2, 3.4, 0.05, 0.45, E, 'About 12 leafy strands over the left half and 15 thin roots (picture 05). Hacked off by the walker; they fall up to 3 m.', moves=True),
    cyl('Giant tree on the roof (front trunk)', 'tree', -0.1, -2.0, 2.5, 3.75, 20.0, E, '2.5 thick at the roof line (inventory). Roots up to 0.4 thick pour over the lintel and both sides. See choices: one tree or two.'),
    trunk('Trunk in the fog, left of the front', -7.6, -1.5, 1.8, E, 'Picture 05.'), trunk('Trunk in the fog, right of the front', 7.8, 0.5, 1.8, E, 'Picture 05.'),
  ],
  openings=[opening('Round door opening', [0, 1.5, 0], 3.0, 3.0, '5', E)],
  path=[pt(0, 0, 1.2, 17, 'Hack the vines off the door (6 s). Fit the stone disc into the socket and turn it with both hands (6 s). The door rolls aside (5 s).'), pt(0, 0, 0, 0, 'Through the door.')],
  fires=[], cameras=[])
areas.append(a4)
# ------------------------------------------------------------------ area 5: the log run
Z5a, Z5b = -1.0, -13.0
a5 = dict(id='5', name='The log run',
  bounds=dict(min=[-1.85, -0.3, Z5b], max=[1.85, 3.7, Z5a]),
  note='Straight corridor on the temple axis, 12 long (CHOSEN from 12 to 20), 2.5 wide, 3.2 high (inventory). Floor y 0. Escape: passed through again (ruling). RULED: the logs are not a trap then; a log still hanging hangs dead, a cut one lies fallen. Water knee-deep and rising.',
  solids=[
    bx('Floor slabs', 'floor', -1.25, 1.25, -0.3, 0, Z5b, Z5a, E), bx('Left wall', 'wall', -1.85, -1.25, 0, 3.2, Z5b, Z5a, E), bx('Right wall', 'wall', 1.25, 1.85, 0, 3.2, Z5b, Z5a, E),
    bx('Roof slabs, near', 'ceiling', -1.85, 1.85, 3.2, 3.7, -7.7, Z5a, E), bx('Roof slabs, far', 'ceiling', -1.85, 1.85, 3.2, 3.7, Z5b, -9.7, E),
    bx('Hole in the roof', 'void', -1.25, 1.25, 3.2, 3.7, -9.7, -7.7, E, '2 long, full width, about half way (inventory). Just beyond the piers (picture 06).'),
    bx('Wall pier, left', 'pillar', -1.25, -1.10, 0, 3.2, -7.7, -7.2, C, '0.5 wide. Proud 0.15 (CHOSEN; the inventory reads 0.4, which would leave 1.7 m clear).'), bx('Wall pier, right', 'pillar', 1.10, 1.25, 0, 3.2, -7.7, -7.2, C),
    bx('Beam between the piers', 'ceiling', -1.25, 1.25, 2.9, 3.2, -7.7, -7.2, E, 'Picture 06.'),
  ] + [cyl(f'Spiked log {i+1}', 'prop', 0, z, 0.45, y-0.225, y+0.225, C, f'0.45 thick, 1.6 long (CHOSEN from 1.6 to 2.2), lying along the corridor, centre {y} above the floor. Rest: hanging on the axis. Travel: swings across the corridor about 0.8 m to each side (CHOSEN; a still cannot show it). Two ropes 0.05 thick, 2.2 long, to the roof. When its ropes are cut it drops {round(y-0.225,2)} m to the floor. Logs are 2.0 m apart (CHOSEN); picture 06 has them 1 to 1.5 m apart.', moves=True, axis='z', length=1.6, travel=[0.8, 0, 0]) for i, (z, y) in enumerate([(-2.4, 1.0), (-4.4, 0.8), (-6.4, 1.2)])],
  openings=[opening('From the round door', [0, 1.5, Z5a], 2.5, 3.0, '4'), opening('To the hall of roots', [0, 1.6, Z5b], 2.5, 3.2, '6')],
  path=[pt(0, 0, -1.4, 2, 'Watch the first log (2 s).'), pt(0, 0, -3.4, 2, 'Wait for the gap (2 s), or cut a rope and the log crashes down.'), pt(0, 0, -5.4, 2, 'Wait for the gap (2 s).'), pt(0, 0, -7.6, 0, 'Past the piers, under the hole in the roof.'), pt(0, 0, Z5b, 0, 'End of the corridor.')],
  fires=[dict(name='Hole in the roof of the log run', p=[0, 3.45, -8.7], state='sun shaft', note='Shaft fans down and to the right across the logs (picture 06).')],
  cameras=[])
for s in a5['solids']:
    if s['name'].startswith('Spiked log'): s['size'] = [0.45, 0.45, 1.6]
areas.append(a5)
# ------------------------------------------------------------------ area 6: the hall of roots
Z6a, Z6b = -13.0, -28.0
vault = []
for i in range(1, 4):
    y0 = 4.0 + 0.83*(i-1); inner = 2.5 - 0.6*i
    vault += sym(f'Stepped vault, course {i}', 'ceiling', inner, 2.5, y0, y0+0.83, Z6b, Z6a, E, 'Stepped stone vault, crown at 6.5 (CHOSEN from 6 to 7).' if i == 1 else '')
a6 = dict(id='6', name='The hall of roots',
  bounds=dict(min=[-3.3, -0.3, Z6b], max=[3.3, 6.9, Z6a]),
  note='Straight hall on the axis, 15 long, 5 wide (CHOSEN from 4 to 5.5), 6.5 to the crown. Floor y 0. Escape: blocks fall from the roof, water bursts in through both side walls about 2.5 to 3 m up, floor awash; per ruling the round door is not here.',
  solids=[
    bx('Floor slabs', 'floor', -2.5, 2.5, -0.3, 0, Z6b, Z6a, E), bx('Left wall', 'wall', -3.3, -2.5, 0, 6.5, Z6b, Z6a, E), bx('Right wall, lower', 'wall', 2.5, 3.3, 0, 4.9, Z6b, Z6a, E),
    bx('Right wall, upper, near', 'wall', 2.5, 3.3, 4.9, 6.5, -17.0, Z6a, E), bx('Right wall, upper, far', 'wall', 2.5, 3.3, 4.9, 6.5, Z6b, -18.0, E),
    bx('Gap high in the right wall', 'void', 2.5, 3.3, 4.9, 5.9, -18.0, -17.0, E, '1 across (inventory). A second shaft comes in here and lands on the floor mid hall.'),
  ] + vault + [
    bx('Vault crown, entry end', 'ceiling', -0.7, 0.7, 6.5, 6.9, -21.5, Z6a, E), bx('Vault crown, middle', 'ceiling', -0.7, 0.7, 6.5, 6.9, -26.2, -23.3, E),
    bx('Near hole in the roof', 'void', -0.7, 0.7, 6.5, 6.9, -23.3, -21.5, E, '1.5 to 2 across (inventory). Its place along the hall is CHOSEN from picture 07.'),
    bx('Hole in the roof above the webs', 'void', -0.7, 0.7, 6.5, 6.9, Z6b, -26.2, E),
    bx('Far wall, left of the way on', 'wall', -2.5, -1.2, 0, 6.5, Z6b-0.6, Z6b, C, 'No picture shows what is behind the webs.'), bx('Far wall, right of the way on', 'wall', 1.2, 2.5, 0, 6.5, Z6b-0.6, Z6b, C), bx('Far wall, above the way on', 'wall', -1.2, 1.2, 3.4, 6.5, Z6b-0.6, Z6b, C),
    bx('Entry wall, left of the way in', 'wall', -2.5, -1.25, 0, 6.5, Z6a, Z6a+0.6, C, 'The join to the log run is not pictured.'), bx('Entry wall, right of the way in', 'wall', 1.25, 2.5, 0, 6.5, Z6a, Z6a+0.6, C), bx('Entry wall, above the way in', 'wall', -1.25, 1.25, 3.2, 6.5, Z6a, Z6a+0.6, C),
  ] + [bx(f'Square pier, {side} {i+1}', 'pillar', sx*2.5 - (0.3 if sx > 0 else 0), sx*2.5 + (0.3 if sx < 0 else 0), 0, 4.0, z-0.4, z+0.4, E, '0.8 wide (inventory), 0.3 proud (CHOSEN). Ripple-ring reliefs on the left ones.' if i == 0 and sx < 0 else '') for sx, side in ((-1, 'left'), (1, 'right')) for i, z in enumerate((-15.0, -19.5, -24.0))] + [
    bx('Hanging roots, thick, near left', 'root', -2.4, -1.0, 0, 5.5, -16.5, -14.0, E, 'About 40 thick strands, 3 to 6 long. Cut by the walker; pieces fall.', moves=True),
    bx('Hanging roots, thin, across the hall', 'root', -2.2, 2.2, 0.3, 6.0, -20.6, -20.3, E, 'About 60 thin strands across the hall. Cut by the walker.', moves=True),
    bx('Hanging roots, thick, right (over the murals)', 'root', 1.7, 2.4, 0, 5.5, -17.6, -14.6, E, '5 thick strands in front of the painted reliefs on the right wall. Cut to uncover the murals.', moves=True),
    bx('Murals on the right wall', 'prop', 2.45, 2.5, 0.8, 2.6, -17.6, -14.6, E, 'Three painted reliefs and blocks, 0.7 to 1.0 across each.'),
    box('Roots sprawling over the floor on the path', 'root', [0.3, 0.05, -16.5], [3.0, 0.1, 0.4], E, 'About 12 in all, up to 0.12 thick; the path steps over them.', turn=30),
    bx('Webs across the far end', 'prop', -2.0, 2.0, 0, 5.0, -27.2, -26.9, E, '3 to 4 wide, 5 high (inventory). Cut into by the walker.', moves=True),
    bx('Web sheets on the left wall', 'prop', -2.5, -2.3, 0.5, 4.5, -22.0, -18.0, E, 'Picture 08.', moves=True),
    box('Giant spider', 'prop', [0, 4.5, -27.0], [1.2, 0.8, 1.7], E, 'Body about 1.2 wide, leg span about 2.6 (read from picture 08; the design study was not opened). Rest: in the webs at the far end, 4.5 up. Travel: drops 4 m to the floor, then comes up the hall about 8.5 m to the fight place at z -18.5 (picture 08). Rears before each strike.', moves=True, travel=[0, -3.9, 8.5]),
  ],
  openings=[opening('From the log run', [0, 1.6, Z6a], 2.5, 3.2, '5'), opening('Way on behind the webs', [0, 1.7, Z6b], 2.4, 3.4, '7')],
  path=[pt(0, 0, -14.6, 6, 'Cut the hanging roots on the right (6 s).'), pt(0.8, 0, -16.0, 5, 'Hold the lantern up to the murals (5 s).'), pt(0, 0, -20.0, 2, 'Cut through the thin roots (2 s).'),
        pt(0, 0, -25.6, 4, 'Cut into the webs (4 s). The spider drops.'), pt(0, 0, -20.5, 25, 'Step back up the hall. Fight: it rears, step back, hit it; three or four hits (25 s).'), pt(0, 0, -27.0, 0, 'Through the cut webs.'), pt(0, 0, Z6b, 0, '')],
  fires=[dict(name='Near hole in the roof of the hall', p=[0, 6.7, -22.4], state='sun shaft', note='One shaft straight down the middle of the hall.'),
         dict(name='Gap high in the right wall', p=[2.9, 5.4, -17.5], state='sun shaft', note='Slants down to the left; bright patch about 2 m long on the floor near (0.6, 0, -17.5).'),
         dict(name='Hole in the roof above the webs', p=[0, 6.7, -27.1], state='sun shaft', note='A soft glow through the webs.')],
  cameras=[])
areas.append(a6)
# ------------------------------------------------------------------ area 7: the flooded room
ZS = Z6b - 0.6             # -28.6: stair starts behind the far wall of the hall
RISE = 0.2; TR7 = 0.3
stair7 = [bx(f'Step down {k}', 'step', -1.2, 1.2, BED-0.3, -RISE*k, ZS-TR7*k, ZS-TR7*(k-1), C, 'Eleven risers of 0.2 from the hall floor (y 0) to the room floor (y -2.2). Not pictured, except that picture 09 shows a sunken slab that reads as the last step. The water starts at step 6.' if k == 1 else '') for k in range(1, 11)]
Z7a = ZS - TR7*11          # -31.9: room starts
Z7b = Z7a - 7.0            # -38.9: back wall face
CE7 = 1.5                  # ceiling underside: 2.7 above the water
PB = WL - 2.0              # -3.2: floor of the sunken pool (RULED: about 2.0 m deep)
LX, LZ0, LZ1, LZD, KW, KH = 0.65, -33.1, -37.5, -36.0, 0.2, 0.15   # RULED third pass: ledge edge on the right (x), edge of the landing (z), edge of the back ledge (z), edge of the widened left end of the back ledge (z); kerb width and height (CHOSEN)
a7 = dict(id='7', name='The flooded room',
  bounds=dict(min=[-2.65, BED-0.3, Z7b-0.6], max=[2.65, 3.4, ZS]), water_level_y=WL, bed_y=BED,
  note='7 long, 4.1 wide, 3.7 high (inventory). Its own water level is y -1.2, the same as the swamp (CHOSEN: the room floods because its floor is below the swamp). Floor y -2.2 where the walker wades: waist-deep, 1.0 m. RULED (third pass): the waist-deep floor is a wading ledge on three sides (landing at the foot of the stair, right wall, back wall, widened at the left end to the side doorway); everything else out to the left wall is a deep pool, floor y -3.2, 2.0 m under the surface, with a kerb along the edge; the walker looks into it and does not walk into it. The floor steps down 2.2 m from the hall on a stair behind the webs (CHOSEN). Escape: chest-deep (1.4 m, level y -0.8) and climbing when the walker comes back through.',
  solids=stair7 + [
    bx('Stair side wall, left', 'wall', -1.8, -1.2, BED, 3.4, Z7a, ZS, C), bx('Stair side wall, right', 'wall', 1.2, 1.8, BED, 3.4, Z7a, ZS, C), bx('Stair roof', 'ceiling', -1.8, 1.8, 3.4, 3.9, Z7a, ZS, C),
    bx('Entry wall of the room above the stair mouth', 'wall', -2.05, 2.05, CE7, 3.4, Z7a-0.01, Z7a, C),
    bx('Entry wall, left of the stair mouth', 'wall', -2.65, -1.2, BED, CE7, Z7a, Z7a+0.6, C), bx('Entry wall, right of the stair mouth', 'wall', 1.2, 2.65, BED, CE7, Z7a, Z7a+0.6, C),
    bx('Wading ledge: landing at the foot of the stair', 'floor', -2.05, 2.05, PB-0.3, BED, LZ0, Z7a, 'STATED', 'RULED (third pass): the waist-deep floor is a wading ledge on three sides. Landing 1.2 deep across the width of the room.'),
    bx('Wading ledge: along the right wall', 'floor', LX, 2.05, PB-0.3, BED, LZ1, LZ0, 'STATED', '1.4 wide (RULED about 1.3; CHOSEN 1.4 so that 0.9 m stays clear past the wall heads, which stand 0.35 m into it).'),
    bx('Wading ledge: in front of the back wall', 'floor', -2.05, 2.05, PB-0.3, BED, Z7b, LZ1, 'STATED', '1.4 deep (RULED about 1.3; CHOSEN 1.4 to match the right ledge). The two back rings and the far door are reached from it.'),
    bx('Wading ledge: back ledge widened at the left end to the side doorway', 'floor', -2.05, -LX, PB-0.3, BED, LZ1, LZD, C, 'The side doorway (z -37.3 to -36.1) does not meet a 1.4 m back ledge, so the ledge is widened at the left end to z -36.0, 1.4 wide, as ruled.'),
    bx('Floor of the deep pool, main part', 'floor', -2.05, LX, PB-0.3, PB, LZD, LZ0, C, 'RULED (third pass): everything off the ledge, out to the left wall, is the deep pool, floor 2.0 m under the surface. The walker looks into it and does not walk into it.'),
    bx('Floor of the deep pool, far part', 'floor', -LX, LX, PB-0.3, PB, LZ1, LZD, C),
    bx('Kerb along the landing', 'step', -2.05, LX, PB, BED+KH, LZ0-KW, LZ0, C, 'RULED: a raised stone kerb under the water marks the edge of the ledge. 0.2 wide, top 0.15 above the ledge (CHOSEN). It stands on the pool side of the edge, so it takes no width from the ledge. The collider stops a step off it: see field "walk_keep_out".'),
    bx('Kerb along the right ledge', 'step', LX-KW, LX, PB, BED+KH, LZ1, LZ0-KW, C), bx('Kerb along the back ledge', 'step', -LX+KW, LX-KW, PB, BED+KH, LZ1, LZ1+KW, C),
    bx('Kerb along the widened left end, side', 'step', -LX, -LX+KW, PB, BED+KH, LZ1, LZD, C), bx('Kerb along the widened left end, front', 'step', -2.05, -LX+KW, PB, BED+KH, LZD, LZD+KW, C),
    bx('Water of the flooded room', 'water', -2.05, 2.05, WL-0.02, WL, Z7b, ZS-TR7*5, C, 'Level y -1.2 on the way in. Escape: y -0.8 and rising.'),
    bx('Left wall, near part', 'wall', -2.65, -2.05, BED, CE7, -36.1, Z7a, E), bx('Left wall, beyond the doorway', 'wall', -2.65, -2.05, BED, CE7, Z7b, -37.3, E), bx('Left wall, above the doorway', 'wall', -2.65, -2.05, 0.5, CE7, -37.3, -36.1, E),
    bx('Right wall', 'wall', 2.05, 2.65, BED, CE7, Z7b, Z7a, E),
    bx('Back wall, left of the far door', 'wall', -2.05, -0.7, BED, CE7, Z7b-0.6, Z7b, E), bx('Back wall, right of the far door', 'wall', 0.7, 2.05, BED, CE7, Z7b-0.6, Z7b, E), bx('Back wall, above the far door', 'wall', -0.7, 0.7, 0.4, CE7, Z7b-0.6, Z7b, E),
    bx('Far door (the block that carries the middle head)', 'prop', -0.7, 0.7, BED, 0.4, Z7b-0.6, Z7b, C, 'No picture shows the far door. CHOSEN: the block of the back wall under the one head that has no ring. Rest: shut. Travel: sinks 2.6 m into the floor when the rings are pulled in order.', moves=True, travel=[0, -2.6, 0]),
    bx('Roof slabs, main', 'ceiling', -2.65, 2.65, CE7, CE7+0.5, -37.0, Z7a, E), bx('Roof slabs, back strip', 'ceiling', -0.4, 2.65, CE7, CE7+0.5, Z7b-0.6, -37.0, E), bx('Roof slabs, back left edge', 'ceiling', -2.65, -1.6, CE7, CE7+0.5, Z7b-0.6, -37.0, E),
    bx('Hole in the roof, back left', 'void', -1.6, -0.4, CE7, CE7+0.5, -38.2, -37.0, E, '1.2 across (inventory).'),
    bx('Carved head on the back wall, left (ring)', 'statue', -1.54, -0.84, -0.85, 0.05, Z7b, Z7b+0.35, E, '0.9 tall, 0.35 proud, chin 0.3 above the water.'), bx('Carved head on the back wall, middle (no ring)', 'statue', -0.35, 0.35, -0.85, 0.05, Z7b, Z7b+0.35, E, 'Rides on the far door.', moves=True, travel=[0, -2.6, 0]),
    bx('Carved head on the back wall, right (ring)', 'statue', 0.84, 1.54, -0.85, 0.05, Z7b, Z7b+0.35, E),
    bx('Carved head on the right wall, far (ring half in the water)', 'statue', 1.7, 2.05, -1.25, -0.25, -38.2, -37.4, E, '1.0 tall.'), bx('Carved head on the right wall, near (no ring)', 'statue', 1.7, 2.05, -0.6, 0.6, -36.4, -35.5, E, '1.2 tall.'),
    bx('Ring head under the surface, in the pool', 'statue', -0.05, LX-KW, PB, PB+1.3, LZ0-KW-0.7, LZ0-KW, E, 'RULED: stands in the pool at the edge of the ledge, 1.3 tall (picture 10 reads 1.2 to 1.4), its top 0.7 under the surface and 0.15 above the kerb. The ring hangs at its brow on the near side, 0.5 m from the landing and from the right ledge. Place CHOSEN: the near right corner of the pool (picture 10 has it close on the right).'),
  ] + [cyl(n, 'prop', x, z, 0.3, y-0.025, y+0.025, C, 'Ring 0.3 across, 0.05 thick. Pull distance not shown: 0.2 m CHOSEN.', moves=True, travel=t) for n, x, y, z, t in [
        ('Ring, back wall left head', -1.19, -0.8, Z7b+0.45, [0, 0, 0.2]), ('Ring, back wall right head', 1.19, -0.8, Z7b+0.45, [0, 0, 0.2]), ('Ring, right wall far head (half in the water)', 1.6, -1.2, -37.8, [-0.2, 0, 0]), ('Ring under the surface', 0.2, PB+1.33, LZ0-KW-0.1, [0, 0, 0.2])]] + [
    box('Sunken head, toppled, wrapped in roots', 'statue', [-0.8, PB+0.4, -35.0], [2.0, 0.8, 1.0], E, '1.8 to 2.2 long (inventory, from picture 10). RULED: lies in the pool.', turn=20), box('Sunken head, pitted, on its side', 'statue', [-1.2, PB+0.3, -33.9], [1.4, 0.6, 0.8], E, 'In the pool.', turn=-10),
    box('Sunken boulder or broken piece', 'rock', [0.0, PB+0.3, -35.5], [0.8, 0.6, 0.7], E, 'In the pool.'),
    box('Sunken plank', 'prop', [-0.3, PB+0.08, -34.3], [1.5, 0.06, 0.3], E, 'Picture 09. In the pool.', turn=-15), box('Pale roots on the floor under the water', 'root', [-1.6, PB+0.1, -34.6], [0.8, 0.2, 2.6], E, 'Picture 09; on the pool floor by the left wall.'),
  ],
  pool=dict(parts=[dict(min=[-2.05, PB, LZD], max=[LX, BED, LZ0]), dict(min=[-LX, PB, LZ1], max=[LX, BED, LZD])], depth_m=2.0, floor_y=PB, basis='STATED', note='RULED (third pass): the deep pool runs from the ledge out to the left wall, floor 2.0 m under the surface. The sunken heads, the boulder, the plank, the fish and the ring head are in it. Fish: a shoal of small pale fish, 0.5 to 1.5 m under the surface (picture 10; no boxes).'),
  ledge=dict(basis='STATED', landing_m=1.2, right_m=1.4, back_m=1.4, left_end_widened_to_z=LZD, clear_past_right_wall_heads_m=0.9, clear_past_back_wall_heads_m=0.9, clear_elsewhere_m=1.25, note='Clear width is from the keep-out line to the wall or to the face of a wall head (0.35 m proud). RULED 0.9 m or more past the right wall heads: it is 0.9.'),
  walk_keep_out=[dict(name='Deep pool, main part, with its kerb', min=[-2.05, PB, LZD-0.15], max=[LX+0.15, WL, LZ0+0.15], basis=C, note='The walker is stopped 0.15 m short of the edge of the ledge (a step off the kerb).'), dict(name='Deep pool, far part, with its kerb', min=[-LX-0.15, PB, LZ1-0.15], max=[LX+0.15, WL, LZD], basis=C)],
  openings=[opening('From the hall, down the stair', [0, 1.7, ZS], 2.4, 3.4, '6'), opening('Doorway in the left wall (the narrow side passage)', [-2.05, -0.85, -36.7], 1.2, 2.7, '7a', E), opening('Far door, when it opens', [0, -0.9, Z7b], 1.4, 2.6, '8')],
  path=[pt(0, -1.0, ZS-TR7*5, 0, 'Down the stair; the water starts here.'), pt(0, BED, Z7a-0.3, 3, 'Wade in. Look round the room (3 s).'), pt(0.2, BED, -32.7, 8, 'At the kerb. Head under: look into the pool, find the ring on the sunken head among fish and sunken statues, and pull it (8 s).'), pt(1.4, BED, -32.6, 0, 'Along the ledge by the right wall.'), pt(1.25, BED, -35.95, 0, 'Past the wall head.'),
        pt(1.4, BED, -37.7, 4, 'Pull the ring that is half in the water (4 s).'), pt(1.0, BED, -38.3, 4, 'Pull the right ring on the back wall (4 s).'), pt(-1.0, BED, -38.3, 8, 'Pull the left ring on the back wall (4 s). The far door sinks (4 s).'), pt(0, BED, Z7b, 0, 'Through the far door.')],
  fires=[dict(name='Hole in the roof of the flooded room', p=[-1.0, CE7+0.25, -37.6], state='sun shaft', note='Slants down to the right onto the water in front of the back wall.')],
  cameras=[])
areas.append(a7)
# ------------------------------------------------------------------ area 7a: the side room
F7A = -1.0   # dry cell floor: 0.2 above the water
ZP = -36.7   # side passage centre line
stair7a = [bx(f'Side passage step up {k}', 'step', -2.9-0.3*k, -2.9-0.3*(k-1), BED-0.3, BED+0.2*k, ZP-0.5, ZP+0.5, C, 'Six risers of 0.2 up out of the water to the dry cell (CHOSEN; the passage is not pictured).' if k == 1 else '') for k in range(1, 7)]
a7a = dict(id='7a', name='Side room (optional)',
  bounds=dict(min=[-8.3, BED-0.3, ZP-2.75], max=[-2.65, 1.7, ZP+1.25]),
  note='Cell 2.5 deep, 2.8 wide, 2.2 high (inventory). Floor y -1.0, 0.2 above the water, so it is dry on the way in (CHOSEN). Reached by a passage 1.0 wide and 3.15 long from the doorway in the left wall of the flooded room. Escape: under water; not entered.',
  solids=stair7a + [
    bx('Side passage floor, wet end', 'floor', -2.9, -2.05, BED-0.3, BED, ZP-0.6, ZP+0.6, C), bx('Side passage landing', 'floor', -5.2, -4.7, BED-0.3, F7A, ZP-0.5, ZP+0.5, C),
    bx('Side passage wall, north', 'wall', -5.2, -2.65, BED, 0.5, ZP+0.5, ZP+1.0, C), bx('Side passage wall, south', 'wall', -5.2, -2.65, BED, 0.5, ZP-1.0, ZP-0.5, C), bx('Side passage roof', 'ceiling', -5.2, -2.65, 0.5, 0.9, ZP-1.0, ZP+1.0, C),
    bx('Water in the side passage', 'water', -4.1, -2.05, WL-0.02, WL, ZP-0.5, ZP+0.5, C),
    bx('Cell floor', 'floor', -7.7, -5.2, F7A-0.3, F7A, ZP-2.15, ZP+0.65, E, 'The doorway is at the left end of the cell as the walker comes in: picture 11 has the left wall just outside the left jamb and the back wall running on behind the right jamb.'), bx('Cell back wall', 'wall', -8.3, -7.7, F7A, F7A+2.2, ZP-2.15, ZP+0.65, E), bx('Cell wall, left of the camera', 'wall', -7.7, -5.2, F7A, F7A+2.2, ZP+0.65, ZP+1.25, E), bx('Cell wall, right of the camera', 'wall', -7.7, -5.2, F7A, F7A+2.2, ZP-2.75, ZP-2.15, E),
    bx('Jamb, left of the camera', 'wall', -5.5, -5.2, F7A, F7A+2.2, ZP+0.45, ZP+0.65, E, 'Jambs 0.9 apart (CHOSEN from 0.8 to 1.0).'), bx('Jamb, right of the camera', 'wall', -5.5, -5.2, F7A, F7A+2.2, ZP-2.15, ZP-0.45, E),
    bx('Cell roof, main', 'ceiling', -7.7, -5.2, F7A+2.2, F7A+2.6, ZP-2.15, ZP-0.15, C), bx('Cell roof, edge', 'ceiling', -6.9, -5.2, F7A+2.2, F7A+2.6, ZP-0.15, ZP+0.65, C),
    bx('Opening in the cell roof', 'void', -7.7, -6.9, F7A+2.2, F7A+2.6, ZP-0.15, ZP+0.65, C, 'Picture 11 has a beam of light from above onto the skull; the outline calls the cell dry and names no opening. Size CHOSEN 0.8.'),
    bx('Skeleton sitting against the back wall', 'prop', -7.7, -6.5, F7A, F7A+0.85, ZP+0.0, ZP+0.6, E, '0.85 to the top of the skull; legs stretch 1.2 along the floor.'), bx('Bedroll', 'prop', -7.6, -6.2, F7A, F7A+0.08, ZP-0.3, ZP+0.6, E),
    bx('Raised slab', 'platform', -7.0, -5.4, F7A, F7A+0.15, ZP-1.3, ZP-0.4, E, '1.6 by 0.9, 0.15 high.'), bx('Journal on the raised slab', 'prop', -6.5, -6.05, F7A+0.15, F7A+0.2, ZP-0.95, ZP-0.6, E, '0.45 across both pages. Picked up and read by the walker.', moves=True),
    bx('Rusted lantern on its side', 'prop', -6.3, -6.0, F7A, F7A+0.15, ZP+0.2, ZP+0.4, E), bx('Cans, mug and candle stub', 'prop', -6.0, -5.5, F7A+0.15, F7A+0.27, ZP-1.3, ZP-0.9, E, 'Three cans, a tin mug, a candle stub (not lit).'),
  ],
  openings=[opening('Doorway from the flooded room', [-2.05, -0.85, ZP], 1.2, 2.7, '7', E), opening('Between the jambs into the cell', [-5.2, F7A+1.0, ZP], 0.9, 2.0, '7a')],
  path=[pt(-2.05, BED, ZP, 0, 'Optional. Into the narrow side passage.'), pt(-4.7, F7A, ZP, 0, 'Up six steps out of the water.'), pt(-5.9, F7A, ZP-0.2, 10, 'Read the journal. Its last page warns against taking the idol (10 s).'), pt(-2.05, BED, ZP, 0, 'Back the same way.')],
  fires=[dict(name='Opening in the roof of the cell', p=[-7.3, F7A+2.4, ZP+0.3], state='sun shaft', note='One soft beam onto the back wall and the skull.')],
  cameras=[])
areas.append(a7a)
# ------------------------------------------------------------------ area 8: the heart
F8 = -1.0; HC = (0.0, -46.6); HR = 5.0     # heart floor, centre, radius
ZP8a = Z7b - 0.6   # -39.5: passage starts behind the back wall
stair8 = [bx(f'Step up to the heart {k}', 'step', -0.7, 0.7, BED-0.3, BED+0.2*k, ZP8a-0.3*k, ZP8a-0.3*(k-1), C, 'Six risers of 0.2 up out of the water (CHOSEN; not pictured).' if k == 1 else '') for k in range(1, 7)]
ZP8b = HC[1] + HR  # -41.6: chamber wall inner face on the axis
wallsegs = []
N = 16
for i in range(N):
    th = 2*math.pi*(i+0.5)/N + math.pi/N      # angle from +z toward +x
    if i in (N-1,): continue                  # the run that faces +z is the way in
    r = HR + 0.3
    L = 2*(HR+0.6)*math.tan(math.pi/N)
    wallsegs.append(box(f'Chamber wall, run {len(wallsegs)+1}', 'wall', [HC[0]+r*math.sin(th), F8+1.6, HC[1]+r*math.cos(th)], [L, 3.2, 0.6], C, 'Round chamber drawn as 15 straight runs plus the way in. 3.2 high (CHOSEN from 2.8 to 3.5), tops broken. Large ripple-ring reliefs 1.4 to 2 across on the runs behind the tree.' if not wallsegs else '', turn=round(math.degrees(th), 2)))
a8 = dict(id='8', name='The heart',
  bounds=dict(min=[-5.6, BED-0.3, HC[1]-HR-0.6], max=[5.6, 22, ZP8a]),
  note='Round chamber 10 across (basis: the idol at 0.3 m, STATED), open to the sky, wall 3.2 high. Floor y -1.0, 0.2 above the water level (CHOSEN). The tree stands 1.1 m behind the centre so the wall sweeps round behind it as in picture 12. Escape: starts here; water bursts in from every side and rises.',
  solids=stair8 + [
    bx('Passage wall, left', 'wall', -1.3, -0.7, BED, 0.9, ZP8b, ZP8a, C), bx('Passage wall, right', 'wall', 0.7, 1.3, BED, 0.9, ZP8b, ZP8a, C), bx('Passage roof', 'ceiling', -1.3, 1.3, 0.9, 1.3, ZP8b+0.3, ZP8a, C),
    bx('Passage landing', 'floor', -0.7, 0.7, BED-0.3, F8, ZP8b, ZP8a-1.8, C), bx('Water at the foot of the steps', 'water', -0.7, 0.7, WL-0.02, WL, ZP8a-1.5, ZP8a, C),
    cyl('Chamber paving', 'floor', HC[0], HC[1], 2*HR+1.2, F8-0.3, F8, C, 'Slabs 0.5 to 1.0.'),
  ] + wallsegs + [
    bx('Fluted pier, near left', 'pillar', -2.8, -1.9, F8, F8+2.8, -45.5, -44.6, E, '0.9 wide, 2.8 high (over 2.5). Free-standing inside the chamber: picture 12 has it well inside the frame.'),
    bx('Pier with roots, near right', 'pillar', 2.2, 3.0, F8, F8+3.2, -45.4, -44.6, E, '0.8 wide, over 3 high.'),
    cyl('Giant tree of the heart, root flare', 'tree', -0.1, -47.7, 2.8, F8, F8+0.9, E, 'Flare 2.8 across at the paving (ESTIMATED; drawn so the altar front stands clear of it).'), cyl('Giant tree of the heart, trunk', 'tree', -0.1, -47.7, 1.5, F8+0.9, 22.0, E, '1.5 thick at the idol, 1.2 above it. Crown out of frame: 22 m is CHOSEN so the crown shows above the temple front from the causeway.'),
    bx('Altar under the tree', 'plinth', -0.925, 0.725, F8, F8+0.47, -47.0, -46.2, E, '1.65 wide, 0.47 high (basis: idol 0.3 m).'),
    bx('Idol', 'prop', -0.25, 0.05, F8+1.1, F8+1.4, -47.05, -46.75, S, '0.3 tall (STATED). Held 1.1 above the paving in the roots at the front of the trunk. Its form is open with Brandon. Travel: lifted out and carried all the way back to the boat.', moves=True),
    bx('Roots round the idol', 'root', -0.5, 0.3, F8+0.9, F8+1.5, -46.75, -46.6, E, 'One gripping root 0.06 thick and thin hair roots (picture 12); a thick cracked root across the knees in picture 12b. Cut away by the walker.', moves=True),
    bx('Thick root across the altar front', 'root', -1.0, 0.8, F8, F8+0.5, -46.2, -46.0, E), bx('Stepping slabs in front of the altar', 'floor', -1.2, 1.4, F8, F8+0.06, -45.6, -44.4, E, 'About 6 slabs.'),
    bx('Puddle in front of the altar', 'water', -1.1, 1.2, F8-0.01, F8+0.01, -44.2, -43.6, E, '2 to 2.5 long, 0.5 wide.'),
    box('Fallen slab carved with ripple rings, near left', 'rock', [-2.6, F8+0.5, -43.6], [1.4, 1.0, 0.3], E, 'Leaning.', turn=35), box('Fallen fragment carved with ripple rings, near right', 'rock', [2.9, F8+0.3, -43.4], [1.2, 0.6, 0.5], E, '', turn=-30),
  ],
  openings=[opening('From the flooded room through the far door', [0, -0.9, ZP8a], 1.4, 2.6, '7'), opening('Way in to the chamber', [0, F8+1.3, ZP8b], 1.4, 2.6, '8')],
  path=[pt(0, BED, ZP8a, 0, 'Through the far door.'), pt(0, F8, ZP8a-1.8, 0, 'Up six steps out of the water.'), pt(0, F8, ZP8b, 3, 'Into the chamber. Look up at the tree (3 s).'), pt(0.3, F8, -44.0, 0, 'Across the paving and the puddle.'),
        pt(-0.1, F8, -45.9, 10, 'Cut the roots away from the idol (6 s). Take it (4 s).')],
  fires=[dict(name='Open sky over the heart', p=[2.5, 9.0, -45.0], state='sun shaft', note='Last sunlight pours down from the upper right through the tree, fanning down and to the left across the right half of the chamber.')],
  cameras=[])
areas.append(a8)
# ------------------------------------------------------------------ area 9: the escape
BOATZ = 24.4
a9 = dict(id='9', name='The escape',
  bounds=dict(min=[-18, BED-0.3, HC[1]-HR-0.6], max=[24, 22, 72]),
  note='Runs back the way in. No boxes are copied: see "changes" for what is different in each reused area. Own path, own cameras. The escape outside is at dusk (see "sun").',
  solids=[
    bx('Flat boat, waiting', 'prop', -0.6, 0.6, WL-0.15, WL+0.3, 22.15, 26.65, C, 'The same boat as at the landing. Rest at the end: bow against the lowest dry step of the causeway flight, on the axis, bow toward the temple. RULED: the flood lifted it off its mooring and carried it here. Travel: backs away along the line in field "line", about 36 m, with the bow still toward the temple as in picture 14.', moves=True,
       line=[[0, WL, BOATZ], [0.5, WL, 31.0], [2.3, WL, 38.0], [4.6, WL, 44.0], [6.8, WL, 51.0], [8.3, WL, 58.0]]),
    box('Alligators scattering from the wave', 'prop', [-6.0, WL-0.15, 33.0], [0.9, 0.4, 3.8], E, 'Picture 14: two pairs of eyes (near left, middle right) and 3 or 4 dark shapes in the wave. Rest positions CHOSEN; they move off sideways about 10 m.', turn=70, moves=True, line=[[-6, WL, 33], [-14, WL, 37]]),
    bx('The wave', 'water', -10, 10, WL, WL+1.25, 27.0, 28.5, E, '1 to 1.5 m high, across the whole width, about 12 m from the bow in picture 14. Travel: rolls outward from the temple, at least 30 m.', moves=True, travel=[0, 0, 30]),
    bx('Falling blocks in the hall', 'rock', -0.6, 0.0, 3.0, 3.5, -22.0, -21.5, E, 'Three in the air in picture 13, 0.4 to 0.6 m each. Travel: fall up to 6.5 m from the roof.', moves=True, travel=[0, -6.5, 0]),
  ],
  openings=[],
  path=[pt(-0.1, F8, -45.9, 0, 'Idol in hand. The tree groans; water bursts in.'), pt(0, F8, ZP8b, 0, ''), pt(0, BED, ZP8a, 0, 'Down into the water.'), pt(0, BED, Z7b-0.05, 0, 'Flooded room, chest-deep and climbing.'), pt(1.4, BED, -38.3, 0, 'Along the ledge.'), pt(1.25, BED, -35.95, 0, ''), pt(1.4, BED, -32.6, 0, ''), pt(0, BED, Z7a-0.3, 0, ''), pt(0, 0, ZS, 0, 'Up the stair. Top of the stair: where a walker caught by the rising water is set back to.'),
        pt(0, 0, Z6a, 0, 'Hall of roots coming down, knee-deep and rising.'), pt(0, 0, Z5a, 0, 'Log run, knee-deep. The logs hang dead or lie fallen.'), pt(-1.2, 0, 0, 2, 'Through the gap of the round door as it rolls shut (2 s).'), pt(0, 0, 4.0, 0, 'Forecourt.'), pt(0, 0, FT, 0, 'Causeway, which holds; the temple goes down behind.'),
        pt(0, WL+0.1, 22.9, 3, 'Into the boat (3 s).'), pt(0.5, WL+0.1, 31.0, 0, 'By boat from here: not walked.', ), pt(2.3, WL+0.1, 38.0, 6, 'Last look back: the crown of the tree above the water, the idol in the hand (6 s).'), pt(8.3, WL+0.1, 58.0, 0, 'The boat carries on away.')],
  boat_from_index=15,
  water=dict(basis='STATED', inside='RULED: inside, the water rises room by room as the walker runs. Levels are on the up axis of the temple, when the walker is in that room.', inside_levels=[dict(area='8', level_y=WL, note='Bursts in and starts to rise.'), dict(area='7', level_y=-0.8, note='Chest-deep.'), dict(area='6', level_y=0.5, note='Knee-deep and rising.'), dict(area='5', level_y=0.5, note='Knee-deep.')],
    outside='RULED: outside, the level of the swamp holds at y -1.2 and the causeway holds. The temple goes down.',
    temple_goes_down=dict(areas=['4 (the front and the round door, not the forecourt paving)', '5', '6', '7', '7a', '8'], in_picture_14_m=4.2, settled_m=10.0, basis='ESTIMATED 4.2 from picture 14 (the third tier just awash); settled 10 is CHOSEN', note='Settled point, at the last look back: only the crown of the tree is above the water. With 10 m down, the top of the front is 5.7 m under and the top of the heart trunk (y 22) stands 13 m clear.')),
  boat=dict(basis='STATED', note='RULED: the flood lifts the boat off its mooring at the landing and the water running in toward the temple carries it to the foot of the causeway flight, where it waits.', from_p=[3.1, WL, 67.2], to_p=[0, WL, BOATZ]),
  changes=[
    dict(area='8', what='The tree groans, roots tear at the walls, water bursts in through the wall from every side and starts to rise from y -1.2.'),
    dict(area='7', what='Water chest-deep (1.4 m over the waist-deep floor, y -0.8) and climbing. The far door stays down. The side passage and the cell are under water. The pool is still kept out of.', water_level_y=-0.8),
    dict(area='6', water_level_y=0.5, what='Water knee-deep (0.5 m, y 0.5) and rising. Blocks fall from the roof; new daylight breaks through it; torrents burst through both side walls 2.5 to 3 m up; hanging roots whip.'),
    dict(area='5', what='RULED: the logs are not a trap in the escape. Any log still hanging has stopped swinging and hangs dead on the axis; any log the walker cut down lies fallen where it fell. Water knee-deep (0.5 m, y 0.5) and rising.', logs='dead or fallen', water_level_y=0.5),
    dict(area='4', what='The round door rolls shut from its pocket on the +x side; the last gap, about 0.5 m, is at x -1.5 to -1.0.'),
    dict(area='3', what='RULED: the causeway holds and the swamp level holds (y -1.2); the temple goes down behind the walker. The boat waits at the foot of the flight.', water_level_y=WL),
    dict(area='2a', what='Crossed by boat. The wave, 1 to 1.5 m high, rolls out over it. Alligators scatter.'),
    dict(area='2', what='Not walked. The boat passes to the right of the broken end.'),
    dict(area='1', what='Not reached. Dusk, stars, fireflies.'),
  ],
  fires=[], cameras=[])
areas.append(a9)

choices = [
 dict(what='How long the causeway is and how many steps it has', options=['25 m with 3 narrow steps (picture 04 by eye)', 'Under 8 m with 6 wide steps (pictures 02 and 03 by eye)', '16 m of deck with a flight 4 m wide, six risers above the water and a paved way 2.2 m wide'], recommended='16 m, flight 4 m wide, six risers, paved way 2.2 m',
      why='Measured ratios in the three pictures give 12, 20 and 23 m, so 16 m sits inside all three. It keeps the wide flight of 02 and 03 and the narrow paved way of 04.', who='manager'),
 dict(what='How far the crossing is', options=['25 m (outline)', '18 m (low end of the reading from picture 02)'], recommended='18 m', why='Picture 02 reads 18 to 25; 18 is the reading the picture supports best at the near end.', who='manager'),
 dict(what='How long the boardwalk is', options=['21 m from the platform to the break with one bend (12 m pictured at the start, 3 m at the end)', 'Longer, with more bends'], recommended='21 m with one bend', why='Length is UNKNOWN in the inventory. One bend round the big trunk gives the winding the outline asks for.', who='manager'),
 dict(what='Water level and the height of the deck and dock', options=['Water 1.0 m below the causeway deck', 'Water 1.2 m below the deck (six risers of 0.2 m, as two pictures show)'], recommended='1.2 m below the deck; dock deck 0.5 m above the water', why='Pictures 02 and 03 both show six risers. One level for the whole site.', who='manager'),
 dict(what='How the inside fits behind the temple front (15)', options=['One straight line on the axis: log run, hall, stair down, flooded room, steps up, heart. About 51 m deep behind an 11 m front', 'A folded plan that turns back on itself'], recommended='One straight line',
      why='Both corridor pictures look straight and no picture shows a turn. A fold would need the temple to be about 30 m wide. The floor is at y 0 through the log run and the hall, steps down 2.2 m to the flooded room, then up 1.2 m to the heart.', who='manager'),
 dict(what='Whether the tree on the roof and the tree of the heart are one tree (13)', options=['Two trees', 'One tree with two trunks: the main trunk in the heart, a second trunk of the same tree on the front roof, joined by the roots that run over the roofs and hang through every roof hole', 'One single trunk (needs the heart straight behind the front, which the straight plan does not allow)'], recommended='One tree with two trunks',
      why='Keeps both pictures as they are and gives one tree by name. The heart trunk is drawn 22 m tall so its crown shows above the front from the causeway: the outside promises the inside. It is also the crown left above the water in the last look back.', who='manager'),
 dict(what='Whether the wall of the heart is curved (14)', options=['Round, 10 m across', 'Straight runs'], recommended='Round, 10 m across', why='The outline says round and picture 12 shows the wall sweeping behind the tree. Drawn as 15 short straight runs.', who='manager'),
 dict(what='Size of the heart', options=['10 m across (idol 0.3 m, STATED)', '14 m across (altar taken as 0.7 m high)'], recommended='10 m across', why='Ruling: use the idol at 0.3 m.', who='manager'),
 dict(what='Where the far door and the side passage are in the flooded room (11)', options=['Side passage is the open doorway in the left wall; the far door is the block of the back wall that carries the middle head, which sinks into the floor', 'Side passage is the open doorway; the far door is in the right wall near the camera, out of frame', 'The open doorway is the far door and the side passage is somewhere unseen'], recommended='Left doorway is the side passage; far door is the middle block of the back wall',
      why='The pictured doorway is narrow and already open, which fits a side passage. The middle head on the back wall is the only one without a ring, so it can ride on the door. It keeps the route straight on the axis.', who='manager'),
 dict(what='How deep the flooded room is', options=['Waist-deep, 1.0 m, everywhere (outline). The under-water things are made smaller to fit', 'Waist-deep at the sides and the way in, with a sunken middle about 2 m deep'], recommended='Sunken middle about 2 m deep',
      why='Picture 10 reads about 1.9 m of water and a ring head 1.2 to 1.4 m tall; neither fits under 1.0 m. The walker still wades waist-deep, as the outline says.', who='manager'),
 dict(what='Which way the round door rolls (4)', options=['To the walker\'s right going in (+x)', 'To the left (-x)'], recommended='To the right', why='Picture 13 leaves the last gap of daylight at the door\'s right edge seen from inside, so the door comes from the +x side. The heavy roots in picture 05 are on the left half.', who='manager'),
 dict(what='Where the boat waits at the end (12)', options=['At the foot of the causeway flight, bow toward the temple', 'At the landing, where it was left (the walker would have to wade the crossing and run the boardwalk)'], recommended='At the foot of the causeway flight',
      why='The outline has it waiting out on the causeway.', who='manager'),
 dict(what='Log run: length, and how the logs hang and swing', options=['12 m long; three logs lying along the corridor, 2.0 m apart, all before the piers, swinging 0.8 m to each side', '15 m or more; logs further apart'], recommended='12 m; logs 2.0 m apart, swing 0.8 m to each side',
      why='Picture 06 puts all three logs before the piers and 1 to 1.5 m apart. 2.0 m gives room to stand between them. Swing distance cannot be read from a still.', who='manager'),
 dict(what='Sun direction', options=['On arrival 20 degrees to the right of the way in, 15 degrees high; at the escape the glow is 30 degrees to the right and the sun is 4 degrees below the horizon', 'Straight behind the temple (as pictures 04 and 14 show)'], recommended='20 degrees to the right on arrival',
      why='Pictures 01, 02, 03 and 05 have it at the upper right; 04 has it straight ahead; 14 has the red band behind and left of the temple. One direction cannot fit all of them. Compass is CHOSEN: the way in faces west.', who='manager'),
 dict(what='The small warm glow low on the left wall of the log run', options=['No fixed light: daylight from the roof hole on wet stone and leaves', 'A fixed light'], recommended='No fixed light', why='Nothing burns there in the outline and the ruling on carried light covers the near wall only.', who='manager'),
 dict(what='The opening in the roof of the explorer cell', options=['A small opening above the skeleton (picture 11 shows a beam)', 'No opening: the cell is lit by the lantern only'], recommended='A small opening', why='The picture has the beam; the outline says only that the cell is dry.', who='manager'),
 dict(what='Step heights between the rooms', options=['Hall floor at y 0; eleven risers down to the flooded room at y -2.2; six risers up to the heart and to the cell at y -1.0', 'All floors level, with the water held in a basin'], recommended='Stairs as listed', why='The flooded room has to be lower than the hall to hold water at the swamp level. The stairs sit where no picture looks.', who='manager'),
]
could_not = [
 'The size of the stone disc: no picture shows it against anything. The socket hole reads 0.85 m.',
 'How far the spiked logs swing and how fast: not readable from a still.',
 'How far a ring pulls out and how far the disc turns.',
 'What is behind the webs, behind the far door and at both ends of the log run: not pictured. The joins are CHOSEN.',
 'The middle of the boardwalk and the vine curtain: not pictured.',
 'The back and sides of the temple outside: not pictured, and not drawn.',
 'The top of every tree: out of frame.',
 'How far the temple has to go down by the last look back: 10 m is CHOSEN. Picture 14 shows it 4.2 m down, part-way.',
 'The spider design study and the other close studies were not opened in this step (not scenes).',
]
now = subprocess.check_output(['date', '+%B %-d, %Y, %-I:%M %p MT'], env=dict(os.environ, TZ='America/Boise')).decode().strip()
doc = dict(project='Swamp Temple Expedition', written=now, written_by='A helper of the Desert/Swamp VR manager. Planning data, not the build.',
  units='metres', up='+y', forward_into_site='-z',
  origin='The centre of the round door\'s threshold at the gate, on the forecourt paving, where area 4 meets area 5. +x is the walker\'s right when facing in.',
  labels=dict(ESTIMATED='A size read off a picture (by the inventory or in this step).', STATED='A brief, the outline or the manager says so.', CHOSEN='Picked in this step where the sources give a range, disagree or say nothing.', MEASURED='A number that came from code.'),
  eye_height_m=1.65, walk_speed_m_s=1.3, water_level_y=WL, waist_deep_m=1.0,
  compass='CHOSEN: the way in (-z) faces west, so +x is north.',
  sun=dict(on_arrival=dict(compass_turn_deg=290, height_deg=15, direction_to_sun=[round(math.sin(math.radians(20))*math.cos(math.radians(15)), 3), round(math.sin(math.radians(15)), 3), round(-math.cos(math.radians(20))*math.cos(math.radians(15)), 3)], basis=C, note='Low sun ahead and to the right of the way in. 20 degrees right of -z.'),
           at_escape_outside=dict(compass_turn_deg=300, height_deg=-4, direction_to_sun=[round(math.sin(math.radians(30)), 3), round(math.sin(math.radians(-4)), 3), round(-math.cos(math.radians(30)), 3)], basis=C, note='Dusk: the sun is down; a red band low in the sky, stars above.')),
  wade_speed_m_s=0.7, units_list=['landing', 'boardwalk', 'crossing', 'causeway', 'gate', 'logrun', 'roots', 'flooded', 'sideroom', 'heart', 'escape'],
  areas=areas, choices=choices, could_not_determine=could_not)
UNIT = {'1': 'landing', '2': 'boardwalk', '2a': 'crossing', '3': 'causeway', '4': 'gate', '5': 'logrun', '6': 'roots', '7': 'flooded', '7a': 'sideroom', '8': 'heart', '9': 'escape'}
FLOOR = {'1': (DECK, 'dock and boardwalk deck'), '2': (DECK, 'boardwalk deck'), '2a': (BED, 'swamp bed, waded'), '3': (0, 'causeway deck; the flight climbs from the bed'), '4': (0, 'forecourt paving'), '5': (0, 'floor slabs'), '6': (0, 'floor slabs'),
         '7': (BED, 'wading ledge on three sides; the pool floor is y -3.2 and is not walked'), '7a': (-1.0, 'cell floor; the passage climbs to it'), '8': (F8, 'chamber floor'), '9': (None, 'runs over the floors of areas 8 to 3')}
WATER = {'1': WL, '2': WL, '2a': WL, '3': WL, '4': WL, '5': None, '6': None, '7': WL, '7a': None, '8': None, '9': None}
byid = {a['id']: a for a in areas}
for a in areas:
    a['bounds'] = dict(min=[round(v, 2) for v in a['bounds']['min']], max=[round(v, 2) for v in a['bounds']['max']])
    a['unit'] = UNIT[a['id']]; a['floor_y'] = FLOOR[a['id']][0]; a['floor_note'] = FLOOR[a['id']][1]; a['water_level_y'] = WATER[a['id']]
    a['water_note'] = {'4': 'Beside the forecourt only; the forecourt is dry.', '7a': 'The cell is dry. The low end of the passage stands in the water of the flooded room (y -1.2).', '8': 'The chamber is dry. The foot of the steps up from the flooded room stands in its water (y -1.2).', '9': 'See field "water": levels change as the walker runs.'}.get(a['id'], 'Dry on the way in.' if WATER[a['id']] is None else 'Level on the way in.')
    a['doors'] = [dict(name=o['name'], p=o['centre'], width=o['width'], height=o['height'], from_unit=UNIT[a['id']], to_unit=UNIT[o['leads_to']]) for o in a['openings']]
    a['obstacles'] = []
a9['doors'] = [dict(name='Runs back through every door of areas 8 to 3', p=None, width=None, height=None, from_unit='escape', to_unit='escape')]
byid['2a']['obstacles'].append(dict(name='The crossing (the alligator; falling in off the path)', start_point=[0, DECK, 40.6], start_unit='boardwalk', faces=[0, 0, -1], basis=C, note='A walker is set back to the broken end of the boardwalk, facing the temple.'))
byid['5']['obstacles'].append(dict(name='The spiked logs', start_point=[0, 0, -1.2], start_unit='logrun', faces=[0, 0, -1], basis=C, note='A walker hit by a log is set back to the door end of the log run, just inside the round door, 2.2 m before the first log.'))
byid['6']['obstacles'].append(dict(name='The spider', start_point=[0, 0, -25.6], start_unit='roots', faces=[0, 0, -1], basis=C, note='A walker beaten by the spider is set back to the cut webs, where the fight starts. The fight itself is 5 m back up the hall at z -20.5.'))
a9['obstacles'].append(dict(name='The rising water in the escape', start_point=[0, 0, ZS], start_unit='flooded', faces=[0, 0, 1], basis=C, note='A walker caught by the water is set back to the top of the flooded room stair, facing out toward the hall.'))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(doc, open(OUT, 'w'), indent=1)
n = sum(len(a['solids']) for a in areas)
print('wrote', OUT, 'areas', len(areas), 'solids', n, 'moving', sum(1 for a in areas for s in a['solids'] if s['moves']), 'choices', len(choices))
