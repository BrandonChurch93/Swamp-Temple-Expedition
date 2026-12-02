# Fifth pass (manager's rulings of Dec 2, 2026, 1:22 AM MT): patches the working JSON in place. Does not rebuild the layout and does not run the camera solve.
# Throwaway planning code. Run once; it stops if the file is not the fourth-pass file.
import json, os, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); LAY = os.path.join(HERE, '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json')
assert hashlib.sha256(open(LAY, 'rb').read()).hexdigest().startswith('f2c49e45'), 'not the fourth-pass file'
doc = json.load(open(LAY)); A = {a['id']: a for a in doc['areas']}
# 1. the spider fight
p = A['6']['path'][4]; assert p['p'] == [0, 0, -20.5] and p['stop_s'] == 25
p['p'] = [0, 0, -16.0]; p['note'] = 'Back up the hall as the spider comes, to the near end by the murals. Fight: it rears, step back, hit it; three or four hits (25 s). The spider stands at z -18.5, 2.5 m off (picture 08).'
sp = [s for s in A['6']['solids'] if s['name'] == 'Giant spider'][0]; sp['note'] += " The walker's fight stop is at z -16.0, 2.5 m before it."
o = [o for o in A['6']['obstacles'] if o['name'] == 'The spider'][0]; assert o['start_point'] == [0, 0, -25.6] and o['faces'] == [0, 0, -1]
o['note'] = 'A walker beaten by the spider is set back to the cut webs, where the fight starts. The spider is whole again, back up in the webs, and drops again a beat (not under 1 s, set and logged by the builder) after the walker\'s return; hits landed before do not count. What was cut stays cut. The fight itself is 9.6 m back up the hall: the walker at z -16.0, the spider at z -18.5.'
# 2. the log run
A['5']['note'] += ' RULED (Dec 2): the three logs are passed in one go. 0.4 m lies between them: no place to wait. Each log swings opposite to the one before it, about 3 s a swing on its 2.2 m ropes; 2.0 m at 1.3 m/s is half a swing, so a walker who goes as the first log swings clear meets each next log swinging clear. The builder tunes swing time, phase and width, and logs it. A rope may still be cut and the log crashes down.'
P = A['5']['path']; assert [q['p'] for q in P[:3]] == [[0, 0, -1.4], [0, 0, -3.4], [0, 0, -5.4]]
P[0].update(p=[0, 0, -0.6], stop_s=6, note='Just inside the round door: watch the logs swing and pick the moment (6 s).')
P[1].update(stop_s=0, note='Between the first and second log: 0.4 m, not a place to wait. Or cut a rope and the log crashes down.')
P[2].update(stop_s=0, note='Between the second and third log: not a place to wait.')
o = [o for o in A['5']['obstacles'] if o['name'] == 'The spiked logs'][0]; assert o['start_point'] == [0, 0, -1.2] and o['faces'] == [0, 0, -1]
o['start_point'] = [0, 0, -0.6]; o['note'] = "A walker hit by a log is set back to just inside the round door, on the sill, 1.0 m before the near end of the first log (z -1.6). The point stands on the gate's sill, 0.4 m outside the log run's box, on purpose."
# 3. the escape
a9 = A['9']; assert len(a9['obstacles']) == 1
a9['obstacles'] = [
 dict(name='The rising water in the heart', start_point=[-0.1, -1.0, -45.9], start_unit='heart', faces=[0, 0, 1], basis='CHOSEN', note='Set back to the altar, idol in hand. The water starts again from the burst.'),
 dict(name='The rising water in the flooded room', start_point=[0, -2.2, -38.95], start_unit='flooded', faces=[0, 0, 1], basis='CHOSEN', note='Set back to the far door of the flooded room, where the walker came into it. The water is chest-deep again (y -0.8) and climbing.'),
 dict(name='The rising water in the hall of roots', start_point=[0, 0, -28.6], start_unit='roots', faces=[0, 0, 1], basis='CHOSEN', note='Set back to the top of the flooded room stair. The water is knee-deep again (y 0.5) and rising.'),
 dict(name='The rising water in the log run', start_point=[0, 0, -13.0], start_unit='logrun', faces=[0, 0, 1], basis='CHOSEN', note="Set back to the log run's door from the hall. The water is knee-deep again (y 0.5) and rising.")]
a9['water']['caught'] = "RULED (Dec 2): the water gets the walker when it closes over his eyes. In each room it reaches a standing walker's eyes at about twice the time the room takes at this file's speeds (a planning number); the builder sets the rise in each room and logs it. A walker who keeps moving at this file's speeds is never caught. After a set-back the room's water starts again from its level in inside_levels. Outside the round door nothing catches the walker."
assert a9['path'][8]['p'] == [0, 0, -28.6]; a9['path'][8]['note'] = 'Up the stair. Top of the stair.'
c4 = [c for c in a9['changes'] if c['area'] == '4'][0]; c4['what'] = 'The round door rolls shut from its pocket on the +x side. RULED (Dec 2): it follows the walker, not a clock: it rolls as he comes down the log run, is down to its last gap, about 0.5 m at x -1.5 to -1.0, as he reaches it, and shuts behind him once he is through. It never opens again and never shuts him in; what catches a walker who stops in the log run is the water.'
c2 = [c for c in a9['changes'] if c['area'] == '2a'][0]; c2['what'] = 'Crossed by boat. The wave, 1 to 1.5 m high, rolls out over it. Two alligators scatter (RULED, Dec 2: the big one and one more; the two pairs of eyes of picture 14). The 3 or 4 dark shapes in the wave are logs and wreckage.'
al = [s for s in a9['solids'] if s['name'] == 'Alligators scattering from the wave'][0]
al['note'] += ' RULED (Dec 2): two alligators scatter, the big one and one more (the two pairs of eyes of picture 14). The 3 or 4 dark shapes in the wave are logs and wreckage. Field "line" is the animal near left (this box). Field "line_2" is the second animal, middle right: rest and line CHOSEN, clear of the boat\'s line; it moves off to the right about 9 m. Which of the two is the big one is not set.'
al['line_2'] = [[5.0, -1.2, 34.0], [13.0, -1.2, 38.0]]
light = 'RULED (Dec 2): inside, in areas 8 to 5 of the escape, the light is the last daylight through the roof holes, as picture 13 shows it, paler than on the way in. From the round door out it is dusk (see sun, at_escape_outside).'
a9new = {}
for k, v in a9.items():   # the new field goes in after "changes"; nothing else moves
    a9new[k] = v
    if k == 'changes': a9new['light'] = light
a9.clear(); a9.update(a9new)
doc['sun']['at_escape_outside']['note'] += ' Holds from the round door out. Inside the temple the escape keeps the last daylight (area 9, light).'
# 4. differences, the line for 13
i = [i for i, l in enumerate(doc['differences']) if l.startswith('13 (')][0]
doc['differences'][i] = '13 (weak pass): look target only for the camera height and for where the round door is. The solve puts it 0.3 m over the floor with a wide lens; held at eye height it does not pass. Same camera as 07. The picture shows the round door at the end of the hall; the door is at the gate, behind this camera, and the glare of the closing door is seen from the log run.'
assert len(doc['differences']) == 9
# 5. rulings
doc['rulings']['changed'].append('Fifth pass, Dec 2, 2026, 1:22 AM MT: the spider fight is at the near end of the hall (walker z -16.0, spider z -18.5); the logs are passed in one go and the set-back point is just inside the round door; the escape has one set-back point for each room and the water catches at the eyes; the round door follows the walker; two alligators in the escape; the escape inside keeps the last daylight.')
json.dump(doc, open(LAY, 'w'), indent=1); print('patched', hashlib.sha256(open(LAY, 'rb').read()).hexdigest())
