// Makes a unit's sheet again from its own sources (`npm run sheet -- --unit <unit>`; the lead's note n2100 of Dec 3, 2026, 9:48 PM MT, point 3).
// The sheet (`kit/05-ARCHITECTURE.md`, Folders) gathers what the kit says of one unit and adds nothing. Made again, every block it copies
// from the config and the layout is read from the tree and written in its place, in the form the sheet has it; every line it copies from a
// kit file is held to that file at its line number, and a line that no longer stands there is a fault by name: the kit's files are not
// rewritten, so such a line is never mended here. Nothing else of the sheet moves. A block the reader does not know is a fault too, so that
// no stale line stays by silence. Pure: the caller hands in the texts and gets the new text and what moved.
//
// Three forms beside the first ones (the lead's ruling of Dec 9, 2026, 2:58 PM MT, point E), each with the words of the kit that allow it:
// - A creature's block: `creatures.<id>` of the config without `build`, in the sheet of the unit that creature names as its `unit`.
//   `kit/05-ARCHITECTURE.md`, The config: "| `creatures` | Each creature: its unit, what it does, hits to fall, what it never does |";
//   Folders: "A unit that is a creature (`alligator`, `spider`) has its folder in `src/creatures/<id>/`.", and of a sheet: "It gathers
//   what the kit says of that one unit". `kit/00-README.md`, Working protocol, point 5, lists what a sheet holds and does not name this entry.
// - A unit whose `area` is a list of areas: `kit/02-SUBJECT.md`, The units, the row of `alligator`, Area: "1, 2, 2a, 9". Every area of the
//   list is demanded of the layout. `npm run world` reads the list the same way (`tools/lib/world-core.mjs`, unitAreaIds).
// - A unit whose `area` is `all`: `kit/02-SUBJECT.md`, The units, the row of `hands`, Area: "all". No one area is demanded of the layout.
// WHAT a sheet copies of the layout for such a unit, the kit does not say beyond "its area in `world/layout.json`" (`kit/00-README.md`,
// Working protocol, point 5). A part of an area under "Area <id>:", or single solids each with its area, is its writer's choice: no line
// of the kit allows it; it is read here on the lead's ruling alone (the lead, Dec 9, 2026, 3:56 PM MT: "yes as built, on two terms: the
// limit stands in the reader head; --check prints one line for each sheet that copies a part, held by a test."). Such a block is held to
// the layout in what it names: each key it holds is the area's, each named thing it holds is the area's thing of that name, whole; a key
// or a name the layout has not is a fault.
// THE LIMIT, said plainly: what such a block SHOULD name and does not (a solid laid later that carries the unit's name, a key left out)
// this reader cannot know and does not ask. A sheet that copies a part can be whole by this reader and still lack a thing of its unit:
// `--check` says so in one line for each such sheet (`partLine` in unit-sheet-run.mjs), and what is missing is its owner's to read.

/** A number as its file writes it (`1.0` stays `1.0`): the sheet copies numbers, it does not round them. */
export class Raw {
  constructor(text) { this.text = text; }
}

/** Reads JSON and keeps every number as the file writes it. Throws with the place where the text is no JSON. */
export function readRaw(text) {
  let i = 0;
  const fail = (what) => { throw new Error(`no JSON at character ${i}: ${what}`); };
  const space = () => { while (i < text.length && ' \t\n\r'.includes(text[i])) i += 1; };
  const string = () => {
    const from = i; i += 1;
    while (i < text.length && text[i] !== '"') i += text[i] === '\\' ? 2 : 1;
    if (i >= text.length) fail('a string that does not end');
    i += 1;
    return JSON.parse(text.slice(from, i));
  };
  const value = () => {
    space();
    const c = text[i];
    if (c === '{') {
      i += 1; const out = {}; space();
      if (text[i] === '}') { i += 1; return out; }
      for (;;) {
        space(); if (text[i] !== '"') fail('a key was expected');
        const key = string(); space(); if (text[i] !== ':') fail('":" was expected'); i += 1;
        out[key] = value(); space();
        if (text[i] === ',') { i += 1; continue; }
        if (text[i] === '}') { i += 1; return out; }
        fail('"," or "}" was expected');
      }
    }
    if (c === '[') {
      i += 1; const out = []; space();
      if (text[i] === ']') { i += 1; return out; }
      for (;;) {
        out.push(value()); space();
        if (text[i] === ',') { i += 1; continue; }
        if (text[i] === ']') { i += 1; return out; }
        fail('"," or "]" was expected');
      }
    }
    if (c === '"') return string();
    for (const [word, is] of [['true', true], ['false', false], ['null', null]]) if (text.startsWith(word, i)) { i += word.length; return is; }
    const number = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i, i + 40));
    if (!number) fail('a value was expected');
    i += number[0].length;
    return new Raw(number[0]);
  };
  const out = value(); space();
  if (i !== text.length) fail('text after the value');
  return out;
}

/** Writes a value on one line, a comma and a space between items and a colon and a space after a key, as the sheet has its lists. */
export function oneLine(v) {
  if (v instanceof Raw) return v.text;
  if (Array.isArray(v)) return `[${v.map(oneLine).join(', ')}]`;
  if (v && typeof v === 'object') return `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${oneLine(x)}`).join(', ')}}`;
  return JSON.stringify(v);
}

/** Writes a value over lines, two spaces a step, as the sheet has its objects. */
export function overLines(v, depth = 0) {
  const pad = '  '.repeat(depth + 1); const end = '  '.repeat(depth);
  if (v instanceof Raw) return v.text;
  if (Array.isArray(v)) return v.length === 0 ? '[]' : `[\n${v.map((x) => pad + overLines(x, depth + 1)).join(',\n')}\n${end}]`;
  if (v && typeof v === 'object') {
    const rows = Object.entries(v);
    return rows.length === 0 ? '{}' : `{\n${rows.map(([k, x]) => `${pad}${JSON.stringify(k)}: ${overLines(x, depth + 1)}`).join(',\n')}\n${end}}`;
  }
  return JSON.stringify(v);
}

/** Writes a value on one line with no space in it, as a sheet has the single solids of a unit whose area is `all`. */
export function tight(v) {
  if (v instanceof Raw) return v.text;
  if (Array.isArray(v)) return `[${v.map(tight).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}:${tight(x)}`).join(',')}}`;
  return JSON.stringify(v);
}

/** The area ids a unit of the config names: "2a" is one, "1, 2, 2a, 9" is four, `all` is every area of the layout (as `tools/lib/world-core.mjs`, unitAreaIds, reads them). */
export function unitAreas(own, lay) {
  const text = String(plain(own.area) ?? '').trim();
  if (text === 'all') return (lay.areas ?? []).map((a) => String(plain(a.id)));
  return text.split(',').map((s) => s.trim()).filter(Boolean);
}

/** The lists of an area that the sheet writes apart, one thing a line, in the sheet's order. */
export const AREA_LISTS = ['solids', 'openings', 'doors', 'path', 'fires', 'cameras', 'obstacles'];

const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const plain = (v) => (v instanceof Raw ? Number(v.text) : v);

/**
 * The sheet made again. `sheet` is the sheet as it stands; `config` and `layout` are the two files' texts; `paths` gives the two files' names
 * as the config has them; `readFile(path)` gives a kit file's text or null.
 * Returns `{ text, moved, faults, held, parts }` (`parts`: what the sheet copies in part, by its writer's choice; see THE LIMIT above): the new text, the blocks whose bytes moved, the faults by name (with any fault the text is not to
 * be written), and how many copied kit lines were held to their files.
 */
export function sheetAgain({ sheet, unit, config, layout, paths, readFile }) {
  const cfg = readRaw(config); const lay = readRaw(layout);
  const faults = []; const moved = []; const parts = []; let held = 0;
  const own = cfg.units?.[unit];
  if (!own) return { text: sheet, moved, faults: [`units has no unit \`${unit}\``], held, parts };
  // The unit's area: one area of the layout, a list of them, or `all`. One area is demanded as before; of a list, every one; of `all`, none.
  const areaOf = (id) => (lay.areas ?? []).find((a) => String(plain(a.id)) === id) ?? null;
  const all = String(plain(own.area) ?? '').trim() === 'all';
  const ids = unitAreas(own, lay);
  const many = all || ids.length > 1;
  const area = many ? null : areaOf(String(plain(own.area)));
  if (!many && !area) faults.push(`${paths.layout} has no area ${plain(own.area)}, the area of \`${unit}\``);
  if (many && !all) for (const id of ids) if (!areaOf(id)) faults.push(`${paths.layout} has no area ${id}, an area of \`${unit}\``);
  const rows = sheet.split('\n');
  const out = [];
  const C = esc(paths.config); const L = esc(paths.layout);
  const heldViews = new Set(); const heldKeys = new Set();

  // The fenced block that follows a label, after one empty line: [first row of the fence, the row after its end].
  const fenceAfter = (at) => {
    if (rows[at + 1] !== '' || !/^```/.test(rows[at + 2] ?? '')) return null;
    let end = at + 3; while (end < rows.length && rows[end] !== '```') end += 1;
    return end < rows.length ? [at + 2, end + 1] : null;
  };
  const put = (label, at, body, name) => {
    const fence = fenceAfter(at);
    if (!fence) { faults.push(`line ${at + 1}: "${label.slice(0, 60)}" is followed by no fenced block`); out.push(rows[at]); return at + 1; }
    const now = [label, '', rows[fence[0]], ...body, '```'];
    if (now.join('\n') !== rows.slice(at, fence[1]).join('\n')) moved.push(name);
    out.push(...now);
    return fence[1];
  };
  const lines = (v) => overLines(v).split('\n');
  // A block whose choice is its writer's: `make(held)` gets the block's rows and gives the rows the layout has for what they name, or a fault's words.
  const chosen = (label, at, make, name, part) => {
    parts.push(part);
    const fence = fenceAfter(at);
    if (!fence) { faults.push(`line ${at + 1}: "${label.slice(0, 60)}" is followed by no fenced block`); out.push(rows[at]); return at + 1; }
    const got = make(rows.slice(fence[0] + 1, fence[1] - 1));
    if (typeof got === 'string') { faults.push(`line ${fence[0] + 1}: the block under "${label.slice(0, 60)}": ${got}`); out.push(...rows.slice(at, fence[1])); return fence[1]; }
    const now = [label, '', rows[fence[0]], ...got, '```'];
    if (now.join('\n') !== rows.slice(at, fence[1]).join('\n')) moved.push(name);
    out.push(...now);
    return fence[1];
  };
  const named = (x) => (x && typeof x === 'object' && !Array.isArray(x) && !(x instanceof Raw) && typeof x.name === 'string' ? x.name : null);
  // What a block under "Area <id>:" names, as the layout has it: each key of the block from the area, in the block's order; of a list of the
  // area's named things (its solids and the like) the things of the names the block holds, whole, in the layout's order.
  const areaChoice = (of, id) => (held) => {
    let was; try { was = readRaw(held.join('\n')); } catch (error) { return `it is no JSON (${error.message})`; }
    if (!was || typeof was !== 'object' || Array.isArray(was) || was instanceof Raw) return 'it is no object of keys';
    const now = {};
    for (const [key, value] of Object.entries(was)) {
      if (of[key] === undefined) return `area ${id} of ${paths.layout} has no \`${key}\``;
      if (Array.isArray(of[key]) && of[key].length > 0 && of[key].every((x) => named(x) !== null)) {
        if (!Array.isArray(value) || !value.every((x) => named(x) !== null)) return `\`${key}\` of the block is no list of named things, as area ${id} of ${paths.layout} has it`;
        const names = value.map(named);
        const gone = names.find((n) => of[key].filter((x) => named(x) === n).length !== 1);
        if (gone !== undefined) return `\`${key}\` of area ${id} of ${paths.layout} has not one thing named "${gone}"`;
        now[key] = of[key].filter((x) => names.includes(named(x)));
      } else now[key] = of[key];
    }
    return lines(now);
  };
  // The single solids of a unit whose area is `all`, one a row, each with its area first: every row is the solid of that name in that area, whole, as the layout has it.
  const solidsChoice = (held) => {
    const now = [];
    for (const row of held) {
      let was; try { was = readRaw(row); } catch (error) { return `the row "${row.slice(0, 40)}" is no JSON (${error.message})`; }
      const id = was && typeof was === 'object' && typeof was.area === 'string' ? was.area : null; const name = named(was);
      if (id === null || name === null) return `the row "${row.slice(0, 40)}" names no area and no solid`;
      const of = areaOf(id);
      if (!of) return `${paths.layout} has no area ${id}, the area of "${name}"`;
      const found = (of.solids ?? []).filter((x) => named(x) === name);
      if (found.length !== 1) return `\`solids\` of area ${id} of ${paths.layout} has not one thing named "${name}"`;
      now.push(tight({ area: id, ...found[0] }));
    }
    return now;
  };

  for (let at = 0; at < rows.length;) {
    const row = rows[at]; let m;
    if (new RegExp(`^\`${C}\`, \`units\\.${esc(unit)}\` \\(without \`build\``).test(row)) {
      const { build, ...rest } = own; void build;
      at = put(row, at, lines(rest), `units.${unit}`);
    } else if ((m = new RegExp(`^\`${C}\`, \`creatures\\.([^\`\\s]+)\` \\(without \`build\``).exec(row))) {
      // A creature's block: the config's entry without `build`, only in the sheet of the unit the creature names.
      const creature = cfg.creatures?.[m[1]];
      if (!creature || typeof creature !== 'object' || Array.isArray(creature) || creature instanceof Raw) { faults.push(`line ${at + 1}: creatures has no creature ${m[1]}`); out.push(row); at += 1; } else if (plain(creature.unit) !== unit) { faults.push(`line ${at + 1}: creatures.${m[1]} is a creature of the unit \`${plain(creature.unit)}\`, not of \`${unit}\``); out.push(row); at += 1; } else {
        const { build, ...rest } = creature; void build;
        at = put(row, at, lines(rest), `creatures.${m[1]}`);
      }
    } else if (many && !all && (m = /^Area (\S+):$/.exec(row))) {
      // A part of one area of the unit's list (part 2: on the lead's ruling alone).
      const of = areaOf(m[1]);
      if (!ids.includes(m[1])) { faults.push(`line ${at + 1}: area ${m[1]} is no area of \`${unit}\` (units.${unit}.area: ${JSON.stringify(plain(own.area))})`); out.push(row); at += 1; } else if (!of) { out.push(row); at += 1; } else at = chosen(row, at, areaChoice(of, m[1]), `area ${m[1]}, what the sheet names of it`, { area: m[1] });
    } else if (all && new RegExp(`^\`${C}\`, \`units\\.${esc(unit)}\\.area\`: \`"all"\`\\. .*:$`).test(row)) {
      // Single solids of the layout, each with its area, in the sheet of a unit whose area is `all` (part 2: on the lead's ruling alone).
      at = chosen(row, at, solidsChoice, 'the solids the sheet names, each with its area', { solids: true });
    } else if ((m = /^`views\["([^"]+)"\]`:$/.exec(row))) {
      heldViews.add(m[1]);
      if (cfg.views?.[m[1]] === undefined) { faults.push(`line ${at + 1}: views has no view "${m[1]}"`); out.push(row); at += 1; } else at = put(row, at, lines(cfg.views[m[1]]), `views["${m[1]}"]`);
    } else if ((m = /^`keys\.([^`\s]+)`:$/.exec(row))) {
      heldKeys.add(m[1]);
      if (cfg.keys?.[m[1]] === undefined) { faults.push(`line ${at + 1}: keys has no key ${m[1]}`); out.push(row); at += 1; } else at = put(row, at, lines(cfg.keys[m[1]]), `keys.${m[1]}`);
    } else if ((m = new RegExp(`^\`${C}\`, \`settled\`, \`([^\`]+)\`:$`).exec(row))) {
      const point = (cfg.settled ?? []).find((p) => p.id === m[1]);
      if (!point) { faults.push(`line ${at + 1}: settled has no point ${m[1]}`); out.push(row); at += 1; } else at = put(row, at, lines(point), `settled ${m[1]}`);
    } else if (new RegExp(`^\`${C}\`, \`units\\.${esc(unit)}\\.keys\`: `).test(row)) {
      const now = `\`${paths.config}\`, \`units.${unit}.keys\`: ${(own.keys ?? []).map((k) => `\`${k}\``).join(', ')}. \`units.${unit}.pending\`: ${oneLine(own.pending ?? [])}. \`keysPending\`: ${oneLine(cfg.keysPending ?? {})}.`;
      if (now !== row) moved.push(`units.${unit}.keys, pending and keysPending`);
      out.push(now); at += 1;
    } else if (row === 'The area:' && area) {
      at = put(row, at, lines(Object.fromEntries(Object.entries(area).filter(([k]) => !AREA_LISTS.includes(k)))), `area ${plain(area.id)}`);
    } else if ((m = /^`([a-z_]+)` \((\d+)\):$/.exec(row)) && AREA_LISTS.includes(m[1]) && area) {
      const list = area[m[1]] ?? [];
      at = put(`\`${m[1]}\` (${list.length}):`, at, list.map(oneLine), `area ${plain(area.id)}, ${m[1]}`);
    } else if (new RegExp(`^The sun \\(\`${L}\`, \`sun\`\\):$`).test(row)) {
      at = put(row, at, lines(lay.sun ?? null), 'sun');
    } else if (new RegExp(`^\`${L}\`, \`differences\`:$`).test(row)) {
      // One difference of the layout, copied as a quote: it is the layout's entry that begins with the same word (the picture's id).
      const quote = rows[at + 2] ?? '';
      const word = (/^> (\S+)/.exec(quote) || [])[1];
      const now = (lay.differences ?? []).filter((d) => typeof d === 'string' && d.split(' ')[0] === word);
      if (rows[at + 1] !== '' || !word || now.length !== 1) { faults.push(`line ${at + 1}: the difference copied here ${word ? `("${word} ...")` : ''} is not one entry of ${paths.layout}, differences`); out.push(row); at += 1; } else {
        if (`> ${now[0]}` !== quote) moved.push(`differences, ${word}`);
        out.push(row, '', `> ${now[0]}`); at += 3;
      }
    } else if ((m = /^`([^`\s]+\.md)`, .*, line (\d+):$/.exec(row))) {
      // A line copied from a kit file: held, never rewritten. It stands in the block under the label, as a quote or as the last row of a table
      // (the rows over it are the table's head, which the label's number does not count).
      const text = readFile(m[1]); const line = text === null ? null : text.split('\n')[Number(m[2]) - 1];
      let end = at + 2; while (end < rows.length && rows[end] !== '') end += 1;
      const block = rows.slice(at + 2, end);
      if (text === null) faults.push(`line ${at + 1}: ${m[1]} cannot be read`);
      else if (line === undefined || line === '' || !(block.includes(`> ${line}`) || block[block.length - 1] === line)) faults.push(`line ${at + 1}: the line copied from ${m[1]}, line ${m[2]}, no longer stands there`);
      else held += 1;
      out.push(row); at += 1;
    } else if (/^```/.test(row)) {
      // A fenced block that no label above claimed.
      let end = at + 1; while (end < rows.length && rows[end] !== '```') end += 1;
      faults.push(`line ${at + 1}: a block under "${(rows[at - 2] ?? '').slice(0, 60)}" that this reader does not know how to read again`);
      out.push(...rows.slice(at, end + 1)); at = end + 1;
    } else { out.push(row); at += 1; }
  }
  // What the unit has and the sheet does not hold is named, never added in silence: where it stands in the sheet is its writer's.
  for (const [id, view] of Object.entries(cfg.views ?? {})) if (view && view.unit === unit && !heldViews.has(id)) faults.push(`views["${id}"] is a view of \`${unit}\` and the sheet holds no block of it`);
  for (const id of [...(own.keys ?? []), ...(own.pending ?? [])]) if (!heldKeys.has(id)) faults.push(`keys.${id} is a picture of \`${unit}\` and the sheet holds no block of it`);
  for (const id of heldKeys) if (!(own.keys ?? []).includes(id) && !(own.pending ?? []).includes(id)) faults.push(`the sheet holds keys.${id}, which \`${unit}\` no longer names`);
  return { text: out.join('\n'), moved, faults, held, parts };
}
