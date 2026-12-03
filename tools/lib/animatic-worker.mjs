// One helper thread of `npm run animatic`: it makes the frames it is asked for and hands them back.
// Each frame depends on its shot and its number alone, so the order and the count of threads change nothing.
import { parentPort, workerData } from 'node:worker_threads';
import { execFileSync } from 'node:child_process';
import { shotFrame } from './animatic-core.mjs';

const { shots, preview, framesPerBeat, words, root, labels, labelLook } = workerData;
const pictures = new Map();

function pictureOf(shot) {
  if (!pictures.has(shot.picture)) {
    if (pictures.size >= 2) pictures.delete(pictures.keys().next().value);
    const { width, height } = shot.pictureSize;
    const data = execFileSync('ffmpeg', ['-v', 'error', '-i', `${root}/${shot.pictureFile}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: width * height * 3 + 1024 });
    if (data.length !== width * height * 3) throw new Error(`${shot.pictureFile}: ${data.length} bytes read, ${width * height * 3} looked for`);
    pictures.set(shot.picture, { data, width, height, channels: 3 });
  }
  return pictures.get(shot.picture);
}

parentPort.on('message', ({ job, shot: index, from, to }) => {
  const shot = shots[index];
  const picture = pictureOf(shot);
  const size = preview.width * preview.height * 3;
  const label = labels ? { ...labelLook, mask: labels[index] } : null;
  const out = new Uint8Array(size * (to - from + 1));
  for (let i = from; i <= to; i += 1) out.set(shotFrame(shot, picture, preview, i, framesPerBeat, shot.message ? words : null, label), (i - from) * size);
  parentPort.postMessage({ job, frames: out }, [out.buffer]);
});
