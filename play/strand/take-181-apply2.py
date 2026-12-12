# Take 181, the case's number by the lead's terms (n4555): from S03 alone, set once. Run from ste-pairs, once.
p = 'src/scenes/crossing/models.test.ts'; s = open(p, encoding='utf8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a)); s = s.replace(a, b)
i = s.index("    // Take 181 (the deputy's note n4540, Dec 12, 2026, 8:11 AM MT:"); j = s.index("    const STRAND_LIGHTER = 1.5;")
new = (
"    // Take 181 (the deputy's notes n4540 and n4555, Dec 12, 2026; the lead's terms: \"The number comes from S03 alone, measured by code, middle and spread\n"
"    // written in the line; never from the take's own reading; set once, not moved for this take. If take 181 fails it, it does not land on that case.\").\n"
"    // The run is now asked in the picture's unit, not in texels of the sheet: the sheet's alpha is averaged over STRAND_FAR_TEXELS by STRAND_FAR_TEXELS texels\n"
"    // and cut at the look's cut (what the cut-out keeps when the card is seen small), and the middle of the level runs of what is left is at most\n"
"    // STRAND_RUN_PX. STRAND_RUN_PX = 2 is S03 alone, MEASURED by code (strand_measure.py, Dec 12, 5:24 AM MT, box 1820, 10, 2180, 290 of the 2,720 px\n"
"    // picture, its moss before bright fog, 4,037 level runs): middle 2 px; spread: quarter 1, three quarters 6, ninth of ten 16; in three other boxes of\n"
"    // S03, which hold trunk and dark leaf beside the moss, the middle is 3, 4 and 4. STRAND_FAR_TEXELS = 4 is from the files BEFORE the take alone: of 1, 2,\n"
"    // 4 and 8 it is the one at which the folder's sheet gives the level runs its stills of crossing.test measured (4 and 11 px). It is a model, not a draw.\n"
"    // Neither number is a reading of take 181. MEASURED after they were set: the folder's sheet 4 px (red), take 180's sheet 1, take 181's sheet 2.\n")
s = s[:i] + new + s[j:]
rep("its strand's middle light is at least STRAND_LIGHTER times the folder's, and the middle of its level runs of strand is at most\n    // STRAND_RUN_TEXELS. MEASURED:",
    "its strand's middle light is at least STRAND_LIGHTER times the folder's, and (take 180; changed in take 181, below) the middle of its level runs of strand\n    // was at most 4 texels. MEASURED:")
rep("const STRAND_LIGHTER = 1.5; const STRAND_RUN_TEXELS = 6; const MOSS", "const STRAND_LIGHTER = 1.5; const STRAND_RUN_PX = 2; const STRAND_FAR_TEXELS = 4; const MOSS")
rep("type Strand = { width: number; height: number; is: Uint8Array; light: number; run: number };", "type Strand = { width: number; height: number; is: Uint8Array; light: number; run: number; far: number };")
rep("      const got = { width: png.width, height: png.height, is, light: middle(lights, texels), run: middle(runs, count) };\n",
"      // Seen small: k by k texels averaged, cut at the look's cut, the level runs of what is left.\n"
"      const k = STRAND_FAR_TEXELS; const wide = Math.floor(png.width / k); const high = Math.floor(png.height / k); const farRuns = new Uint32Array(wide + 1); let farCount = 0;\n"
"      for (let y = 0; y < high; y += 1) {\n"
"        let run = 0;\n"
"        for (let x = 0; x <= wide; x += 1) {\n"
"          let sum = 0;\n"
"          if (x < wide) for (let v = 0; v < k; v += 1) for (let u = 0; u < k; u += 1) sum += png.data[((y * k + v) * png.width + x * k + u) * 4 + 3];\n"
"          if (x < wide && sum >= cut * k * k) run += 1; else if (run > 0) { farRuns[run] += 1; farCount += 1; run = 0; }\n"
"        }\n"
"      }\n"
"      const got = { width: png.width, height: png.height, is, light: middle(lights, texels), run: middle(runs, count), far: middle(farRuns, farCount) };\n")
rep("        if (sheet.run > STRAND_RUN_TEXELS) out.push(`${file}: the strand of ${own.colour} runs ${sheet.run} texels across at the middle`);",
    "        if (sheet.far > STRAND_RUN_PX) out.push(`${file}: the strand of ${own.colour} runs ${sheet.far} px across at the middle when seen at the crossing's size (${sheet.run} texels of the sheet)`);")
open(p, 'w', encoding='utf8').write(s); print('applied 2')
