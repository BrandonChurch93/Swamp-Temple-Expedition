// Reads only. What lies round the bow of the boat at its rest: floors, solids, places.
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { boatFloor, bowPoint } from '../../../../src/scenes/landing/system.ts';
export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const r = (v: number) => +v.toFixed(3);
  const out: any = { keys: Object.keys(world.ground) };
  const near = (sh: any) => { const c = sh.centre ?? sh.at ?? sh.p; if (!c) return true; const sx = (sh.size?.[0] ?? (sh.radius ?? 0) * 2) / 2 + 0.3, sz = (sh.size?.[2] ?? (sh.radius ?? 0) * 2) / 2 + 0.3; const m = Math.max(sx, sz); return c[0] > 1.5 - m && c[0] < 5.5 + m && c[2] > 62.5 - m && c[2] < 66.5 + m; };
  const brief = (x: any) => { const sh = x.shape ?? x; return { id: x.id ?? x.state ?? x.name, kind: sh.kind, centre: sh.centre?.map(r), size: sh.size?.map(r), turnYDeg: sh.turnYDeg, radius: sh.radius, top: sh.centre && sh.size ? r(sh.centre[1] + sh.size[1] / 2) : undefined, ground: x.ground, extra: sh.kind === 'box' ? undefined : JSON.stringify(sh).slice(0, 240) }; };
  for (const k of Object.keys(world.ground)) { const v = world.ground[k]; if (Array.isArray(v)) out[k] = v.filter((x: any) => near(x.shape ?? x)).map(brief); }
  out.boatFloor = brief(boatFloor(sources)); out.bow = bowPoint(sources).map(r);
  const w = sources.config.walk; out.walk = { bodyWidthM: w.bodyWidthM, stepUpM: w.stepUpM ?? w.maxStepM ?? null, keys: Object.keys(w).filter((k: string) => /step|climb|edge|slope/i.test(k) && !/Note/.test(k)).map((k: string) => [k, w[k]]) };
  console.log(JSON.stringify(out, null, 0));
  return out;
}
