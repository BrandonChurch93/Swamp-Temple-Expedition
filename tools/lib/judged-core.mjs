// The judged list (kit/08-BUILD-ORDER.md, Phase 2, step 8; kit/07-QUALITY-BAR.md, Judged views): what is
// judged, at which tier and size and beside which picture, worked out from `views`, `units`, `keys`,
// `formats`, `quality` and `export` of the config and from nothing else. Plain functions on data.

/** What the list reads of `tools.judged`. Throws and names what is missing. */
export function judgedSettings(config) {
  const j = config?.tools?.judged ?? {};
  const wrong = [];
  for (const key of ['file', 'progress', 'heading', 'stillTier', 'clipFormat', 'pictureCritic']) if (typeof j[key] !== 'string' || !j[key]) wrong.push(`tools.judged.${key}`);
  for (const key of ['working', 'record']) if (typeof j.clipTiers?.[key] !== 'string') wrong.push(`tools.judged.clipTiers.${key}`);
  for (const tier of [j.stillTier, j.clipTiers?.working, j.clipTiers?.record]) if (typeof tier === 'string' && !config?.tiers?.[tier]) wrong.push(`tiers.${tier}`);
  if (typeof j.clipFormat === 'string' && !config?.formats?.[j.clipFormat]) wrong.push(`formats.${j.clipFormat}`);
  if (typeof config?.quality?.clipSeconds !== 'number') wrong.push('quality.clipSeconds');
  if (wrong.length) throw new Error(`config/showcase.json does not hold ${wrong.join(', ')}`);
  return j;
}

/** A key of the config named by its path ("formats.sceneStill"), or the value itself when it is no path. */
function named(config, value) {
  if (typeof value !== 'string' || !/^[a-zA-Z]+(\.[a-zA-Z0-9]+)+$/.test(value)) return { value, from: null };
  const got = value.split('.').reduce((o, k) => o?.[k], config);
  return got === undefined ? { value, from: null } : { value: got, from: value };
}
const sizeText = (size) => (size ? `${size.width}x${size.height}` : null);

/**
 * The judged list. `sizeOf(keyId)` gives { width, height } read from that picture's own file, or null where
 * the file cannot be read. Returns { stills, clips, films, faults }: every view of `views` stands in exactly
 * one of stills and films, and every unit of `units` has one clip.
 */
export function judgedList(config, sizeOf = () => null) {
  const settings = judgedSettings(config);
  const faults = [];
  const units = config.units ?? {};
  const views = Object.entries(config.views ?? {});
  const none = (v) => v.beside === undefined || String(v.beside).toLowerCase() === 'none';
  const ofUnit = (unit) => views.filter(([, v]) => v.unit === unit);
  const stills = []; const films = [];
  for (const [id, view] of views) {
    if (!units[view.unit]) {
      // A view of no unit is the whole piece: its tier and its size are the view's own.
      const format = named(config, view.format);
      if (!config.tiers?.[view.tier]) faults.push(`views.${id}: its tier, ${JSON.stringify(view.tier)}, is no tier of tiers`);
      if (!format.from) faults.push(`views.${id}: its format, ${JSON.stringify(view.format)}, names no key of the config`);
      films.push({ view: id, of: view.unit, camera: view.camera, tier: view.tier, size: sizeText(format.value), sizeFrom: format.from, fps: format.value?.fps ?? null });
      continue;
    }
    const siblings = ofUnit(view.unit);
    const hasPicture = siblings.some(([, v]) => !none(v));
    const walkers = hasPicture && none(view);
    const low = !none(view) && siblings.some(([, v]) => none(v));
    const row = { view: id, unit: view.unit, camera: view.camera, tier: view.tier ?? settings.stillTier };
    if (row.tier !== settings.stillTier) faults.push(`views.${id}: a judged still is made at the ${settings.stillTier} tier; the view names ${row.tier}`);
    if (none(view)) {
      const format = named(config, view.format); const fov = named(config, view.fovDegrees);
      if (!format.from) faults.push(`views.${id}: stands beside no picture and its format, ${JSON.stringify(view.format)}, names no key of the config`);
      if (typeof fov.value !== 'number') faults.push(`views.${id}: stands beside no picture and names no width of view`);
      if (!Array.isArray(view.lookTargets) || view.lookTargets.length === 0) faults.push(`views.${id}: stands beside no picture and names no look targets`);
      Object.assign(row, { beside: null, picture: null, size: sizeText(format.value), sizeFrom: format.from, fovDegrees: fov.value, fovFrom: fov.from, lookTargets: view.lookTargets ?? [] });
    } else {
      const key = config.keys?.[view.beside];
      if (!key) faults.push(`views.${id}: beside names ${JSON.stringify(view.beside)}, which is no key of keys`);
      else if (!units[view.unit].keys?.includes(view.beside)) faults.push(`views.${id}: ${view.beside} is no picture of the unit ${view.unit} (units.${view.unit}.keys)`);
      const size = key ? sizeOf(view.beside) : null;
      if (key && !size) faults.push(`views.${id}: the size of ${view.beside} could not be read from its file (${key.file})`);
      Object.assign(row, { beside: view.beside, picture: key?.file ?? null, size: sizeText(size), sizeFrom: key ? `the file of ${view.beside}` : null, fovDegrees: null, fovFrom: `the camera of ${view.beside} in ${config.world?.layout?.path}`, lookTargets: [] });
    }
    row.kind = walkers ? "the walker's still of a low view" : low ? 'the test still of a low view' : 'a still';
    row.judgedBy = walkers ? `every critic but ${settings.pictureCritic}` : low ? `${settings.pictureCritic} only` : 'every critic';
    stills.push(row);
  }
  const clips = [];
  for (const [unit, body] of Object.entries(units)) {
    const mine = ofUnit(unit);
    if (mine.length === 0) faults.push(`units.${unit}: no view of views is of this unit`);
    const besides = mine.filter(([, v]) => !none(v)).map(([, v]) => v.beside);
    const further = (body.keys ?? []).filter((key) => !besides.includes(key));
    const size = config.formats[settings.clipFormat];
    clips.push({
      unit, name: body.name, seconds: config.quality.clipSeconds, size: sizeText(size), fps: size.fps ?? null,
      tiers: settings.clipTiers,
      // The unit's other pictures: read by the picture critic through a compare still where the unit has a view at a picture's camera, as look targets where it has none.
      further, furtherAs: besides.length ? 'compare still' : 'look target',
    });
  }
  return { stills, clips, films, faults };
}

/** The list as the text that stands under the heading `tools.judged.heading` of the progress file. */
export function judgedText(config, list) {
  const s = judgedSettings(config);
  const out = [];
  out.push(`Written from \`views\` of \`config/showcase.json\` by \`npm run judged\`; the rules are those of \`kit/07-QUALITY-BAR.md\`, Judged views. ${list.stills.length} stills, ${list.clips.length} clips and ${list.films.length} view of the whole piece.`);
  out.push('');
  out.push('Stills:');
  for (const r of list.stills) {
    const beside = r.beside ? `beside \`${r.beside}\`` : `beside no picture; look targets ${r.lookTargets.map((k) => `\`${k}\``).join(', ')}`;
    const fov = r.fovDegrees !== null ? `${r.fovDegrees} degrees wide (\`${r.fovFrom}\`)` : `as wide as ${r.fovFrom}`;
    out.push(`- \`${r.view}\` (unit \`${r.unit}\`): ${r.kind}, ${beside}; ${r.tier} tier, ${r.size ?? 'size not read'} (${r.sizeFrom?.includes('.') && !r.sizeFrom.includes(' ') ? `\`${r.sizeFrom}\`` : r.sizeFrom}), ${fov}; judged by ${r.judgedBy}.`);
  }
  out.push('');
  out.push(`Clips, each \`quality.clipSeconds\` long along the performer's path, at \`formats.${s.clipFormat}\`, at the ${s.clipTiers.working} tier in working rounds and at the ${s.clipTiers.record} tier for the record round and at a review stop:`);
  for (const c of list.clips) {
    const more = c.further.length ? `; ${c.further.map((k) => `\`${k}\``).join(', ')} ${c.furtherAs === 'compare still' ? `read by ${s.pictureCritic} by ${c.further.length > 1 ? 'compare stills' : 'its compare still'}` : `${c.further.length > 1 ? 'are look targets' : 'is a look target'}`}` : '';
    out.push(`- \`${c.unit}\`: ${c.seconds} s, ${c.size} at ${c.fps}${more}.`);
  }
  out.push('');
  out.push('The whole piece:');
  for (const f of list.films) out.push(`- \`${f.view}\` (${f.of}): ${f.tier} tier, ${f.size} at ${f.fps} (\`${f.sizeFrom}\`).`);
  out.push('');
  out.push('No unit is passed on a still alone.');
  return `${out.join('\n')}\n`;
}

/** The text that stands under a heading of a progress file, to the next heading of the same depth. Null when the heading is not there. */
export function blockUnder(progress, heading) {
  const lines = progress.split('\n');
  const at = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (at < 0) return null;
  let end = lines.findIndex((l, i) => i > at && /^## /.test(l));
  if (end < 0) end = lines.length;
  return lines.slice(at + 1, end).join('\n').trim();
}

/** Whether the progress file holds the list as the config gives it. Returns { ok, text }. */
export function judgedCheck(config, list, progress) {
  const s = judgedSettings(config);
  if (list.faults.length) return { ok: false, text: `the list cannot be written: ${list.faults.join('; ')}` };
  const block = blockUnder(progress, s.heading);
  if (block === null) return { ok: false, text: `${s.progress} holds no heading "## ${s.heading}"` };
  if (block === '' || /^none\b/i.test(block)) return { ok: false, text: `${s.progress}, ${s.heading}: nothing is written under it yet; npm run judged writes the list to ${s.file}` };
  const want = judgedText(config, list).trim();
  if (block !== want) {
    const a = block.split('\n'); const b = want.split('\n');
    const at = b.findIndex((line, i) => line !== a[i]);
    return { ok: false, text: `${s.progress}, ${s.heading}: differs from what views gives, first at its line ${at + 1}: ${at < 0 || a[at] === undefined ? 'a line is missing or left over' : JSON.stringify(a[at].slice(0, 120))}; npm run judged writes the list to ${s.file}` };
  }
  return { ok: true, text: `${s.progress}, ${s.heading}: the list as views gives it, ${list.stills.length} stills, ${list.clips.length} clips, ${list.films.length} view of the whole piece` };
}
