# Addendum 016, Part B: the three changes to config/showcase.json, word for word from
# kit/addenda/016-the-stone-disc-in-the-layout.md on main. Text is changed in place, byte for byte; nothing is re-written by a JSON writer.
import sys, json
src, dst = sys.argv[1], sys.argv[2]
raw = open(src, encoding='utf-8').read()
c = json.loads(raw)
s = next(x for x in c['settled'] if x['id'] == 'layout')
OLD = '6d406dd2f816304f6402c559871d740a14c26c7f746ed4ec363d06a6860325ab'
NEW = '1f699fd336d97f272fd7e03721def2e6fea1c7ebc5d73abc02c2c95f105f3961'
def enc(t): return json.dumps(t, ensure_ascii=False)[1:-1]
def once(hay, needle, what):
    assert hay.count(needle) == 1, (what, hay.count(needle))
point = s['point']; frm = s['from']; note = c['world']['stillOpenNote']
once(point, OLD, 'sha in point'); once(point, 'the ninth pass, addendum 014,', 'anchor in point')
once(note, ', and its ninth pass, Dec 3, 2026)', 'anchor in stillOpenNote')
point2 = point.replace(OLD, NEW).replace('the ninth pass, addendum 014,', "the stone disc's size, addendum 016, Dec 6, 2026, 4:21 AM MT: the disc in the shallows by the steps 0.40 m across and 0.10 m thick, its middle 0.01 m lower, nothing else changed; before it the ninth pass, addendum 014,")
frm2 = frm + "; the stone disc's size is the lead's (addendum 016, Dec 6, 2026)"
note2 = note.replace(', and its ninth pass, Dec 3, 2026)', ", its ninth pass, Dec 3, 2026, and the lead's ruling on the stone disc's size, Dec 6, 2026 (addendum 016))")
out = raw
for a, b, w in ((point, point2, 'point'), (frm, frm2, 'from'), (note, note2, 'stillOpenNote')):
    ea, eb = '"' + enc(a) + '"', '"' + enc(b) + '"'
    assert out.count(ea) == 1, (w, out.count(ea))
    out = out.replace(ea, eb)
c2 = json.loads(out)
s2 = next(x for x in c2['settled'] if x['id'] == 'layout')
assert s2['point'] == point2 and s2['from'] == frm2 and c2['world']['stillOpenNote'] == note2
s2['point'], s2['from'], c2['world']['stillOpenNote'] = point, frm, note
assert c2 == c, 'something else moved'
open(dst, 'w', encoding='utf-8').write(out)
print('bytes', len(raw.encode()), '->', len(out.encode()))
