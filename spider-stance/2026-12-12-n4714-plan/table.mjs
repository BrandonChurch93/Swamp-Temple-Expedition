// tools_builder, n4714 point 2: the table of stance.json, compact.
import { readFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const f = (x, d = 1) => (x === null ? 'null' : x.toFixed(d));
for (const r of rows) {
  const out = [`${JSON.stringify(r.cand)} | tick ${r.tick} ${r.action} ${r.ticksIntoRear}/${r.rearTicks} | span ${r.drawnSpanAtViewM} last ${r.drawnSpanAtLastRearTickM} | limit ${f(r.limitShare, 4)} of span ${r.rearedSpanOfTheLimitM}`];
  for (const [id, v] of Object.entries(r.views)) for (const l of v.legs) {
    out.push(`  ${id} leg ${l.leg} pair ${l.pair} side ${l.side}: tip ${JSON.stringify(l.worldTip)} knee ${JSON.stringify(l.worldKnee)} | px knee ${l.kneePx} ankle ${l.anklePx} tip ${l.tipPx} | lean knee-tip ${f(l.leanKneeToTipDeg)} shin ${f(l.leanKneeToAnkleDeg)} foot ${f(l.leanAnkleToTipDeg)} | wall ${l.tipToWallFaceM} m, ${l.wallFloorLinePxFromTip} px; pier line ${l.pierFaceFloorLinePxFromTip} px; ${l.piers.map((p) => `${p.pier} ${p.planM} m${p.besideItsFace ? ' BESIDE ITS FACE' : ''}`).join('')}`);
  }
  console.log(out.join('\n'));
}
