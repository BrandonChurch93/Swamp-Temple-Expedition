// The guard of the one door (the lead's ruling of Dec 10, 2026, 12:31 AM MT, point 4). The commands that write a
// frame's record (still, seq, budget, determinism) open their page through openShowcase of tools/lib/capture.mjs, at
// the server of tools/lib/serve.mjs: http://127.0.0.1:<port>/. A page's own sum (sha256Hex, src/capture/interface.ts)
// is null at an address that is not a safe one, and a null sum in a frame's record is refused (ruling 7 b (2)). So
// this fails where the server listens anywhere but 127.0.0.1, or where openShowcase gains an argument, for a host, a
// port or an address or for anything else: an argument more comes here first, and one that moves the address goes to
// the lead before a line. By text, and by starting the server alone on a folder of this test. No page is opened.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { networkInterfaces } from 'node:os';
import { afterAll, describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';

const read = (...parts) => readFileSync(rootPath(...parts), 'utf8');
/** The lines of a file that are no comment, trimmed. */
const linesOf = (...parts) => read(...parts).split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).map((line) => line.trim());
/** The names a function takes in the one object it is handed, read from its first line. */
const takes = (text, name) => {
  const found = new RegExp(`^export async function ${name}\\(\\{(.*)\\} = \\{\\}\\) \\{$`, 'm').exec(text);
  return found === null ? null : found[1].split(',').map((one) => /^\s*([\w$]+)/.exec(one)?.[1] ?? one.trim());
};
/** Whether a program of this machine answers at the address and the port: true once joined, false where refused or silent. */
const answersAt = (host, port) => new Promise((done) => {
  const socket = connect({ host, port });
  const end = (answer) => { socket.destroy(); done(answer); };
  socket.setTimeout(1500, () => end(false));
  socket.once('connect', () => end(true));
  socket.once('error', () => end(false));
});

/** Every .mjs file of tools/ and tools/lib/, by its parts. */
const toolFiles = [...readdirSync(rootPath('tools')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', f]), ...readdirSync(rootPath('tools', 'lib')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', 'lib', f])];

describe('the one door the tools open their page at', () => {
  const dir = rootPath('out', 'work', 'test-page-door');
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('is a server that listens at 127.0.0.1 alone and names that address: by the text of tools/lib/serve.mjs', () => {
    const lines = linesOf('tools', 'lib', 'serve.mjs');
    expect(lines.filter((line) => /\.listen\(/.test(line))).toEqual(["server.listen(0, '127.0.0.1', done);"]);
    expect(lines.filter((line) => /createServer\(/.test(line))).toHaveLength(1);
    expect(lines.filter((line) => /^url:/.test(line))).toEqual(['url: `http://127.0.0.1:${port}/`,']);
    // The server takes a folder and nothing else: no host and no port can be handed in.
    expect(takes(read('tools', 'lib', 'serve.mjs'), 'serveDist')).toEqual(['dir']);
    // No other file under tools/ starts a server of its own.
    expect(toolFiles.length).toBeGreaterThan(10);
    expect(toolFiles.filter((parts) => linesOf(...parts).some((line) => /\.listen\(|createServer\(/.test(line))).map((parts) => parts.join('/'))).toEqual(['tools/lib/serve.mjs']);
  });

  it('answers at 127.0.0.1 and at no other address of this machine: the server started alone, no page opened', async () => {
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/index.html`, '<!doctype html><title>the door</title>');
    const server = await serveDist({ dir });
    try {
      expect(server.url).toBe(`http://127.0.0.1:${server.port}/`);
      expect(await answersAt('127.0.0.1', server.port)).toBe(true);
      // Every other address this machine has: the other IPv4 ones, and ::1 where it has it. (A machine with none
      // but 127.0.0.1 proves nothing here; the text above holds it there.)
      const all = Object.values(networkInterfaces()).flat().filter(Boolean);
      const others = [...all.filter((a) => a.family === 'IPv4' && a.address !== '127.0.0.1').map((a) => a.address), ...(all.some((a) => a.address === '::1') ? ['::1'] : [])];
      const answered = [];
      for (const host of others) if (await answersAt(host, server.port)) answered.push(host);
      expect(answered).toEqual([]);
    } finally {
      await server.close();
    }
  });

  it('is opened by openShowcase with no argument for a host, a port or an address: by the text of tools/lib/capture.mjs', () => {
    const text = read('tools', 'lib', 'capture.mjs');
    const lines = linesOf('tools', 'lib', 'capture.mjs');
    // Every name openShowcase takes. One more turns this red: see the head of this file.
    expect(takes(text, 'openShowcase')).toEqual(['mode', 'width', 'height', 'tier', 'query', 'before', 'launcher']);
    // The server is started with nothing handed in, the address is the server's own with the query behind it, and
    // the page is sent there and nowhere else.
    expect(lines.filter((line) => /serveDist\(/.test(line))).toEqual(['const server = await serveDist();']);
    expect(lines.filter((line) => /\burl = /.test(line))).toEqual(['const url = `${server.url}?${params.toString()}`;']);
    const sent = lines.filter((line) => /\.goto\(/.test(line));
    expect(sent).toHaveLength(1);
    expect(sent[0].startsWith('await page.goto(url, ')).toBe(true);
  });

  it('is the only way a page is sent to an address, but for two commands that write no frame\'s record: hostcheck and caps', () => {
    // Every line under tools/ that sends a page somewhere, by its file and what it is sent to.
    const sent = toolFiles.flatMap((parts) => linesOf(...parts).flatMap((line) => [...line.matchAll(/\.goto\(([^,)]*)/g)].map((found) => `${parts.join('/')}: ${found[1]}`)));
    expect(sent.sort()).toEqual(["tools/caps.mjs: 'about:blank'", 'tools/hostcheck.mjs: address', 'tools/lib/capture.mjs: url']);
    // The four that write a frame's record take the capture module itself, never the one an environment name can
    // put in its place (tools/lib/capture-load.mjs, SWAMP_CAPTURE_MODULE: a test's stand-in, loaded by look alone).
    for (const tool of ['still.mjs', 'seq.mjs', 'budget.mjs', 'determinism.mjs']) {
      const source = read('tools', tool);
      expect(source, tool).not.toMatch(/capture-load|SWAMP_CAPTURE_MODULE|loadCapture/);
      expect(source, tool).toMatch(/import\('\.\/lib\/capture\.mjs'\)|from '\.\/lib\/capture\.mjs';/);
    }
    expect(toolFiles.filter((parts) => /from '\.\/(lib\/)?capture-load\.mjs'/.test(read(...parts))).map((parts) => parts.join('/'))).toEqual(['tools/look.mjs']);
    expect(toolFiles.filter((parts) => /process\.env\.SWAMP_CAPTURE_MODULE|env\.SWAMP_CAPTURE_MODULE/.test(read(...parts))).map((parts) => parts.join('/'))).toEqual(['tools/lib/capture-load.mjs']);
  });
});
