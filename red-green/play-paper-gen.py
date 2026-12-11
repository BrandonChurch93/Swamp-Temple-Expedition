import re, subprocess, sys
now = sys.argv[1]
def log(n):
    return re.sub(r'\x1b\[[0-9;]*m', '', open('red-green/' + n, encoding='utf-8', errors='replace').read())
def blocks(n):
    out = []
    for b in log(n).split('=' * 66)[1:]:
        cmd = re.search(r'\ncommand: (.*)\n', b).group(1); rc = int(re.search(r'\nrc (\d+)\n', b).group(1))
        head = re.search(r'HEAD ([0-9a-f]{40})', b).group(1); when = re.search(r'ended (.*?, Dec \d+)', b).group(1)
        t = re.search(r'\n +Tests +(.*)\n', b)
        out.append(dict(cmd=cmd, rc=rc, head=head, when=when, tests=t.group(1).strip() if t else None, raw=b))
    return out
git = lambda *a: subprocess.check_output(('git', '-C', 'wt-play') + a, text=True).strip()
HEAD = git('rev-parse', 'HEAD'); CASE = '02887bf21919dd72236be2ae86d710743108e142'; CHANGE = '20a1123a3d6109c4c2c0d18562189890b9e74219'
MAIN0 = '45ff3d7122d8f5cf32d1cc6fbf56af880d97374a'; MAIN1 = 'c7cea4436f3b85a9945c84e5a893f7244f28bc48'
assert git('rev-parse', CASE + '^') == MAIN0 and git('rev-parse', CHANGE + '^') == CASE
assert git('rev-parse', 'HEAD^1') == CHANGE and git('rev-parse', 'HEAD^2') == MAIN1
assert subprocess.check_output(['git', 'ls-remote', 'origin', 'agent/core-play'], text=True).split()[0] == HEAD
files = git('diff', '--name-only', MAIN1, 'HEAD').split('\n')
assert files == ['src/capture/ending.ts', 'src/capture/interface.ts', 'src/capture/walked.ts', 'src/capture/world.ts', 'tests/core/ending.test.ts'], files
assert git('diff', '--name-only', MAIN0, CASE).split('\n') == ['tests/core/ending.test.ts']
b0 = blocks('Y-play-0-build.txt')[-1]; red = blocks('Y-play-1-red.txt')[-1]; green = blocks('Y-play-2-green.txt')[-1]
own = blocks('Y-play-3-own.txt'); tsc = blocks('Y-play-4-tsc.txt')[-1]; b5 = blocks('Y-play-5-build.txt')[-1]
assert b0['rc'] == 0 and b0['head'] == MAIN0 and 'silent-world' in b0['raw']
assert red['rc'] == 1 and red['head'] == CASE and "Cannot find module '../../src/capture/ending.ts'" in red['raw']
assert green['rc'] == 0 and green['head'] == CHANGE and green['tests'] == '9 passed (9)' and green['cmd'] == red['cmd']
m = re.search(r'the whole take: (\d+) ticks; the walk has ended from tick (\d+) on, in the state (\S+)', green['raw']); assert m
ticks, endTick, endState = m.groups(); assert endState == 'escape.away'
assert len(own) == 12 and all(o['rc'] == 0 and o['head'] == HEAD for o in own)
assert tsc['rc'] == 0 and tsc['head'] == HEAD and b5['rc'] == 0 and b5['head'] == HEAD and 'silent-world' in b5['raw']
ownline = ', '.join('%s %s' % (re.search(r'tests/core/(.*)\.test\.ts', o['cmd']).group(1), o['tests'].split(' ')[0]) for o in own)
assert all('passed' in o['tests'] and 'failed' not in o['tests'] for o in own)
P = []
P.append('# From the page\'s start to the last state: what the engine does and does not (n3778, 2 and 3; n3786, piece 1)')
P.append('')
P.append('Written %s by engine_builder. Nothing here is marked built or complete; every row stays a stand-in. No page run was made (barred): node cases, tsc and the build are the proof. Labels: MEASURED (by a node case, a grep or a build of mine), STATED (read in the code, not run), UNKNOWN.' % now)
P.append('')
P.append('## The hand-in: the end and a start again')
P.append('')
P.append('- Branch agent/core-play, head %s: a merge of main %s (n3786: merge, never rebase) into the two commits below. Against that main the branch changes five files and no other: %s. MEASURED (git diff --name-only).' % (HEAD, MAIN1, ', '.join(files)))
P.append('- %s: the case alone (tests/core/ending.test.ts, new), cut on main %s.' % (CASE, MAIN0))
P.append('- %s: the change. The seam says ended(state) (src/capture/walked.ts, world.ts): the table stands in a state that no act of the table leaves for another; it is read from the walk\'s table by code, no id is written. src/capture/ending.ts (new, 34 lines) is the rule alone: the words once, and the key Enter, which starts again at the end and does nothing before. src/capture/interface.ts (17 lines added): on the visitor\'s page a listener of the clock tells the words through the page\'s notice, and Enter at the end starts the run again at the start preset with the page\'s seed.' % CHANGE)
P.append('- What a person gains: at the last state (%s) the page says in plain words that the expedition is over and which key walks it again; Enter then puts the walker back in the boat at the landing with the world made anew. Before, the page stood still at the end with no word, and only a reload started again.' % endState)
P.append('- RED, the case alone on main\'s code (%s): rc %d, the module src/capture/ending.ts is not there, no test ran. GREEN, the same command on the change (%s): rc %d, %s. MEASURED (red-green/Y-play-1-red.txt, Y-play-2-green.txt).' % (red['when'], red['rc'], green['when'], green['rc'], green['tests']))
P.append('- The case plays the performer\'s whole take once in node: %s ticks; not ended at tick 0; ended from tick %s on, in %s, and it stays ended to the last tick; the words are told at that one tick and at no other. It also holds: one state of the table that no act leaves, the last of the last area; ended is false at every preset the page makes; Enter does nothing before the end; no other key starts again at the end. MEASURED.' % (ticks, endTick, endState))
P.append('- On the merged head, each alone, all rc 0 (tests passed): %s; tsc rc 0; npm run build rc 0. MEASURED (Y-play-3-own.txt, Y-play-4-tsc.txt, Y-play-5-build.txt).' % ownline)
P.append('- What it is not: no art and no sound. In a headset the notice is not seen and there is no key: a wearer leaves the session and presses Enter on the keyboard. A take that autopilot plays is held at its end as before; no frame, no still and no state of a take changes (whole-take-draws 3 of 3). The words on a real page, and Enter on a real page: NOT RUN.')
P.append('- Said plainly: the node case holds the seam\'s ended and the rule of ending.ts. The 17 lines of interface.ts that join them to the clock, the notice and the keyboard are reached by no node case (they need a page): tsc and the build read them, no more. One thing seen by reading and not mended: Enter pressed while the start panel\'s button holds the focus also presses that button.')
P.append('')
P.append('## Task 2: one line each, on main %s' % MAIN0[:9])
P.append('')
P.append('- Start: done by the engine. The live address opens at the preset start, the walker in the boat (state landing.boat); the page\'s seam makes every preset from start to escape and every set-back preset (presetLacks is null for the 12 presets from start to escape, the 9 set-back points and roots.rears). MEASURED (node probe, scratch). Missing: nothing found by node.')
P.append('- Pause: not there. No key stops the ticks. A hidden tab waits by itself and at most clock.maxCatchUpTicks (4) ticks are caught up on return. STATED (src/core/clock.ts, src/capture/interface.ts). Piece 3 of n3786.')
P.append('- A set-back\'s return: the walk does it (stepState puts the walker back to the row\'s point and gives the event setBack; walker.flashTicks is set), and the page goes on from there with no act of the visitor. Missing: any sign. No code outside src/walk reads flashTicks, and the world is silent. MEASURED (grep over src/capture, src/core, src/world, src/hands, src/scenes). Piece 2 of n3786.')
P.append('- The end and a start again: was missing; this hand-in.')
P.append('- Keys and mouse: there. src/capture/desktop.ts takes keys by where they lie (KeyboardEvent.code), the mouse (move, press), the wheel, and holds the menu back; the page lists the keys (KeyH). MEASURED in node (desktop 9, hand-rest 14); the pointer on a real page: NOT RUN by me today. Enter is new and is not in the page\'s list of keys: the words of the end name it.')
P.append('- The emulator\'s session: the page enters a session through WebXR itself from the button of the start panel (src/capture/headset.ts: isSessionSupported, requestSession, the listener of the end). STATED. A run in the emulator today: NOT RUN (page runs barred). A real headset: UNKNOWN.')
P.append('')
P.append('## Task 3: the build')
P.append('')
P.append('- On main %s, once (%s): rc 0; 697 files, 354,428,027 bytes (340 MB), written to memory and not to the disk. One warning, config: silent-world (no sound packs stand in audio/private/packs/: the world this build makes is silent). It stops no build; whether it stops a publish is the publish step\'s own check, which I did not run. MEASURED (red-green/Y-play-0-build.txt).' % (MAIN0[:9], b0['when']))
P.append('- On the merged head (%s): rc 0; 697 files, 354,428,730 bytes; the same one warning; the words of the end stand in the page\'s script of the site. MEASURED (Y-play-5-build.txt, grep).' % b5['when'])
P.append('')
P.append('## NOT RUN')
P.append('')
P.append('Any page run, page test or emulator; the whole npm test; the five; determinism; a publish or its check; any draw, picture or look; any paid call.')
t = '\n'.join(P) + '\n'
assert '@' not in t and all(ord(c) < 128 for c in t)
assert not re.search(r'\b(game|level|player)s?\b', t, re.I)
open('wt-report/play-through.md', 'w').write(t)
print(len(t.split('\n')) - 1, 'lines;', ownline)
