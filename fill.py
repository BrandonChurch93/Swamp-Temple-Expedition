import sys
t, free = sys.argv[1], sys.argv[2]
s = open('report.work.md').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a))
    s = s.replace(a, b)
rep('@TIME@', t + ' MT, Dec 6, 2026')
rep('@HEAD@', '80e7c8b9749da18f67115321cff6fe6c5e5b53e8')
rep('@HEADLINE@', 'pushed 12:45 AM MT, Dec 6; `main` `2b734d85` is in it; no four on it: own tests 238 pass, tsc 0, MEASURED')
rep('@FOUR@', 'GREEN on `95d1f170eada68965f2c55fc7b919c5a9d8fd1a3` by my four, run alone, 11:59:18 PM MT, Dec 5, to 12:31:51 AM MT, Dec 6: tsc 0, build 0, determinism 0, npm test 0: 201 files, 2240 passed, 1 expected fail, 2 skipped (MEASURED). The head above is two commits of mine and two merges of `main` (progress text only) over it and has had no four.')
rep('@BATCH@', '`95d1f170eada68965f2c55fc7b919c5a9d8fd1a3`, together with the far builder\'s take 13 of the torrents (`agent/scenes-far` `b2618a04` or newer) and the near builder\'s log run (`agent/scenes-near-logrun` `8755220f` or newer); see ask 3.')
rep('@PEERS@', '; the tools builder and the walk builder at 12:32 AM MT, Dec 6 (the green head and what it wants beside it)')
rep('Data read, no answer sent: the hands builder 10:54 PM MT.', 'Data read, no answer sent: the hands builder 10:54 PM MT; the walk builder 12:05 AM MT, Dec 6 (point 9).')
rep('@PUSHES@', '; 12:40 and 12:45 AM MT, Dec 6. Between 11:59 PM and 12:40 AM no push went out: the four ran alone until 12:31 AM (nothing beside it), and the work written beside it held a red case of my own until its row stood')
rep('@DISK@', '2453 MB free at the four\'s end (MEASURED); the out folder of the four\'s own tree cleared (the four make it again); 3763 MB after; ' + free + ' MB at this report.')
rep('MY WORST PLACE BY NAME: the heart\'s court (view `heart.test` beside S12): its light is flat and grey-green, with no warm rays and no haze from the upper right, where S12 has gold rays cut by the tree\'s crown.',
    'MY WORST PLACE BY NAME: the heart\'s court (view `heart.test` beside S12). Its light was flat and grey-green with no rays. Since 12:45 AM MT a row of gaps cuts the crown\'s light into warm rays in haze (point 8), but they stand as two or three broad, hard-rimmed bars over the trunk at the left, where S12 has many thin soft rays fanned over the whole court, carved rings on the walls and a mossed fluted pier.')
rep('6. MEASURED: own tests 237 pass, tsc clean on the head. Each new case fails on a broken copy of what it guards, shown once each: `run35` (23 copies), `run36` (32), `run37` (30).',
    '6. MEASURED: own tests 238 pass, tsc clean on the head. Each new case fails on a broken copy of what it guards, shown once each: `run35` (23 copies), `run36` (32), `run37` (30), `run38` (21), `run39` (8; one copy first passed, a line was added, then it failed).')
rep('\n\n## What comes next',
    '\n8. The heart\'s court beside S12 (`80e7c8b9`): `inside.shaftSplitByFire` now also takes a row for a light that comes through no opening of the layout when its room stands open to the sky (`inside.openSkyByArea`); in any other room such a row is refused as before. `src/world/inside.ts` lays the gaps across the light\'s own way and refuses a row that runs along the light itself; `src/world/air.ts` counts the gaps in the mist, on the card and in the specks. Row for \'Open sky over the heart\': a gap of 0.13 m every 0.5 m, rim 0.1 m; its mist 9 times; its tint from [1.6,1.55,1.2] to [2.2,1.9,1.2]. MEASURED at `heart.test`, of 255, frame and trunk: rough tier with the row 79.2 and 96.5; film tier before 71.1 and 76.2; S12\'s frame 87.4. SEEN beside S12, unmarked: warm rays slant down over the trunk through haze. @FILM5@\n9. The walk builder\'s data of 12:05 AM MT, Dec 6 (view `flooded.test` beside S09: a pale flat quad at the foot of the doorway; cause READ by it from my code, STATED): mine. `src/world/pool.ts` now gives the room\'s water also to a sheet at the room\'s own water height that reaches into the room\'s plan (`sheetReachesPlan`; `2d552f05`). Tests pass; NOT yet seen in a still: UNKNOWN whether the quad is gone.\n\n## What comes next', )
rep('1. The heart\'s court beside S12: rays through gaps in the crown (a row of `inside.shaftSplitByFire` for the open sky over the heart) and their haze.',
    '1. The heart\'s court beside S12: the rays thinner, softer and more of them, over the whole court and not the trunk alone; a film still and a trio. Then the doorway\'s foot at `flooded.test` beside S09 in a still (point 9).')
rep('Carried: `water.roomMurkColour`', 'Widened in this report: `inside.shaftSplitByFire` takes a row for the light of a room under the open sky too (point 8). Carried: `water.roomMurkColour`')
rep('- Lines of my own tests restated in this stretch: ',
    '- Lines of my own tests restated in this stretch: in `tests/world/air.test.ts`, the cone\'s reach handed to the mist (from -1 and -1 to -1 and the length to the light\'s place); in `tests/world/inside.test.ts`, two lines that held every light in no opening to be a plain round cone (now: save where a row of gaps cuts it) and the words of the refusal; in `tests/world/open-sky.test.ts`, the look with no open room drops that room\'s row of gaps too; in `tests/world/pool.test.ts`, my line that a sheet over a part of the room\'s plan is never the room\'s (now: it is, at the room\'s very water height; at another height it is not). Also ')
rep(' Each reread: lines 1 to 62',
    ' Slip 87: after a cut at about 12:33 AM MT, Dec 6, one step came before the reread (a rough trial of the heart\'s rays started and measured). Slip 88: the new row\'s notes carried a time written from my head, a minute off the clock; set from the clock before the push. Each reread: lines 1 to 62')
open('report.next.md', 'w').write(s)
print(len(s.splitlines()), s.count('@'))
