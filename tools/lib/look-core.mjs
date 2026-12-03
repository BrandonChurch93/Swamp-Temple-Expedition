// What `npm run look` decides, with no file and no browser, so the tests can run it.
// kit/05-ARCHITECTURE.md, The helper commands: a look is a low-tier still an agent draws to see what
// it is tuning. It is never a judged view. Past work.tuningLooksPerPartPerRound looks of one part in
// one round, `look` draws nothing and says so: the part goes to that round's review as it stands.

export const LOOK_COLUMNS = ['when', 'part', 'unit', 'round', 'look', 'of', 'view', 'tier', 'width', 'height', 'diagnostic', 'seconds', 'sha256', 'file', 'commit', 'drawnBy'];

const quote = (value) => { const s = String(value ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

export function csvLine(values) { return values.map(quote).join(','); }

/** Reads the look log. Returns its rows as objects; an empty or missing log gives none. */
export function parseLooks(text) {
  if (!text || !text.trim()) return [];
  const rows = [];
  let row = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; } else if (ch === '"') quoted = false; else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (ch !== '\r') cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const [head, ...rest] = rows;
  return rest.filter((r) => r.some((c) => c !== '')).map((r) => Object.fromEntries(head.map((name, i) => [name, r[i] ?? ''])));
}

/** How many looks of a part were drawn in a round. */
export function looksDrawn(rows, part, round) {
  return rows.filter((r) => r.part === String(part) && Number(r.round) === Number(round)).length;
}

/** Whether one more look may be drawn. */
export function lookAllowed(rows, part, round, limit) {
  const drawn = looksDrawn(rows, part, round);
  return { drawn, limit, allowed: drawn < limit, next: drawn + 1 };
}

/** The unit a part belongs to, from parts/PARTS.json whatever its shape, or null. */
export function unitOfPart(parts, partId) {
  if (!parts || typeof parts !== 'object') return null;
  const idOf = (p) => (typeof p === 'string' ? p : p && (p.id ?? p.part ?? p.name));
  const holds = (list) => (Array.isArray(list) ? list.some((p) => idOf(p) === partId) : Boolean(list && typeof list === 'object' && partId in list));
  if (Array.isArray(parts.parts)) { const hit = parts.parts.find((p) => idOf(p) === partId); if (hit && hit.unit) return hit.unit; }
  if (parts.parts && !Array.isArray(parts.parts) && parts.parts[partId]?.unit) return parts.parts[partId].unit;
  const units = parts.units && typeof parts.units === 'object' ? parts.units : parts;
  if (Array.isArray(units)) { const hit = units.find((u) => holds(u.parts)); return hit ? idOf(hit) : null; }
  for (const [unit, body] of Object.entries(units)) if (body && typeof body === 'object' && holds(Array.isArray(body) ? body : body.parts)) return unit;
  return null;
}

/** The round a unit is in: one more than the rounds it has run, from the Units table of kit/PROGRESS.md. */
export function roundOfUnit(progress, unit) {
  const row = (progress || '').split('\n').find((r) => r.startsWith(`| \`${unit}\``));
  if (!row) return null;
  const ran = Number(row.split('|')[3]?.trim());
  return Number.isInteger(ran) && ran >= 0 ? ran + 1 : null;
}

/** A name that is safe as a folder: letters, digits, dot, dash and underscore. */
export function safeName(text) { return String(text).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'part'; }

const two = (n) => String(n).padStart(2, '0');
/** Where a look is kept, from the repo's root. */
export function lookFile(part, round, n, diagnostic) {
  return `out/work/looks/${safeName(part)}/round-${two(round)}/look-${two(n)}${diagnostic ? `-${safeName(diagnostic)}` : ''}.png`;
}
