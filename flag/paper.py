#!/usr/bin/env python3
# Writes the paper flag/still-flag-lines.txt (n3645, step 1): the existing test lines that move, before and after,
# read from main c660244ee by git and from the sparse tree out/work/water-wt (branch agent/tools-still-flag, the
# change laid UNCOMMITTED), with the measures of out/work/flag/red-runs.txt.
#   python3 out/work/flag/paper.py <clock> > <report tree>/flag/still-flag-lines.txt
import subprocess, os, sys, textwrap
WT = '/home/user/workspace/Swamp-Temple-Expedition/out/work/water-wt'
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = 'tools/lib/still-says.mjs'; TA = 'tests/tools/still-says.test.mjs'; TB = 'tests/tools/still.test.mjs'
clock = sys.argv[1]
env = {**os.environ, 'GIT_NO_LAZY_FETCH': '1'}
main = {p: subprocess.run(['git', 'show', 'c660244ee:' + p], cwd=WT, capture_output=True, text=True, env=env).stdout.split('\n') for p in (LIB, TA, TB)}
now = {p: open(os.path.join(WT, p), encoding='utf8').read().split('\n') for p in (LIB, TA, TB)}
red = open(os.path.join(HERE, 'red-runs.txt'), encoding='utf8').read()
assert 'NOT CAUGHT' not in red and 'PUT BACK byte for byte: True' in red
out = []
P = out.append
def para(s, ind=''):
    for line in textwrap.wrap(s, 112, initial_indent=ind, subsequent_indent=ind, break_long_words=False, break_on_hyphens=False): P(line)
def line(p, n, held):
    a, b = main[p][n - 1], now[p][n - 1]
    assert a != b, (p, n)
    P(f'{os.path.basename(p)}, line {n} (the same number before and after)')
    P('  BEFORE: ' + a.strip())
    P('  AFTER:  ' + b.strip())
    para(held, '  ')
    P('')

P('THE STILL\'S SENTENCE FOR A MADE MODEL THAT CARRIES THE STAND-IN FLAG: THE TEST LINES, BEFORE AND AFTER')
P(f'tools_builder, {clock} MT, Dec 9, 2026; note n3645, step 1; for the deputy and the lead.')
P('')
para('STATE OF IT: NOTHING IS COMMITTED. The change lies uncommitted in my sparse tree (branch agent/tools-still-flag, cut from main c660244ee) and was run there; this paper names every existing test line that moves, before and after, and goes to the deputy before the branch is committed and pushed. MEASURED is what I ran; STATED is what another wrote; MY CALL is a choice of mine, for the lead to strike.')
P('')
P('1. THE RULING AND WHAT IT RESTS ON')
para('The lead (in n3645): "4. The still\'s sentence: YES, a flagged model is named as a stand-in, in the words used for a stand-in piece (rule 54). Tools, with test lines before and after; none says less." And under C3: "a still whose list holds any stand-in piece or flagged model still says STAND-IN and their count; a built sheet never takes that word away."', '  ')
para('How the page\'s list names a flagged model (READ at engine\'s agent/core-model-flag 057efa0db, one commit over main; src/core/standins.ts, partsOfList, lines 958 to 976): each row is { part, unit, pieces, models, flaggedModels, ball }. `models` counts EVERY made model of the part, the flagged ones among them; `flaggedModels` is how many of them carry the flag ("a file drawn for a part that is still one"). At main c660244ee a row has no `flaggedModels`.', '  ')
para('What the still does at main with such a list (READ, tools/lib/still-says.mjs lines 16 to 43): it counts every model as built. A list of flagged files alone would read "No stand-in piece is in the list the picture is drawn from: it names N built models of N parts." That is the sentence the ruling ends.', '  ')
P('')
P('2. WHAT CHANGES, IN ONE FILE OF THE TOOL (tools/lib/still-says.mjs; tools/still.mjs is NOT changed)')
para('thingsOf: a flagged model is counted with the stand-in pieces and taken out of the built models. standInPieces = pieces + flaggedModels, summed; standInParts = the rows where that is over 0; builtModels = models less flaggedModels, summed; builtParts = the rows where that is over 0; a NEW key flaggedModels = how many of the stand-in pieces are made files. builtLeftOut is unchanged.', '  ')
para('standInLine: where no model of the list is flagged, every sentence is byte for byte main\'s (MEASURED: the 8 and the 21 cases of main read the same sentences). Where some are flagged, two sentences are new (section 4).', '  ')
P('')
P('3. THE EXISTING TEST LINES THAT MOVE: SEVEN, EACH BEFORE AND AFTER. NO OTHER EXISTING LINE CHANGES.')
para('Three are rows handed IN (they gain `flaggedModels: 0`, as engine\'s page writes it), four are what the count is held EQUAL to (they gain the key `flaggedModels: 0`). No expect is removed, no number in them changes, no sentence held by an existing line changes. Each line, left as on main while the rest is changed, is RED (MEASURED, section 6).', '  ')
P('')
line(TA, 7, 'What moves: the helper that makes a row for every case of this file names how many of its models carry the flag, 0 unless said. It holds nothing itself; with main\'s helper 6 of the 11 cases are red, since a row that does not say it is refused (call F1).')
line(TA, 12, 'What moves: the object the count is held equal to gains flaggedModels: 0. The five numbers of main stand; it says one thing more.')
line(TA, 13, 'What moves: the same key, for the empty list.')
line(TB, 263, 'What moves: the two grey rows the test\'s page hands to the still name flaggedModels: 0.')
line(TB, 264, 'What moves: the two built rows the test\'s page hands to the still name flaggedModels: 0.')
line(TB, 274, 'What moves: the record\'s `things` is held equal to the same five numbers and flaggedModels: 0.')
line(TB, 279, 'What moves: the same, for the list that holds both kinds.')
P('4. THE SENTENCES, BEFORE AND AFTER')
P('  Unchanged, byte for byte (no model of the list flagged):')
P('    "  STAND-IN: the world is drawn grey; every thing in it stands in for what is not built yet."')
P('    "  No stand-in piece is in the list the picture is drawn from: it names 4 built models of 2 parts."')
P('    "  STAND-IN in part: the list the picture is drawn from names 4 built models of 2 parts, and 3 stand-in pieces of 2 parts drawn grey beside them, which stand in for what is not built yet."')
P('    "  STAND-IN: the page flags the world as a stand-in and gave no list of what its picture is drawn from: which of its things are built is not said here."')
P('  New, where the list holds a flagged model (the flagged file is one of the "stand-in pieces"; that count is the whole count):')
P('    beside built things:')
P('    "  STAND-IN in part: the list the picture is drawn from names 3 built models of 1 part, and 3 stand-in pieces of 2 parts beside them (2 drawn grey, 1 a made file that carries the flag of a stand-in), which stand in for what is not built yet."')
P('    with no built thing:')
P('    "  STAND-IN: every thing in the list the picture is drawn from stands in for what is not built yet: 4 stand-in pieces of 2 parts (0 drawn grey, 4 made files that carry the flag of a stand-in)."')
P('    a model left out of the picture, in such a list:')
P('    "... 1 model the list names is left out of the picture (modelsLeftOut in the record, which does not say whether a model left out carries the flag)."')
P('')
P('5. MY CALLS, FOR THE LEAD TO STRIKE')
para('F1. A row that does not say how many of its models carry the flag is REFUSED (thingsOf gives null), never read as 0; so is a count that is no whole number, is under 0, or is over the row\'s models. It follows the lead\'s S1 ("a row that does not name its sheets is refused, never read as 0"). WHAT FOLLOWS: against a page of main c660244ee, which writes no `flaggedModels`, this still counts nothing and says the "gave no list" sentence where the page flags the world. So this branch lands ONLY in the batch that carries engine\'s 057efa0db, never before it.', '  ')
para('F2. The words. A flagged file is counted among the "stand-in pieces", the word used for a stand-in piece, and the sentence says STAND-IN and the count. But the sentence of main says of the stand-in pieces that they are "drawn grey", and a made file is not drawn grey: so where a file is flagged the sentence splits the count in two ("2 drawn grey, 1 a made file that carries the flag of a stand-in") and, with no built thing, does not say "the world is drawn grey". If the lead wants the flagged file called a stand-in piece and nothing more, the bracket falls and L5, L6, L8 and L10 of section 6 fall with it.', '  ')
para('F3. The record of a still gains `things.flaggedModels`, so that a reader of the record can tell how many of its standInPieces are made files. No tool reads `things` today but the still itself (MEASURED by grep at c660244ee: tools/lib/still-says.mjs and its two test files alone name the keys under tools/ and tests/tools/).', '  ')
para('F4. A model left out. The record\'s modelsLeftOut names a file, a node and a why (READ, src/capture/interface.ts line 414 at 057efa0db), not a flag. Main\'s sentence calls each "built model". Where the list holds a flagged model I cannot tell whether a model left out is one, so the sentence there says "model" and says why. If the engine adds the flag to modelsLeftOut, the count can be split; that is the engine\'s file, not mine.', '  ')
para('F5. NOT CHANGED, and named so that it is not read as done: the sentence of a wholly grey world ("the world is drawn grey; every thing in it stands in for what is not built yet") names no count today. C3\'s term asks STAND-IN "and their count". That line belongs to the four lines and the six places, which wait with the plan and land in the batch of the engine\'s step; I change it here only on the lead\'s word.', '  ')
P('')
P('6. MEASURED (the sparse tree, vitest, the two files; out/work/flag/red-runs.py writes red-runs.txt, beside this paper)')
for l in red.split('\n'): P('  ' + l[:230])
P('')
P('  tsc --noEmit in the sparse tree with the change laid: rc 0 (MEASURED).')
P('')
P('7. NOT RUN, AND WHAT IS UNKNOWN')
para('NOT RUN: the whole of tests/tools; a whole tree; the still command on a real page (no page is opened, nothing is drawn: the tests hand the tool a page made by code). NOT RUN: this branch merged with engine\'s 057efa0db; the two touch no file in common (MEASURED by the files each names: engine src/core/draw.ts, standins.ts, models.ts and their tests; mine tools/lib/still-says.mjs and two files under tests/tools/). UNKNOWN: whether any list on main hands a flagged model today; I read no scene for it.', '  ')
P('')
P('8. FILES BESIDE THIS PAPER')
P('  flag/apply.py      the change as text replacements on main\'s three files (what the branch\'s commit will hold)')
P('  flag/red-runs.py   the broken copies; flag/red-runs.txt its output, as printed above')
P('  flag/paper.py      writes this paper from main, the tree and red-runs.txt')
sys.stdout.write('\n'.join(out) + '\n')
