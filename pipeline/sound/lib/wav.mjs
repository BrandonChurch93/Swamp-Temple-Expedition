// The one writer of every file a paid call brings, whatever the model, and the reader the checks use.
//
// The service sends a pcm format as bare samples with no header: 16 bits, little end first.
// MEASURED at the Desert build (the manager's call of Dec 2, 2026, 11:06 PM MT, point 3): sound
// effects come in two channels at the rate the format names, the speech model in one channel.
// A header that names the wrong count of channels makes a file play at half or double speed, so
// the header is written here and nowhere else, and the length check (checks.mjs) reads it back.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { FACTS, formatShape } from './plan.mjs';

const BYTES_PER_SAMPLE = 2;

// A WAV file of 16-bit samples: the header for these channels and this rate, then the samples.
export function wavBytes(pcm, { channels, sampleRate }) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * channels * BYTES_PER_SAMPLE, 28);
  header.writeUInt16LE(channels * BYTES_PER_SAMPLE, 32);
  header.writeUInt16LE(BYTES_PER_SAMPLE * 8, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

// THE ONE WRITER. `api` is 'sound' or 'speech'; `format` is the format the call asked for;
// `basePath` is the file's path with no ending. Returns what was written.
export function writeTake({ bytes, api, format, basePath }) {
  if (!Buffer.isBuffer(bytes) || bytes.length === 0) throw new Error('the service sent no sound: nothing is written');
  const channels = FACTS.channels[api];
  if (!channels) throw new Error(`no kind of call is named ${api}`);
  const { codec, sampleRate } = formatShape(format);
  let path;
  let out;
  let container;
  if (codec === 'pcm') {
    path = `${basePath}.wav`;
    if (bytes.subarray(0, 4).toString('ascii') === 'RIFF') {
      out = bytes;
      container = 'the header the service sent';
    } else {
      if (bytes.length % (channels * BYTES_PER_SAMPLE) !== 0) {
        throw new Error(`the service sent ${bytes.length} bytes, which is no whole count of ${channels}-channel samples`);
      }
      out = wavBytes(bytes, { channels, sampleRate });
      container = `a header written here: ${channels} channel${channels === 1 ? '' : 's'}, ${sampleRate} Hz, 16 bits`;
    }
  } else {
    path = `${basePath}.${codec}`;
    out = bytes;
    container = 'the file as the service sent it';
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, out);
  return { path, bytes: out.length, format, container };
}

// Reads a WAV file's header and samples. Samples come back one Float32Array a channel, -1 to 1.
export function readWav(buffer) {
  if (buffer.subarray(0, 4).toString('ascii') !== 'RIFF' || buffer.subarray(8, 12).toString('ascii') !== 'WAVE') {
    throw new Error('not a WAV file');
  }
  let at = 12;
  let fmt = null;
  let data = null;
  while (at + 8 <= buffer.length) {
    const id = buffer.subarray(at, at + 4).toString('ascii');
    const size = buffer.readUInt32LE(at + 4);
    const body = buffer.subarray(at + 8, Math.min(at + 8 + size, buffer.length));
    if (id === 'fmt ') fmt = { tag: body.readUInt16LE(0), channels: body.readUInt16LE(2), sampleRate: body.readUInt32LE(4), bits: body.readUInt16LE(14) };
    if (id === 'data') data = body;
    at += 8 + size + (size % 2);
  }
  if (!fmt || !data) throw new Error('the WAV file has no format or no samples');
  if (fmt.tag !== 1 || fmt.bits !== 16) throw new Error(`the WAV file is not 16-bit samples (tag ${fmt.tag}, ${fmt.bits} bits)`);
  const frames = Math.floor(data.length / (fmt.channels * BYTES_PER_SAMPLE));
  const channels = Array.from({ length: fmt.channels }, () => new Float32Array(frames));
  const fullScale = 2 ** (fmt.bits - 1);
  for (let i = 0; i < frames; i += 1) {
    for (let c = 0; c < fmt.channels; c += 1) {
      channels[c][i] = data.readInt16LE((i * fmt.channels + c) * BYTES_PER_SAMPLE) / fullScale;
    }
  }
  // The largest value a 16-bit sample can hold, as a part of full scale.
  return { sampleRate: fmt.sampleRate, channels, frames, fullScale: (fullScale - 1) / fullScale };
}

// Decodes any kept file. A WAV file is read here; anything else goes through ffmpeg.
export function decodeFile(path) {
  if (path.endsWith('.wav')) return readWav(readFileSync(path));
  const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels,sample_rate', '-of', 'csv=p=0', path], { encoding: 'utf8' });
  if (probe.status !== 0) throw new Error(`the file does not decode: ${String(probe.stderr).trim().split('\n').pop()}`);
  const [rate, count] = probe.stdout.trim().split(',').map(Number);
  const run = spawnSync('ffmpeg', ['-v', 'error', '-i', path, '-f', 'f32le', '-acodec', 'pcm_f32le', '-'], { maxBuffer: 2 ** 30 });
  if (run.status !== 0) throw new Error(`the file does not decode: ${String(run.stderr).trim().split('\n').pop()}`);
  const all = new Float32Array(run.stdout.buffer, run.stdout.byteOffset, Math.floor(run.stdout.length / 4));
  const frames = Math.floor(all.length / count);
  const channels = Array.from({ length: count }, () => new Float32Array(frames));
  for (let i = 0; i < frames; i += 1) for (let c = 0; c < count; c += 1) channels[c][i] = all[i * count + c];
  return { sampleRate: rate, channels, frames, fullScale: 1 };
}
