// The measure of the sun's shafts in a picture, by code and with no mark drawn (the rule on marked pictures):
// every shaft is a straight band of light that points at the sun, so in a picture all shafts meet in the one
// point where the sun stands. Around that point the picture's light is averaged along each line that leaves it;
// a shaft is a line brighter than the lines beside it. The numbers of the measure are this file's own.

const toLinear = (byte) => { const c = byte / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

/** Where the sun stands in a picture, in pixels from the upper left (it may lie outside the picture). */
export function sunPoint(camera, directionToSun, width, height) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
  const forward = unit(sub(camera.lookAt, camera.p));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const ahead = dot(directionToSun, forward);
  if (ahead <= 0) return null;
  const half = Math.tan((camera.heightDegrees * Math.PI) / 360);
  const x = dot(directionToSun, right) / ahead / (half * (width / height));
  const y = dot(directionToSun, up) / ahead / half;
  return { x: (x * 0.5 + 0.5) * width, y: (0.5 - y * 0.5) * height };
}

/**
 * The light along the lines that leave the sun's point: for each angle (degrees, 0 = straight down the picture,
 * positive = toward the picture's left) the mean linear light between two distances from the point, where the
 * line lies in the picture. Lines with less than `least` of their length in the picture are left out.
 */
export function lightByAngle(picture, sun, { fromShare, toShare, stepDegrees, least }) {
  const { width, height, data } = picture;
  const out = [];
  const r0 = fromShare * height; const r1 = toShare * height;
  for (let a = -89; a <= 89; a += stepDegrees) {
    const dx = -Math.sin((a * Math.PI) / 180); const dy = Math.cos((a * Math.PI) / 180);
    let sum = 0; let n = 0; let all = 0;
    for (let r = r0; r <= r1; r += 1) {
      all += 1;
      const x = Math.round(sun.x + dx * r); const y = Math.round(sun.y + dy * r);
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const p = (y * width + x) * 4;
      sum += 0.2126 * toLinear(data[p]) + 0.7152 * toLinear(data[p + 1]) + 0.0722 * toLinear(data[p + 2]);
      n += 1;
    }
    if (n >= least * all) out.push({ degrees: a, light: sum / n });
  }
  return out;
}

/**
 * The shafts in a row of light by angle: each angle that is brighter than everything within `withinDegrees` of
 * it and stands above the lower of the two dips beside it by at least `rise` of its own light. Returns
 * [{ degrees, light, beside, ratio }] where `beside` is the mean of the two dips and `ratio` = light / beside.
 */
export function shaftsIn(row, { smoothDegrees, withinDegrees, rise }) {
  if (row.length < 3) return [];
  const step = row[1].degrees - row[0].degrees;
  const k = Math.max(0, Math.round(smoothDegrees / step));
  const smooth = row.map((_, i) => {
    let s = 0; let n = 0;
    for (let j = Math.max(0, i - k); j <= Math.min(row.length - 1, i + k); j += 1) { s += row[j].light; n += 1; }
    return s / n;
  });
  const w = Math.max(1, Math.round(withinDegrees / step));
  const found = [];
  for (let i = 1; i < row.length - 1; i += 1) {
    let top = true;
    for (let j = Math.max(0, i - w); j <= Math.min(row.length - 1, i + w); j += 1) if (smooth[j] > smooth[i] || (smooth[j] === smooth[i] && j < i)) top = false;
    if (!top) continue;
    // The dip on each side: the lowest light before the row climbs above this top again, or the row ends.
    const dip = (dir) => { let low = smooth[i]; for (let j = i + dir; j >= 0 && j < row.length && smooth[j] <= smooth[i]; j += dir) low = Math.min(low, smooth[j]); return low; };
    const left = dip(-1); const right = dip(1);
    const higher = Math.max(left, right);
    if (smooth[i] - higher < rise * smooth[i]) continue;
    const beside = (left + right) / 2;
    found.push({ degrees: row[i].degrees, light: smooth[i], beside, ratio: smooth[i] / Math.max(beside, 1e-6) });
  }
  return found;
}
