// Tests of `npm run world`: the checks and the plan, on the real world files and on broken copies.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { checkWorld, checkPlan, planSvg, planModel, measureWalk, findViewCamera, unitAreaIds, floorUnder } from '../../tools/lib/world-core.mjs';

const config = readConfig();
const inventoryText = readFileSync(rootPath(config.world.inventory.path), 'utf8');
const layoutText = readFileSync(rootPath(config.world.layout.path), 'utf8');
const layout = JSON.parse(layoutText);
const copy = (x) => JSON.parse(JSON.stringify(x));

describe('world: the checks', () => {
  it('passes on the world as it is committed', () => {
    const { lines } = checkWorld({ config, inventoryText, layoutText });
    expect(lines.filter((l) => !l.ok)).toEqual([]);
    expect(lines.filter((l) => /^unit /.test(l.check)).length).toBe(Object.keys(config.units).length);
    expect(lines.filter((l) => /^view /.test(l.check)).length).toBe(Object.keys(config.views).length);
  });

  it('fails when a world file is not the one the config names', () => {
    const { lines } = checkWorld({ config, inventoryText: `${inventoryText} `, layoutText });
    const bad = lines.filter((l) => !l.ok);
    expect(bad.length).toBe(1);
    expect(bad[0].check).toContain('world.inventory.sha256');
  });

  it('fails a unit whose area is not in the layout', () => {
    const broken = copy(config);
    broken.units.spider.area = '6b';
    const { lines } = checkWorld({ config: broken, inventoryText, layoutText });
    const bad = lines.filter((l) => !l.ok).map((l) => l.check);
    expect(bad).toContain('unit spider has its area');
  });

  it('fails a view whose camera is not in the layout, and one whose words are not understood', () => {
    const broken = copy(config);
    broken.keys.S01.now = 'references/approved/nothing.png';
    broken.keys.S01.file = 'references/approved/nothing.png';
    broken.views['gate.test'].camera = 'somewhere near the gate';
    expect(findViewCamera('landing.test', broken, layout).ok).toBe(false);
    expect(findViewCamera('gate.test', broken, layout).ok).toBe(false);
    expect(findViewCamera('landing.test', config, layout).ok).toBe(true);
  });

  it('gives the walker\'s still the floor of the room it stands in where the escape has none', () => {
    const escape = layout.areas.find((a) => a.unit === 'escape');
    expect(escape.floor_y).toBe(null);
    const found = findViewCamera('escape.walker', config, layout);
    expect(found.ok).toBe(true);
    const test = findViewCamera('escape.test', config, layout);
    expect(floorUnder(layout, escape.id, test.camera.p)).not.toBe(null);
  });

  it('reads the areas of a unit', () => {
    expect(unitAreaIds({ area: '1, 2, 2a, 9' }, layout)).toEqual(['1', '2', '2a', '9']);
    expect(unitAreaIds({ area: 'all' }, layout).length).toBe(layout.areas.length);
  });

  it('measures the walk the config records, and sees a moved path point', () => {
    const got = measureWalk(layout);
    for (const [k, v] of Object.entries(config.walk.measured)) expect(got[k]).toBe(v);
    const moved = copy(layout);
    moved.areas[2].path[0].p[0] += 6;
    const { lines } = checkWorld({ config, inventoryText, layoutText: JSON.stringify(moved) });
    expect(lines.find((l) => /walk\.measured/.test(l.check)).ok).toBe(false);
  });
});

describe('world: the plan', () => {
  const { svg, model } = planSvg(layout);

  it('is made from the layout alone and the same every time', () => {
    expect(planSvg(layout).svg).toBe(svg);
    expect(svg).not.toMatch(/<image|href=|data:|url\(/);
  });

  it('holds one shape and one name for each area, checked by code', () => {
    expect(checkPlan(svg, layout).filter((l) => !l.ok)).toEqual([]);
    expect(model.areas.length).toBe(layout.areas.length);
  });

  it('carries no grid, cells, rulers or numbered squares', () => {
    expect(svg).not.toMatch(/<line|<pattern|<polyline|<circle|<use|<g[\s>]/);
    const texts = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
    expect(texts.sort()).toEqual(layout.areas.map((a) => a.name).sort());
    for (const t of texts) expect(t).not.toMatch(/^[\d\s.]+$/);
  });

  it('keeps every name clear of the others and inside the plan', () => {
    const m = planModel(layout);
    for (const l of m.labels) {
      expect(l.placed).toBe(true);
      expect(l.box.x).toBeGreaterThanOrEqual(0);
      expect(l.box.x + l.box.w).toBeLessThanOrEqual(m.width);
    }
  });

  it('is found wanting when an area or a name is taken out of it', () => {
    const lost = svg.replace(/<rect class="area" data-area="7a"[^>]*\/>\n/, '');
    expect(checkPlan(lost, layout).some((l) => !l.ok)).toBe(true);
    const unnamed = svg.replace(/<text class="name" data-area="8"[^>]*>[^<]*<\/text>\n/, '');
    expect(checkPlan(unnamed, layout).some((l) => !l.ok)).toBe(true);
    const ruled = svg.replace('</svg>', '<line x1="0" y1="0" x2="10" y2="0"/></svg>');
    expect(checkPlan(ruled, layout).some((l) => !l.ok)).toBe(true);
  });
});
