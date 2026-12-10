# Scratch (n3645 step 3, W3): lays the change of partsFaults in tests/scenes/checks.ts of out/work/water-wt.
# Asserts every old string once; writes nothing if one is missing.
import sys
p = 'out/work/water-wt/tests/scenes/checks.ts'
s = open(p).read()
def rep(old, new):
    global s
    assert s.count(old) == 1, old[:80]
    s = s.replace(old, new)

rep('''interface PartsFile { unit: string;''', '''export interface PartsFile { unit: string;''')

rep('''/** The faults of a unit's parts.json against the format, the kit's headings and what the unit draws. */
export function partsFaults(unit: string, lists: readonly DrawList[]): string[] {
  const faults: string[] = [];
  const file = JSON.parse(readFileSync(resolve(ROOT, 'src', 'scenes', unit, 'parts.json'), 'utf8')) as PartsFile;
''', '''/** A unit's parts.json as it lies in its folder. */
export const partsFileOf = (unit: string): PartsFile => JSON.parse(readFileSync(resolve(ROOT, 'src', 'scenes', unit, 'parts.json'), 'utf8')) as PartsFile;

/** The words the config gives a row whose part is built by code (tools.parts: madeBy and codeMade). */
export const builtByCode = (): { state: string; by: string } => {
  const parts = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; codeMade: string } } }).tools.parts;
  const state = Object.keys(parts.madeBy).find((word) => parts.madeBy[word].includes(parts.codeMade));
  if (state === undefined) throw new Error('tests/scenes/checks.ts: config tools.parts.madeBy names no state that code makes.');
  return { state, by: parts.codeMade };
};

/**
 * The faults of a unit's parts.json against the format, the kit's headings and what the unit draws. `file` is the
 * unit's own parts.json, or the copy a test names.
 *
 * For water the row's word is held against the kind drawn, both ways (the plan for a built sheet of water,
 * plan-built-water.md, section 5, view 5; the lead's ruling W3 of Dec 9): a row whose part the lists draw as a built
 * sheet (`builtSheetsOf`) must read built, by code; a row whose part they draw as a stand-in must read stand-in, as
 * every row did; a part drawn in both kinds, or as a sheet that says it is built and carries no flag false, is a
 * fault whatever its row reads; a row drawn in neither kind is "never drawn" as it was.
 */
export function partsFaults(unit: string, lists: readonly DrawList[], file: PartsFile = partsFileOf(unit)): string[] {
  const faults: string[] = [];
  const made = builtByCode();
  const sheets = lists.flatMap((list) => builtSheetsOf(list));
  const asBuilt = new Set(sheets.map((t) => t.part));
  const asStandIn = new Set(lists.flatMap((list) => standInsOf(list).map((t) => t.part)));
  const asGreySheet = new Set(lists.flatMap((list) => standInsOf(list).filter((t) => t.shape.kind === 'water').map((t) => t.part)));
  for (const part of new Set(sheets.filter((t) => (t as { standIn?: unknown }).standIn !== false).map((t) => t.part))) faults.push(`${part} is drawn as a sheet of water that says it is built and carries no flag false`);
  for (const part of asBuilt) if (asStandIn.has(part)) faults.push(`${part} is drawn as a built sheet of water and as a stand-in`);
''')

rep('''    if (!isEnded(p) && (p.state !== 'stand-in' || p.madeOf.by !== 'stand-in')) faults.push(`${p.id} is not a stand-in`);
''', '''    // A row whose part is drawn as a built sheet of water, and nowhere as a stand-in, is asked to read built, by
    // code; every other row is asked to be a stand-in, as it was.
    const builtAlone = asBuilt.has(p.id) && !asStandIn.has(p.id);
    if (!isEnded(p) && !builtAlone && (p.state !== 'stand-in' || p.madeOf.by !== 'stand-in')) faults.push(`${p.id} is not a stand-in`);
    if (!isEnded(p) && asBuilt.has(p.id) && (p.state !== made.state || p.madeOf.by !== made.by)) faults.push(`${p.id} is drawn as a built sheet of water and its row reads "${p.state}", made by "${p.madeOf.by}", not "${made.state}", made by "${made.by}"`);
    if (!isEnded(p) && asGreySheet.has(p.id) && (p.state !== 'stand-in' || p.madeOf.by !== 'stand-in')) faults.push(`${p.id} is drawn as a stand-in sheet of water and its row reads "${p.state}", made by "${p.madeOf.by}"`);
''')

rep('''  const drawnParts = new Set(lists.flatMap((list) => standInsOf(list).map((t) => t.part)));
''', '''  const drawnParts = new Set([...asStandIn, ...asBuilt]);
''')
open(p, 'w').write(s)
print('laid')
