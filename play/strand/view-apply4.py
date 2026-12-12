#!/usr/bin/env python3
"""The run part back in the strand's case, with the view measured in the case itself, per trunk, from the scene.
Run from ste-pairs on agent/scenes-near-strand-view (made at f266cbd41). Exact replacements; each must be found once."""
p = 'src/scenes/crossing/models.test.ts'
s = open(p).read()
def swap(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80])
    s = s.replace(a, b)

# 1. the comment
a0 = "sheet's middle level run is 6 texels, over the order's 4. THE RUN IS NOT ASKED HERE NOW."
i = s.index(a0); j = s.index("    // What stays: an own sheet"); k = s.index("\n", s.index("(a texel's colour stops at 255).", j)) + 1
new = """sheet's middle level run is 6 texels, over the order's 4. THE RUN IS ASKED IN THE PICTURE'S UNIT, THROUGH A VIEW MEASURED HERE. The lead's
    // words: "The number comes from S03 alone, measured by code, middle and spread written in the line; never from the take's own reading" and "the view must
    // be measured, not chosen." THE NUMBER: STRAND_RUN_PX = 2, the middle level run of S03's moss, MEASURED by code in its box 1820, 10, 2180, 290 where the
    // moss hangs before bright fog (quarter 1, middle 2, three quarters 6, ninth of ten 16 px; share 0.248; 4,037 runs). Set once.
    // THE VIEW, per trunk, by code from the scene (`viewOf`): every triangle of the file's hung moss, as it stands in the .glb, is laid into the picture of
    // the unit's judged view by the camera world/layout.json gives for it (S03 for the crossing's trunks, S01 for the landing's; 2,720 by 1,530), and for each
    // it is reckoned how many texels of the sheet one pixel covers ACROSS (one level step of a pixel) and DOWN. The trunk's view is the middle of each, every
    // triangle weighted by the pixels it covers, in whole texels. MEASURED Dec 12, 2026: 6 to 12 across and 2 to 6 down (not the 4 by 4 I had picked before;
    // that is gone). NOT in it: what hides what (no depth is drawn), and the look's own sampling. A trunk with no moss in its picture has no view and is asked
    // no run; the case's line names it.
    // THE READING: the sheet's alpha averaged over that many texels across and down and cut at the look's cut is the strand as that view's pixels hold it;
    // the middle of its level runs, in pixels, is at most STRAND_RUN_PX. MEASURED through every trunk's view: the folder's sheet 3 or 4 px, take 180's 1 or 2,
    // take 181's 2 (at the number's edge). A model of the picture, not a draw of it: the unmarked reading of the stills still decides.
    // What stays beside it: an own sheet, the folder's size, strand only where the folder's has it, and STRAND_LIGHTER. Told plainly: 1.5 is the order's "colour times
    // 1.6" (n4485) less a margin of mine, not a number of S03; the made sheets of takes 180 and 181 both measure 1.59 (a texel's colour stops at 255).
"""
s = s[:i] + new + s[k:]

# 2. the constants and the files
swap("    const STRAND_LIGHTER = 1.5; const MOSS = 'hanging-moss';\n", "    const STRAND_LIGHTER = 1.5; const STRAND_RUN_PX = 2; const MOSS = 'hanging-moss';\n")
swap("    expect(files.length).toBe(13);\n", "    expect(files.length).toBe(13);\n    const landingFiles = new Set(json<ModelTable>(landing.build.models).parts.map((part) => part.file));\n")

# 3. the sheet keeps its alpha, and is read through a view
swap("    type Strand = { width: number; height: number; is: Uint8Array; light: number; run: number };\n", "    type Strand = { width: number; height: number; is: Uint8Array; alpha: Uint8Array; light: number; run: number };\n")
swap("      const is = new Uint8Array(png.width * png.height); const lights", "      const is = new Uint8Array(png.width * png.height); const alpha = new Uint8Array(png.width * png.height); const lights")
swap("          const at = (y * png.width + x) * 4;\n          if (x < png.width && png.data[at + 3] >= cut) {", "          const at = (y * png.width + x) * 4;\n          if (x < png.width) alpha[y * png.width + x] = png.data[at + 3];\n          if (x < png.width && png.data[at + 3] >= cut) {")
swap("      // `run`, the middle level run in texels of the sheet, is measured and told in a fault's line; it is not asked (see above).\n      const got = { width: png.width, height: png.height, is, light: middle(lights, texels), run: middle(runs, count) };\n", "      // `run`, the middle level run in texels of the sheet itself, is measured and told in a fault's line; what is asked is the run through a view (`seen`).\n      const got = { width: png.width, height: png.height, is, alpha, light: middle(lights, texels), run: middle(runs, count) };\n")
a = "    const faults = (of: FolderTable): string[] => {\n"
helpers = """    /** The middle level run, in pixels, of a sheet's strand where one pixel covers `across` by `down` texels of it: the alpha averaged over each such block and cut at the look's cut. */
    const seenRuns = new Map<string, number>();
    const seen = (name: string, across: number, down: number): number => {
      const key = `${name} ${across} ${down}`; const had = seenRuns.get(key); if (had !== undefined) return had;
      const sheet = strandOf(name); const wide = Math.floor(sheet.width / across); const high = Math.floor(sheet.height / down);
      const runs = new Uint32Array(wide + 1); let count = 0;
      for (let y = 0; y < high; y += 1) {
        let run = 0;
        for (let x = 0; x <= wide; x += 1) {
          let sum = 0;
          if (x < wide) for (let dy = 0; dy < down; dy += 1) for (let dx = 0; dx < across; dx += 1) sum += sheet.alpha[(y * down + dy) * sheet.width + x * across + dx];
          if (x < wide && sum >= cut * across * down) run += 1;
          else if (run > 0) { runs[run] += 1; count += 1; run = 0; }
        }
      }
      let got = 0; for (let i = 0, met = 0; i < runs.length; i += 1) { met += runs[i]; if (met * 2 >= count) { got = i; break; } }
      seenRuns.set(key, got); return got;
    };
    /**
     * The view of a trunk's hung moss, measured from the scene: how many texels of its sheet (of `size` texels a side each way) one pixel of the
     * unit's judged picture covers across and down, the middle over the moss's triangles weighted by the pixels each covers. Null where none lies
     * whole before the camera with its middle in the picture.
     */
    type View = { picture: string; across: number; down: number; triangles: number };
    const views = new Map<string, View | null>();
    const viewOf = (file: string, size: { width: number; height: number }): View | null => {
      const had = views.get(file); if (had !== undefined) return had;
      const area = areaOf(sources, landingFiles.has(file) ? 'landing' : UNIT) as unknown as { cameras?: { scene: string; picture_size: number[]; p: number[]; look_at: number[]; vfov_deg: number }[] };
      const cam = area.cameras?.[0]; if (!cam) throw new Error(`world/layout.json has no camera for the unit of ${file}`);
      const [W, H] = cam.picture_size; const f = H / 2 / Math.tan((cam.vfov_deg * Math.PI) / 360);
      const sub = (a: number[], b: number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const unit = (a: number[]): number[] => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
      const ahead = unit(sub(cam.look_at, cam.p)); const right = unit(cross(ahead, [0, 1, 0])); const up = cross(right, ahead);
      const glb = readGlb(resolve(ROOT, modelsFolder(tablePath), file));
      // The files of this folder stand at their places with no pose (the table's `frame`); a node that has one would be laid wrongly here.
      for (const node of glb.json.nodes ?? []) if (node.translation || node.rotation || node.scale) throw new Error(`${file}: a node has a pose; the view is measured from points as they stand in the file`);
      const got: { across: number; down: number; pixels: number }[] = [];
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        if ((glb.json.materials ?? [])[prim.material ?? -1]?.name !== MOSS || prim.indices === undefined) continue;
        const at = (which: number): { from: number; stride: number; count: number } => { const acc = glb.json.accessors[which]; const view = glb.json.bufferViews[acc.bufferView]; return { from: (view.byteOffset ?? 0) + (acc.byteOffset ?? 0), stride: view.byteStride ?? 0, count: acc.count }; };
        const places = at(prim.attributes.POSITION); const sheetPlaces = at(prim.attributes.TEXCOORD_0); const order = at(prim.indices);
        const kind = glb.json.accessors[prim.indices].componentType;
        if (glb.json.accessors[prim.attributes.TEXCOORD_0].componentType !== 5126) throw new Error(`${file}: the sheet places of the hung moss are no floats`);
        const index = (i: number): number => (kind === 5125 ? glb.bin.readUInt32LE(order.from + i * 4) : kind === 5123 ? glb.bin.readUInt16LE(order.from + i * 2) : glb.bin.readUInt8(order.from + i));
        for (let t = 0; t + 2 < order.count; t += 3) {
          const px: number[][] = []; const tx: number[][] = []; let before = true;
          for (const corner of [index(t), index(t + 1), index(t + 2)]) {
            const o = places.from + corner * (places.stride || 12); const u = sheetPlaces.from + corner * (sheetPlaces.stride || 8);
            const rel = sub([glb.bin.readFloatLE(o), glb.bin.readFloatLE(o + 4), glb.bin.readFloatLE(o + 8)], cam.p);
            const deep = dot(rel, ahead); if (deep <= 0.05) { before = false; break; }
            px.push([W / 2 + (f * dot(rel, right)) / deep, H / 2 - (f * dot(rel, up)) / deep]);
            tx.push([glb.bin.readFloatLE(u) * size.width, glb.bin.readFloatLE(u + 4) * size.height]);
          }
          if (!before) continue;
          const mx = (px[0][0] + px[1][0] + px[2][0]) / 3; const my = (px[0][1] + px[1][1] + px[2][1]) / 3;
          if (mx < 0 || mx >= W || my < 0 || my >= H) continue;
          // Pixel edges e1, e2 and texel edges t1, t2 of the triangle: the texels of one pixel's step across are |J (1, 0)|, down |J (0, 1)|, J = T E^-1.
          const e1 = [px[1][0] - px[0][0], px[1][1] - px[0][1]]; const e2 = [px[2][0] - px[0][0], px[2][1] - px[0][1]];
          const t1 = [tx[1][0] - tx[0][0], tx[1][1] - tx[0][1]]; const t2 = [tx[2][0] - tx[0][0], tx[2][1] - tx[0][1]];
          const det = e1[0] * e2[1] - e2[0] * e1[1]; if (Math.abs(det) < 1e-9) continue;
          const j00 = (t1[0] * e2[1] - t2[0] * e1[1]) / det; const j10 = (t1[1] * e2[1] - t2[1] * e1[1]) / det;
          const j01 = (t2[0] * e1[0] - t1[0] * e2[0]) / det; const j11 = (t2[1] * e1[0] - t1[1] * e2[0]) / det;
          got.push({ across: Math.hypot(j00, j10), down: Math.hypot(j01, j11), pixels: Math.abs(det) / 2 });
        }
      }
      const whole = got.reduce((sum, each) => sum + each.pixels, 0);
      const middleOf = (key: 'across' | 'down'): number => { const sorted = [...got].sort((a, b) => a[key] - b[key]); let met = 0; for (const each of sorted) { met += each.pixels; if (met * 2 >= whole) return each[key]; } return 0; };
      const view = got.length === 0 ? null : { picture: cam.scene, across: Math.max(1, Math.round(middleOf('across'))), down: Math.max(1, Math.round(middleOf('down'))), triangles: got.length };
      views.set(file, view); return view;
    };
"""
swap(a, helpers + a)

# 4. the fault line
a = "        if (sheet.light < STRAND_LIGHTER * first.light) out.push(`${file}: the strand of ${own.colour} is ${(sheet.light / first.light).toFixed(2)} times as light as the folder's (its middle level run: ${sheet.run} texels)`);\n"
b = a + """        const view = viewOf(file, sheet);
        if (view !== null && seen(own.colour, view.across, view.down) > STRAND_RUN_PX) out.push(`${file}: the strand of ${own.colour} runs ${seen(own.colour, view.across, view.down)} px across at the middle where a pixel of the picture of ${view.picture} covers ${view.across} by ${view.down} texels of it; S03's moss runs ${STRAND_RUN_PX}`);
"""
swap(a, b)

# 5. the green line, the views told, the broken copies
a = "    expect(faults(folder)).toEqual([]);\n"
b = a + """    // The views as measured, told in the case's own line: per trunk the texels a pixel covers and the run the file's sheet reads through it.
    const first = strandOf(folder.maps[MOSS].colour as string);
    const told = files.map((file) => { const view = viewOf(file, first); const own = sheetsOf(folder, MOSS, file); return view === null || !own?.colour ? `${file}: no moss in its picture, no run asked` : `${file}: ${view.across} by ${view.down} texels a pixel of ${view.picture} (${view.triangles} triangles), run ${seen(own.colour, view.across, view.down)} px`; });
    console.log(`the hung moss through each trunk's measured view (S03's middle run: ${STRAND_RUN_PX} px):\\n${told.join('\\n')}`);
    const viewed = files.filter((file) => viewOf(file, first) !== null);
    expect(viewed.some((file) => landingFiles.has(file)) && viewed.some((file) => !landingFiles.has(file)), 'a trunk of each unit has moss in its picture').toBe(true);
"""
swap(a, b)
swap("    expect(faults(lost).length).toBe(1);\n", "    expect(faults(lost).length).toBe(viewed.includes(files[0]) ? 2 : 1);\n")
swap("    expect(faults(same).length).toBe(files.length);\n", "    // Every file wears the folder's sheet again: each is too dark, and each that has a view runs too wide through it.\n    expect(faults(same).length).toBe(files.length + viewed.length);\n")
# the title
swap("of lighter strands than the folder\\'s, and a copy that wears the folder\\'s sheet is found', () => {", "of lighter strands than the folder\\'s that run no wider than S03\\'s moss through each trunk\\'s measured view, and a copy that wears the folder\\'s sheet is found', () => {")
open(p, 'w').write(s)
print('applied')
