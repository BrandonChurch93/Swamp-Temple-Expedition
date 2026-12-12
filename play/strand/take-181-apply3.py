# Take 181, n4565 point 3: the 4 by 4 view was picked, not measured: the run part leaves the case. Run from ste-pairs, once.
p = 'src/scenes/crossing/models.test.ts'; s = open(p, encoding='utf8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a)); s = s.replace(a, b)
i = s.index("    // Take 181 (the deputy's notes n4540 and n4555, Dec 12, 2026;"); j = s.index("    const STRAND_LIGHTER = 1.5;")
new = (
"    // Take 181 (the deputy's notes n4540, n4555 and n4565, Dec 12, 2026): the row keeps five of every seven strand texels in wider threads, and the made\n"
"    // sheet's middle level run is 6 texels, over the order's 4. THE RUN IS NOT ASKED HERE NOW. The lead's words: \"The number comes from S03 alone, measured by\n"
"    // code, middle and spread written in the line; never from the take's own reading\" and \"the view must be measured, not chosen.\" S03 gives its run in\n"
"    // pixels of the picture (MEASURED by code in its moss box 1820, 10, 2180, 290: quarter 1, middle 2, three quarters 6 px); to ask that of a sheet the\n"
"    // case must know how many texels of each trunk's sheet a pixel of the judged view covers. I had PICKED 4 by 4 (of 1, 2, 4 and 8 the one that fitted the\n"
"    // stills before the take): picked, not measured from the scene, so it is out, and with it the run part. It comes back when the view is measured per\n"
"    // trunk by code from the scene, the threshold still 2 px from S03 alone. The state before the take, by that picked view: main's files 4 px.\n"
"    // What stays asks no number of the take: an own sheet, the folder's size, strand only where the folder's has it, and STRAND_LIGHTER, which is the\n"
"    // order's \"colour times 1.6\" less a margin and was set with the case, red, before any sheet was made.\n")
s = s[:i] + new + s[j:]
rep("its strand's middle light is at least STRAND_LIGHTER times the folder's, and (take 180; changed in take 181, below) the middle of its level runs of strand\n    // was at most 4 texels. MEASURED:",
    "its strand's middle light is at least STRAND_LIGHTER times the folder's, and (take 180 alone; not asked since take 181, below) the middle of its level runs of\n    // strand was at most 4 texels. MEASURED:")
rep("const STRAND_LIGHTER = 1.5; const STRAND_RUN_PX = 2; const STRAND_FAR_TEXELS = 4; const MOSS", "const STRAND_LIGHTER = 1.5; const MOSS")
rep("type Strand = { width: number; height: number; is: Uint8Array; light: number; run: number; far: number };", "type Strand = { width: number; height: number; is: Uint8Array; light: number; run: number };")
a = s.index("      // Seen small: k by k texels averaged, cut at the look's cut, the level runs of what is left.\n"); b = s.index("      const got = { width: png.width, height: png.height, is, light: middle(lights, texels), run: middle(runs, count), far: middle(farRuns, farCount) };\n")
s = s[:a] + "      // `run`, the middle level run in texels of the sheet, is measured and told in a fault's line; it is not asked (see above).\n" + s[b:]
rep("run: middle(runs, count), far: middle(farRuns, farCount) };", "run: middle(runs, count) };")
rep("        if (sheet.light < STRAND_LIGHTER * first.light) out.push(`${file}: the strand of ${own.colour} is ${(sheet.light / first.light).toFixed(2)} times as light as the folder's`);\n",
    "        if (sheet.light < STRAND_LIGHTER * first.light) out.push(`${file}: the strand of ${own.colour} is ${(sheet.light / first.light).toFixed(2)} times as light as the folder's (its middle level run: ${sheet.run} texels)`);\n")
k = s.index("        if (sheet.far > STRAND_RUN_PX) out.push("); l = s.index("\n", k); s = s[:k] + s[l + 1:]
rep("    expect(faults(lost).length).toBe(2);", "    expect(faults(lost).length).toBe(1);")
rep("    expect(faults(same).length).toBe(2 * files.length);", "    expect(faults(same).length).toBe(files.length);")
rep("in a sheet of its own, of lighter and thinner strands than the folder\\'s, and a copy that wears the folder\\'s sheet is found", "in a sheet of its own, of lighter strands than the folder\\'s, and a copy that wears the folder\\'s sheet is found")
open(p, 'w', encoding='utf8').write(s)
p = 'src/scenes/REPORT-near.md'; s = open(p, encoding='utf8').read()
a = s.index("The case's run number, by the lead's terms (n4555:"); b = s.index("\n", a)
s = s[:a] + ("The case's run part is OUT (n4565, the lead: \"the view must be measured, not chosen\"). S03's run is in pixels of the picture (its moss box 1820, 10, 2180, 290: quarter 1, middle 2, three quarters 6); "
 "to ask it of a sheet the case must know how many texels of each trunk's sheet a pixel of the judged view covers, and the 4 by 4 I had was picked (the one of 1, 2, 4, 8 that fitted the stills before the take), not measured from the scene. "
 "The run part comes back when that view is measured per trunk by code from the scene, the threshold still 2 px from S03 alone. State before the take, by the picked view: main's files 4 px. "
 "The case now asks: an own sheet for the 13 trunks, the folder's size, strand only where the folder's has it, at least 1.5 times as light (the order's 1.6 less a margin, set before any sheet was made); a copy that wears the folder's sheet is found. The unmarked reading decides the landing.") + s[b:]
open(p, 'w', encoding='utf8').write(s); print('applied 3')
