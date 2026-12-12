# Take 181's text edits on agent/scenes-near-strand (run from ste-pairs, once, after the trial's commit and main are merged in).  python3 apply.py "<clock>"
import sys
now = sys.argv[1]
def edit(path, pairs):
    s = open(path, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:60], s.count(a)); s = s.replace(a, b)
    open(path, 'w', encoding='utf8').write(s)
SHA = 'c79e27674365ea64bc0a7b825d29c9f7b54fe91d6c6b3ed5f5e3fa4e0284861a'
edit('src/scenes/crossing/models.test.ts', [
    ("    // pipeline/generated/boardwalk/thread_sheet.py) 1.59 and 4 texels.\n",
     "    // pipeline/generated/boardwalk/thread_sheet.py) 1.59 and 4 texels.\n"
     "    // Take 181 (the deputy's note n4540, Dec 12, 2026, 8:11 AM MT: \"trial 181 is the one\"; \"set STRAND_RUN_TEXELS to what S03 itself shows (you measured\n"
     "    // S03's level runs at 2 and 6)\"): from the crossing's camera take 180's threads were about one pixel wide and read as a haze, so the row keeps five of\n"
     "    // every seven strand texels in wider threads, and the made sheet measures 1.59 and 6 texels. The number was set before this case ever landed on main.\n"
     "    // Plainly: 6 is the three-quarter level run of S03's strand in pixels of the picture, and this case counts texels of the sheet; they are not one unit.\n"
     "    // Seen at the crossing's size (4 by 4 texels averaged and cut at the look's cut, which gives the folder's sheet the 4 and 11 px its stills measured)\n"
     "    // the made sheet's level runs are 2 and 4 against S03's 2 and 6, and the still of take 181 measured 2 and 4.\n"),
    ("const STRAND_LIGHTER = 1.5; const STRAND_RUN_TEXELS = 4;", "const STRAND_LIGHTER = 1.5; const STRAND_RUN_TEXELS = 6;"),
])
p = 'pipeline/generated/boardwalk/sheets.params.json'; s = open(p, encoding='utf8').read()
i = s.index(' "threadsNote": "'); j = s.index('\n', i); line = s[i:j]; assert line.rstrip().endswith('"'), line[-20:]
k = i + len(line.rstrip()) - 1
add = (" TAKE 181 (Dec 12, 2026; the deputy's note n4540 of 8:11 AM MT: 'trial 181 is the one'): runTo 4 to 5 and widePx 1.2 to 2.4. From the crossing's camera take 180's threads were about one pixel wide and read as a haze. "
       "MEASURED on film stills of crossing.test, in the same box, level runs of strand (middle and three quarters, px) and the moss's share of the box: before 4 and 11, 0.38; take 180 1 and 2, 0.058; take 181 2 and 4, 0.156; the picture S03 2 and 6, 0.25. "
       "On the sheet take 181 measures a middle level run of 6 texels and three quarters under 12 (take 180: 4 and 7), strand's share 0.193 (take 180: 0.157). The two numbers were chosen by code before the draw: the sheet's alpha averaged over 4 by 4 texels and cut at the look's cut gives the folder's sheet 4 and 11, as its stills measured, and this row 2 and 4.")
assert '"' not in add
s = s[:k] + add + s[k:]; open(p, 'w', encoding='utf8').write(s)
import json; json.load(open(p, encoding='utf8'))
edit('ASSETS.md', [
    ("every texel's colour 1.6 times as large, each hank combed into threads that keep four of every seven strand texels.",
     "every texel's colour 1.6 times as large, each hank combed into threads that keep four of every seven strand texels. "
     f"Take 181 ({now}, clock; the deputy's note n4540 of 8:11 AM MT, \"trial 181 is the one\"): the file is made again by the same script with the row's `runTo` 5 and `widePx` 2.4 "
     f"(five of every seven strand texels kept, in wider threads): sha256 `{SHA}`; 1,198,443 bytes; the size as before. The sum and the bytes named first in this row are take 180's and are no longer in the tree."),
])
edit('pipeline/generated/boardwalk/RECIPE.md', [
    ("- Two rules were tried on the sheet alone and not kept: each level run narrowed about its middle (level bars where a hank has holes) and each hank narrowed by a share of its own thickness (round holes).\n",
     "- Two rules were tried on the sheet alone and not kept: each level run narrowed about its middle (level bars where a hank has holes) and each hank narrowed by a share of its own thickness (round holes).\n"
     f"- Take 181 ({now}, clock; the deputy's note n4540): the row keeps five of every seven strand texels in threads 2.4 wide, because take 180's threads read as a haze from the crossing's camera. "
     f"MEASURED: middle level run of strand 7 to 6 texels, three quarters under 26 to 12, strand's share of the sheet 0.264 to 0.193; the colour as in take 180. "
     f"The figures and the sum of the bullets above are take 180's; take 181's file has sha256 `{SHA}` (two runs on this machine give these bytes).\n"),
])
edit('src/scenes/REPORT-near.md', [
    ("red on the wisps' head (the files wore the folder's sheet: 1.00 times as light, runs of 7 texels), green with the sheet and the rows.\n",
     "red on the wisps' head (the files wore the folder's sheet: 1.00 times as light, runs of 7 texels), green with the sheet and the rows.\n"
     f"- Take 181 ({now}, clock; the deputy's note n4540 of 8:11 AM MT: \"trial 181 is the one\"). Take 180's threads were about one pixel wide from the crossing's camera and read as a haze. "
     "The row `threads` now keeps five of every seven strand texels (`runTo` 5) in wider threads (`widePx` 2.4); the colour stays. "
     "MEASURED on film stills, unmarked, level runs of strand (middle and three quarters, px) and the moss's share of the box: crossing before 4 and 11, 0.38; take 180 1 and 2, 0.058; take 181 2 and 4, 0.156; S03 2 and 6, 0.25; "
     "landing before 6 and 17, 0.446; take 180 2 and 4, 0.264; take 181 3 and 6, 0.331. On the sheet: middle level run 6 texels, share 0.193. "
     "The case's own number `STRAND_RUN_TEXELS` is 6 (it was 4 for take 180): set before the case ever landed on main, at the deputy's word; the folder's sheet gives 7 and is red, the made sheet 6. It waits for the deputy's look.\n"),
])
print('applied')
