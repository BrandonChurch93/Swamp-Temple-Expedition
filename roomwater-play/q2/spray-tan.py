#!/usr/bin/env python3
# spray-tan.py test|config : the spray's tan (the deputy's note n4314, the lead's yes on ASK 54), in two steps.
#   test   : the case of src/scenes/escape/torrents.test.ts holds the spray to the fall's one named surface
#            (red while the config still says "foam").
#   config : units.escape.build.torrents.spray.surface "foam" -> "torrent-water", its note, and the two comments.
import sys
def swap(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:60], s.count(a))
        s = s.replace(a, b)
    open(path, 'w').write(s)
step = sys.argv[1]
if step == 'test':
    swap('src/scenes/escape/torrents.test.ts', [
        ("    expect(mine(drawOf(first)).map((p) => p.surface)).toEqual(['torrent-water', FOAM, 'torrent-water', FOAM]);",
         "    expect(mine(drawOf(first)).map((p) => p.surface)).toEqual(['torrent-water', 'torrent-water', 'torrent-water', 'torrent-water']);"),
        ("  it('wears two names of surface the look answers for: the look\\'s row of the torrents and its own name for foam; a source of a name the look has no line for is not answered for', () => {",
         "  it('wears one name of surface the look answers for, the fall and the spray alike: the look\\'s row of the torrents, and no source the look\\'s white of foam (S13: the foam at the foot of a fall is the fall\\'s own tan); a source of a name the look has no line for is not answered for', () => {"),
        ("    expect(t.spray.surface).toBe(FOAM);",
         "    expect(t.spray.surface).toBe('torrent-water');\n    expect(t.spray.surface).toBe(t.fall.surface);\n    expect(all.some((source) => source.surface === FOAM), 'a source in the look\\'s white').toBe(false);"),
        ("in the air; the same tick gives the same numbers; and both names of surface are names the look answers for",
         "in the air; the same tick gives the same numbers; and the one name of surface is a name the look answers for"),
    ])
elif step == 'config':
    swap('config/showcase.json', [
        ('"spray": {"surface": "foam", ', '"spray": {"surface": "torrent-water", '),
        ("surface: the look's own name for the white of torn water (src/world/flying.ts, FOAM), which needs no row.",
         "surface: the name of the look's row it is drawn in, the fall's own (config/look.json, surfaces.byName): S13 shows the foam at the foot of a fall in the fall's tan made paler, not white, so the spray wears the fall's row and not the look's white of foam (src/world/flying.ts, FOAM), by the lead's word of Dec 11, 2026, 10:17 PM MT on ASK 54."),
    ])
    swap('src/scenes/escape/torrents.ts', [
        ("the names of the two surfaces are the look's (src/world/flying.ts).",
         "the one name of surface, the fall's and the spray's alike, is a row of the look's (src/world/flying.ts)."),
    ])
