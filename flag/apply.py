#!/usr/bin/env python3
# The still's sentence for a made model that carries the stand-in flag (n3645, step 1): the change, as text
# replacements on main c660244ee's three files, laid in the sparse tree out/work/water-wt (branch agent/tools-still-flag).
#   python3 out/work/flag/apply.py [lib] [lines] [inputs] [new]     (which parts to lay; no argument: all four)
import sys, os
WT = '/home/user/workspace/Swamp-Temple-Expedition/out/work/water-wt'
LIB = 'tools/lib/still-says.mjs'; TA = 'tests/tools/still-says.test.mjs'; TB = 'tests/tools/still.test.mjs'
what = set(sys.argv[1:]) or {'lib', 'lines', 'inputs', 'new'}
rd = lambda p: open(os.path.join(WT, p), encoding='utf8').read()
def sub(s, a, b, n=1):
    assert s.count(a) == n, (a[:70], s.count(a)); return s.replace(a, b)
lib, ta, tb = rd(LIB), rd(TA), rd(TB)

if 'lib' in what:
    lib = sub(lib, "(each part with its\n * stand-in `pieces` and its built `models`, src/core/standins.ts, partsOfList) and from the record's `modelsLeftOut`.\n",
      "(each part with its\n * stand-in `pieces`, its `models` and how many of those carry the flag of a stand-in, `flaggedModels`;\n * src/core/standins.ts, partsOfList) and from the record's `modelsLeftOut`. A model that carries the flag is a made\n * file drawn for a part that is still a stand-in: it is counted as a stand-in piece, never as a built model\n * (kit/addenda, addendum 005, rule 54; the lead's ruling of Dec 9, 2026, note n3645), and `flaggedModels` says how\n * many of the stand-in pieces are such files. A row that does not say how many of its models carry the flag is no\n * row of such a list: it is refused, never read as none.\n")
    lib = sub(lib, "  if (!Array.isArray(parts) || parts.some((p) => !isObject(p) || !Number.isInteger(p.pieces) || !Number.isInteger(p.models))) return null;\n  const standIn = parts.filter((p) => p.pieces > 0);\n  const built = parts.filter((p) => p.models > 0);\n  return {\n    standInPieces: standIn.reduce((n, p) => n + p.pieces, 0),\n    standInParts: standIn.length,\n    builtModels: built.reduce((n, p) => n + p.models, 0),\n    builtParts: built.length,\n",
      "  const whole = (n) => Number.isInteger(n) && n >= 0;\n  if (!Array.isArray(parts) || parts.some((p) => !isObject(p) || !whole(p.pieces) || !whole(p.models) || !whole(p.flaggedModels) || p.flaggedModels > p.models)) return null;\n  const standIn = parts.filter((p) => p.pieces + p.flaggedModels > 0);\n  const built = parts.filter((p) => p.models - p.flaggedModels > 0);\n  return {\n    standInPieces: standIn.reduce((n, p) => n + p.pieces + p.flaggedModels, 0),\n    standInParts: standIn.length,\n    // How many of the stand-in pieces are made files that carry the flag: these are not drawn grey.\n    flaggedModels: parts.reduce((n, p) => n + p.flaggedModels, 0),\n    builtModels: built.reduce((n, p) => n + p.models - p.flaggedModels, 0),\n    builtParts: built.length,\n")
    lib = sub(lib, " * `things` what thingsOf made of the page's list. Grey is said of the whole world only where no built thing is drawn.\n",
      " * `things` what thingsOf made of the page's list. Grey is said of the whole world only where no built thing is drawn\n * and no stand-in piece is a made file; a made file that carries the flag is named among the stand-in pieces, and\n * the line says how many of the stand-in pieces are drawn grey and how many are such files. The record's\n * `modelsLeftOut` names files and not their flags: where the list holds a flagged model, the models left out are\n * not called built.\n")
    lib = sub(lib, "  const leftOut = things.builtLeftOut ? ` ${count(things.builtLeftOut, 'built model')} the list names ${things.builtLeftOut === 1 ? 'is' : 'are'} left out of the picture (modelsLeftOut in the record).` : '';\n",
      "  const leftOut = things.builtLeftOut ? ` ${count(things.builtLeftOut, things.flaggedModels ? 'model' : 'built model')} the list names ${things.builtLeftOut === 1 ? 'is' : 'are'} left out of the picture (modelsLeftOut in the record${things.flaggedModels ? ', which does not say whether a model left out carries the flag' : ''}).` : '';\n")
    lib = sub(lib, "  const grey = `${count(things.standInPieces, 'stand-in piece')} of ${count(things.standInParts, 'part')}`;\n  if (things.builtModels === 0) return things.standInPieces > 0 || record?.standIn ? '  STAND-IN: the world is drawn grey; every thing in it stands in for what is not built yet.' : null;\n",
      "  const grey = `${count(things.standInPieces, 'stand-in piece')} of ${count(things.standInParts, 'part')}`;\n  const flagged = things.flaggedModels ? ` (${things.standInPieces - things.flaggedModels} drawn grey, ${things.flaggedModels} ${things.flaggedModels === 1 ? 'a made file that carries' : 'made files that carry'} the flag of a stand-in)` : '';\n  if (things.builtModels === 0 && flagged) return `  STAND-IN: every thing in the list the picture is drawn from stands in for what is not built yet: ${grey}${flagged}.${leftOut}`;\n  if (things.builtModels === 0) return things.standInPieces > 0 || record?.standIn ? '  STAND-IN: the world is drawn grey; every thing in it stands in for what is not built yet.' : null;\n")
    lib = sub(lib, "and ${grey} drawn grey beside them, which stand in for what is not built yet.${leftOut}`;", "and ${grey}${flagged ? ` beside them${flagged}` : ' drawn grey beside them'}, which stand in for what is not built yet.${leftOut}`;")

if 'lines' in what:
    ta = sub(ta, "{ standInPieces: 4, standInParts: 3, builtModels: 4, builtParts: 2, builtLeftOut: 1 }", "{ standInPieces: 4, standInParts: 3, flaggedModels: 0, builtModels: 4, builtParts: 2, builtLeftOut: 1 }")
    ta = sub(ta, "{ standInPieces: 0, standInParts: 0, builtModels: 0, builtParts: 0, builtLeftOut: 0 }", "{ standInPieces: 0, standInParts: 0, flaggedModels: 0, builtModels: 0, builtParts: 0, builtLeftOut: 0 }")
    tb = sub(tb, "{ standInPieces: 3, standInParts: 2, builtModels: 0, builtParts: 0, builtLeftOut: null }", "{ standInPieces: 3, standInParts: 2, flaggedModels: 0, builtModels: 0, builtParts: 0, builtLeftOut: null }")
    tb = sub(tb, "{ standInPieces: 3, standInParts: 2, builtModels: 4, builtParts: 2, builtLeftOut: 1 }", "{ standInPieces: 3, standInParts: 2, flaggedModels: 0, builtModels: 4, builtParts: 2, builtLeftOut: 1 }")

if 'inputs' in what:
    ta = sub(ta, "const part = (pieces, models) => ({ part: `p${pieces}.${models}`, unit: 'a unit', pieces, models, ball: null });", "const part = (pieces, models, flaggedModels = 0) => ({ part: `p${pieces}.${models}.${flaggedModels}`, unit: 'a unit', pieces, models, flaggedModels, ball: null });")
    tb = sub(tb, "const grey = [{ part: 'a.plank', unit, pieces: 2, models: 0, ball: null }, { part: 'a.post', unit, pieces: 1, models: 0, ball: null }];", "const grey = [{ part: 'a.plank', unit, pieces: 2, models: 0, flaggedModels: 0, ball: null }, { part: 'a.post', unit, pieces: 1, models: 0, flaggedModels: 0, ball: null }];")
    tb = sub(tb, "const mixed = [...grey, { part: 'a.rail', unit, pieces: 0, models: 1, ball: null }, { part: 'a.rope', unit, pieces: 0, models: 3, ball: null }];", "const mixed = [...grey, { part: 'a.rail', unit, pieces: 0, models: 1, flaggedModels: 0, ball: null }, { part: 'a.rope', unit, pieces: 0, models: 3, flaggedModels: 0, ball: null }];")

if 'new' in what:
    ta = sub(ta, "  it('is not counted from what is no such list: nothing, an object, a list with a row that has no counts', () => {\n",
"""  it('counts a made model that carries the flag of a stand-in as a stand-in piece, never as a built model, and says how many such files there are', () => {
    // One part drawn grey; one part of two files, one of them under the flag; one part whose only file is under the flag; one part built.
    expect(thingsOf([part(2, 0), part(0, 2, 1), part(0, 1, 1), part(0, 3)], [])).toEqual({ standInPieces: 4, standInParts: 3, flaggedModels: 2, builtModels: 4, builtParts: 2, builtLeftOut: 0 });
    expect(thingsOf([part(0, 1, 1)], [])).toEqual({ standInPieces: 1, standInParts: 1, flaggedModels: 1, builtModels: 0, builtParts: 0, builtLeftOut: 0 });
    // The broken copy of the count: read as the list was read before, the flagged file is a built model and no stand-in.
    expect(thingsOf([part(0, 1, 1)], []).builtModels).not.toBe(1);
    expect(thingsOf([part(0, 1, 1)], []).standInPieces).not.toBe(0);
  });
  it('is not counted from a row that does not say how many of its models carry the flag, or says more than it has models', () => {
    const row = { part: 'x', unit: 'a unit', pieces: 1, models: 1, ball: null };
    for (const broken of [[row], [{ ...row, flaggedModels: '0' }], [{ ...row, flaggedModels: 1.5 }], [{ ...row, flaggedModels: -1 }], [{ ...row, flaggedModels: 2 }], [part(1, 0), row]]) expect(thingsOf(broken, [])).toBe(null);
    expect(thingsOf([{ ...row, flaggedModels: 1 }], [])).not.toBe(null);
  });
  it('is not counted from what is no such list: nothing, an object, a list with a row that has no counts', () => {
""")
    ta = sub(ta, "  it('keeps the heavy test scene\\'s line as it was', () => {\n",
"""  it('names a made model that carries the flag as a stand-in, in the words of a stand-in piece, and never says of it that it is drawn grey or built', () => {
    // Beside built things: the flagged file is among the stand-in pieces; the built count does not hold it.
    expect(standInLine({ drawsWorld: true, record, things: thingsOf([part(2, 0), part(0, 1, 1), part(0, 3)], []) })).toBe('  STAND-IN in part: the list the picture is drawn from names 3 built models of 1 part, and 3 stand-in pieces of 2 parts beside them (2 drawn grey, 1 a made file that carries the flag of a stand-in), which stand in for what is not built yet.');
    expect(standInLine({ drawsWorld: true, record, things: thingsOf([part(1, 0), part(0, 2, 2), part(0, 1)], [{}]) })).toBe('  STAND-IN in part: the list the picture is drawn from names 1 built model of 1 part, and 3 stand-in pieces of 2 parts beside them (1 drawn grey, 2 made files that carry the flag of a stand-in), which stand in for what is not built yet. 1 model the list names is left out of the picture (modelsLeftOut in the record, which does not say whether a model left out carries the flag).');
    // With no built thing: every thing stands in, and the whole world is NOT said to be drawn grey.
    expect(standInLine({ drawsWorld: true, record, things: thingsOf([part(2, 0), part(0, 1, 1)], []) })).toBe('  STAND-IN: every thing in the list the picture is drawn from stands in for what is not built yet: 3 stand-in pieces of 2 parts (2 drawn grey, 1 a made file that carries the flag of a stand-in).');
    expect(standInLine({ drawsWorld: true, record, things: thingsOf([part(2, 0), part(0, 1, 1)], []) })).not.toBe(WHOLE);
    // A list of flagged files alone is no list without stand-ins: the line of a wholly built world is not said of it.
    for (const list of [[part(0, 1, 1)], [part(0, 2, 2), part(0, 1, 1)], [part(0, 2, 1)]]) {
      const line = standInLine({ drawsWorld: true, record, things: thingsOf(list, []) });
      expect(line).toMatch(/^  STAND-IN/);
      expect(line).not.toMatch(/No stand-in piece/);
    }
    expect(standInLine({ drawsWorld: true, record, things: thingsOf([part(0, 1, 1)], []) })).toBe('  STAND-IN: every thing in the list the picture is drawn from stands in for what is not built yet: 1 stand-in piece of 1 part (0 drawn grey, 1 a made file that carries the flag of a stand-in).');
  });
  it('keeps the heavy test scene\\'s line as it was', () => {
""")
    tb = sub(tb, "  it('writes no still of a view that names no state, of a page that does not say the state, or of another tick than the state\\'s', async () => {\n",
"""  it('names a made model that carries the flag of a stand-in as a stand-in, in the line and in the record: it is counted with the stand-in pieces and never as built', async () => {
    const unit = units[0];
    const row = (part, pieces, models, flaggedModels) => ({ part, unit, pieces, models, flaggedModels, ball: null });
    const ask = async (parts) => {
      const page = pageOf({ stillSays: says({ standIn: true }), parts });
      const lines = [];
      const made = await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: page, say: (line) => lines.push(line) });
      return { text: lines.join('\\n'), things: made.record.things };
    };
    // A plank drawn grey, a rail whose file is drawn under the flag, a rope that is built.
    const some = await ask([row('a.plank', 2, 0, 0), row('a.rail', 0, 1, 1), row('a.rope', 0, 3, 0)]);
    expect(some.text).toContain('STAND-IN in part: the list the picture is drawn from names 3 built models of 1 part, and 3 stand-in pieces of 2 parts beside them (2 drawn grey, 1 a made file that carries the flag of a stand-in), which stand in for what is not built yet.');
    expect(some.things).toEqual({ standInPieces: 3, standInParts: 2, flaggedModels: 1, builtModels: 3, builtParts: 1, builtLeftOut: null });
    // Every model of the list under the flag: the still says STAND-IN, and not that no stand-in piece is in the list.
    const all = await ask([row('a.rail', 0, 1, 1), row('a.rope', 0, 3, 3)]);
    expect(all.text).toContain('STAND-IN: every thing in the list the picture is drawn from stands in for what is not built yet: 4 stand-in pieces of 2 parts (0 drawn grey, 4 made files that carry the flag of a stand-in).');
    expect(all.text).not.toContain('No stand-in piece');
    expect(all.text).not.toContain('the world is drawn grey');
    expect(all.things).toEqual({ standInPieces: 4, standInParts: 2, flaggedModels: 4, builtModels: 0, builtParts: 0, builtLeftOut: null });
    // A page of a build that does not say which models carry the flag: nothing is counted, and the line says so.
    const old = await ask([{ part: 'a.rail', unit, pieces: 0, models: 1, ball: null }]);
    expect(old.things).toBe(null);
    expect(old.text).toContain('STAND-IN: the page flags the world as a stand-in and gave no list of what its picture is drawn from');
  });

  it('writes no still of a view that names no state, of a page that does not say the state, or of another tick than the state\\'s', async () => {
""")

for p, s in ((LIB, lib), (TA, ta), (TB, tb)): open(os.path.join(WT, p), 'w', encoding='utf8').write(s)
print('laid:', sorted(what))
